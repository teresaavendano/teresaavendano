import { HtmlBasePlugin } from "@11ty/eleventy";

// Rutas que guarda Pages CMS en los campos "reference" (p. ej. "src/contenido/grupos/la-marea.md").
// Eleventy usa "./src/..."; las normalizamos para poder compararlas.
const norm = (p) => (p || "").replace(/^\.\//, "").trim();
const slugDeRuta = (p) => norm(p).split("/").pop().replace(/\.md$/, "");

const porOrden = (a, b) =>
  (a.orden ?? 999) - (b.orden ?? 999) || String(a.titulo).localeCompare(String(b.titulo), "es");

function construirArbol(api) {
  const categorias = api.getFilteredByGlob("./src/contenido/categorias/*.md");
  const grupos = api.getFilteredByGlob("./src/contenido/grupos/*.md");
  const proyectos = api
    .getFilteredByGlob("./src/contenido/proyectos/*.md")
    .filter((p) => p.data.publicado !== false);

  const tarjetaProyecto = (p) => ({
    tipo: "proyecto",
    titulo: p.data.tarjeta || `${p.data.titulo} ${p.data.subtitulo}`.trim(),
    fecha: p.data.fecha,
    color: p.data.color,
    orden: p.data.orden,
    url: p.url,
  });

  const arbolGrupos = grupos
    .map((g) => {
      const ruta = norm(g.inputPath);
      const items = proyectos
        .filter((p) => norm(p.data.grupo) === ruta)
        .map(tarjetaProyecto)
        .sort(porOrden);
      return {
        tipo: "grupo",
        slug: g.fileSlug,
        titulo: g.data.titulo,
        fecha: g.data.fecha,
        color: g.data.color,
        orden: g.data.orden,
        categoria: norm(g.data.categoria),
        proyectos: items,
        urlPropia: `/proyectos/${g.fileSlug}/`,
        // Con un solo proyecto, la tarjeta del grupo lleva directamente a él.
        url: items.length === 1 ? items[0].url : `/proyectos/${g.fileSlug}/`,
      };
    })
    .filter((g) => g.proyectos.length > 0);

  const arbolCategorias = categorias
    .map((c) => {
      const ruta = norm(c.inputPath);
      const items = [
        ...arbolGrupos.filter((g) => g.categoria === ruta),
        ...proyectos
          .filter((p) => !norm(p.data.grupo) && norm(p.data.categoria) === ruta)
          .map(tarjetaProyecto),
      ].sort(porOrden);
      return { slug: c.fileSlug, titulo: c.data.titulo, orden: c.data.orden, items };
    })
    .sort(porOrden);

  return { arbolCategorias, arbolGrupos };
}

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/css": "css" });
  eleventyConfig.addPassthroughCopy({ "src/js": "js" });
  // Dominio propio (teresaavendano.com): GitHub Pages lo lee de este archivo en la salida.
  eleventyConfig.addPassthroughCopy("CNAME");

  // Los enlaces externos del texto se abren en otra pestaña, como en la web original.
  eleventyConfig.amendLibrary("md", (md) => {
    // El editor de Pages CMS guarda el subrayado como ++texto++: lo convertimos en <u>texto</u>.
    md.inline.ruler.before("emphasis", "subrayado", (state, silent) => {
      const inicio = state.pos;
      const src = state.src;
      // Como en la cursiva: el ++ de apertura va pegado al texto siguiente y el de cierre al anterior.
      if (!src.startsWith("++", inicio) || /\s|\+/.test(src[inicio + 2] || " ")) return false;
      let fin = src.indexOf("++", inicio + 3);
      while (fin !== -1 && /\s/.test(src[fin - 1])) fin = src.indexOf("++", fin + 1);
      if (fin === -1 || fin + 2 > state.posMax) return false;
      if (!silent) {
        state.push("u_open", "u", 1);
        const maxAnterior = state.posMax;
        state.pos = inicio + 2;
        state.posMax = fin;
        state.md.inline.tokenize(state);
        state.posMax = maxAnterior;
        state.push("u_close", "u", -1);
      }
      state.pos = fin + 2;
      return true;
    });

    const porDefecto =
      md.renderer.rules.link_open || ((tokens, i, opts, env, self) => self.renderToken(tokens, i, opts));
    md.renderer.rules.link_open = (tokens, i, opts, env, self) => {
      if (/^https?:\/\//.test(tokens[i].attrGet("href") || "")) {
        tokens[i].attrSet("target", "_blank");
        tokens[i].attrSet("rel", "noopener noreferrer");
      }
      return porDefecto(tokens, i, opts, env, self);
    };
  });

  eleventyConfig.addCollection("categoriasArbol", (api) => construirArbol(api).arbolCategorias);
  eleventyConfig.addCollection("gruposArbol", (api) => construirArbol(api).arbolGrupos);

  // Acepta cualquier enlace de YouTube (watch, youtu.be, embed, shorts) y devuelve el de inserción.
  eleventyConfig.addFilter("youtubeEmbed", (url) => {
    const m = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
    if (!m) return url;
    // Algunos vídeos de la web original se muestran sin controles (controls=0).
    const sinControles = /[?&]controls=0/.test(url) ? "?controls=0" : "";
    return `https://www.youtube.com/embed/${m[1]}${sinControles}`;
  });

  eleventyConfig.addFilter("slugDeRuta", slugDeRuta);
  // En las tarjetas los años van sin espacios: "2023 - 2025" -> "2023-2025".
  eleventyConfig.addFilter("fechaTarjeta", (f) => String(f ?? "").replace(/\s*-\s*/g, "-"));
  eleventyConfig.addFilter("todosLosItems", (cats) => cats.flatMap((c) => c.items));

  return {
    dir: { input: "src", output: "_site", includes: "_includes" },
    // Con dominio propio la web vive en la raíz ("/"). Solo hace falta otro valor
    // si se publicara en usuario.github.io/<repo>/.
    pathPrefix: process.env.PATH_PREFIX || "/",
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
