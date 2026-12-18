// Visor de imágenes: al pulsar una imagen de la galería (sin enlace) se abre a pantalla completa.
// Pulsando la imagen ampliada se alterna entre "ajustada a la pantalla" y "tamaño real" (para leer textos).
(() => {
  const fotos = [...document.querySelectorAll(".gallery img")].filter((img) => !img.closest("a"));
  if (!fotos.length) return;

  const visor = document.createElement("dialog");
  visor.className = "visor";
  visor.innerHTML = `
    <div class="visor-marco" tabindex="-1" autofocus><img alt=""></div>
    <button type="button" class="visor-boton visor-cerrar" aria-label="Cerrar">×</button>
    <button type="button" class="visor-boton visor-anterior" aria-label="Imagen anterior">‹</button>
    <button type="button" class="visor-boton visor-siguiente" aria-label="Imagen siguiente">›</button>`;
  document.body.append(visor);

  const marco = visor.querySelector(".visor-marco");
  const grande = marco.querySelector("img");
  let actual = 0;

  const mostrar = (i) => {
    actual = (i + fotos.length) % fotos.length;
    grande.src = fotos[actual].currentSrc || fotos[actual].src;
    grande.alt = fotos[actual].alt;
    visor.classList.remove("zoom");
    marco.scrollTo(0, 0);
  };
  const abrir = (i) => {
    mostrar(i);
    visor.showModal();
  };

  fotos.forEach((foto, i) => {
    foto.classList.add("ampliable");
    foto.tabIndex = 0;
    foto.setAttribute("role", "button");
    foto.addEventListener("click", () => abrir(i));
    foto.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrir(i);
      }
    });
  });

  if (fotos.length < 2) visor.classList.add("una-sola");

  grande.addEventListener("click", (e) => {
    e.stopPropagation();
    visor.classList.toggle("zoom");
  });
  // Pulsar fuera de la imagen cierra el visor.
  marco.addEventListener("click", () => visor.close());
  visor.querySelector(".visor-cerrar").addEventListener("click", () => visor.close());
  visor.querySelector(".visor-anterior").addEventListener("click", () => mostrar(actual - 1));
  visor.querySelector(".visor-siguiente").addEventListener("click", () => mostrar(actual + 1));
  visor.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") mostrar(actual - 1);
    if (e.key === "ArrowRight") mostrar(actual + 1);
  });
})();
