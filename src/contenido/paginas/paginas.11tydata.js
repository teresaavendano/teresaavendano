// "Sobre mí" y "Contacto": se editan desde el panel y mantienen sus URLs.
const paginas = {
  "sobre-mi": { permalink: "/about/", layout: "about.njk" },
  contacto: { permalink: "/contacto/", layout: "contacto.njk" },
};

export default {
  eleventyComputed: {
    permalink: (data) => paginas[data.page.fileSlug]?.permalink ?? false,
    layout: (data) => paginas[data.page.fileSlug]?.layout,
  },
};
