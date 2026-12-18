// Apila las tarjetas (ya generadas en el HTML) igual que la web original.
function getEspaciado() {
  return 90;
}

function colocarTarjetas() {
  const tarjetas = document.querySelectorAll(".tarjeta");
  if (!tarjetas.length) return;
  const alturaTarjeta = getEspaciado();

  tarjetas.forEach((t, i) => {
    t.style.top = `${i * alturaTarjeta}px`;
    t.style.zIndex = i + 1;
  });

  const ultima = tarjetas[tarjetas.length - 1];
  const espacioOcupado = tarjetas.length * alturaTarjeta;
  // Píxeles extra para alargar la última tarjeta (data-extra en el contenedor).
  const extra = Number(document.getElementById("contenedor-proyectos")?.dataset.extra) || 0;
  const viewport = window.innerHeight - 160 + extra; // header + footer

  if (espacioOcupado < viewport) {
    ultima.classList.add("expandida");
    ultima.style.top = `${espacioOcupado - alturaTarjeta}px`;
    ultima.style.height = `${viewport - (espacioOcupado - alturaTarjeta)}px`;
  } else {
    ultima.classList.remove("expandida");
    ultima.style.height = "";
  }
}

window.addEventListener("load", colocarTarjetas);
window.addEventListener("resize", colocarTarjetas);
