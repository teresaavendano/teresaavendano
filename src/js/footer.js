const menuToggle = document.getElementById("menuToggle");
const footer = document.querySelector(".footer");

menuToggle.addEventListener("click", () => {
  footer.classList.toggle("expanded");
  menuToggle.textContent = footer.classList.contains("expanded") ? "cerrar" : "menú";
});
