// Cada proyecto genera su página. Si pertenece a un grupo, vive dentro de él:
//   /proyectos/<grupo>/<proyecto>/   o, si no tiene grupo,   /proyectos/<proyecto>/
export default {
  layout: "proyecto.njk",
  eleventyComputed: {
    permalink: (data) => {
      if (data.publicado === false) return false;
      const slug = data.page.fileSlug;
      const grupo = (data.grupo || "").split("/").pop().replace(/\.md$/, "");
      return grupo ? `/proyectos/${grupo}/${slug}/` : `/proyectos/${slug}/`;
    },
  },
};
