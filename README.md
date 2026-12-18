# Web de Teresa Avendaño

Web publicada en https://teresaavendano.com con Eleventy y editable desde Pages CMS.

- **Editar contenido:** https://app.pagescms.org → abrir este repositorio.
- **Estructura:** Categoría › Grupo (opcional) › Proyecto.
  - Un grupo con 1 proyecto: la tarjeta lleva directamente al proyecto.
  - Un grupo con 2 o más: muestra su propia lista de tarjetas.
- **Contenido:** `src/contenido/` (un archivo `.md` por proyecto, grupo, categoría o página).
- **Imágenes:** `src/assets/`.
- **Diseño:** `src/_includes/` (plantillas), `src/css/` y `src/js/`.
- **Publicación:** cada cambio en `main` reconstruye y publica la web en GitHub Pages (`.github/workflows/deploy.yml`).
- **Panel:** `.pages.yml` define los campos del editor. Pages CMS borra al guardar las claves que no estén declaradas ahí, así que cualquier campo nuevo debe añadirse también en ese archivo.
- **Portada:** los dibujos de `src/index.njk` están colocados a mano con CSS. Una categoría nueva necesita su dibujo (se pueden reutilizar "Sobrante 1–3").

Para verla en local: `npm install` y luego `npm run dev`.
