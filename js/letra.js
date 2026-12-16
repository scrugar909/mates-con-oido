// Botones A- y A+: cambian solo el texto de la lectura, no el resto de la pagina.
function iniciarLetra() {
  const MIN = 0.8, MAX = 2.2, PASO = 0.1;
  const relato = document.querySelector(".relato");
  const menos = document.querySelector(".letra .menos"), mas = document.querySelector(".letra .mas");
  let escala = 1;
  try { escala = Number(localStorage.getItem("texto")) || 1; } catch (e) {}
  function aplicar(nueva) {
    escala = Math.min(MAX, Math.max(MIN, Math.round(nueva * 10) / 10));
    relato.style.setProperty("--texto", escala);
    menos.disabled = escala <= MIN;
    mas.disabled = escala >= MAX;
    try { localStorage.setItem("texto", escala); } catch (e) {}
  }
  // Mantiene en su sitio el parrafo que se esta leyendo.
  function cambiar(paso) {
    const p = [...relato.children].find((e) => e.getBoundingClientRect().bottom > 80);
    const antes = p.getBoundingClientRect().top;
    aplicar(escala + paso);
    if (antes < innerHeight / 3) scrollBy(0, p.getBoundingClientRect().top - antes);
  }
  menos.onclick = () => cambiar(-PASO);
  mas.onclick = () => cambiar(PASO);
  aplicar(escala);
  // En pantallas grandes los botones acompanan a la lectura y desaparecen al terminarla.
  new IntersectionObserver(([e]) => document.querySelector(".letra").classList.toggle("visible", e.isIntersecting),
    { rootMargin: "-25% 0px -25% 0px" }).observe(relato);
}
if (document.querySelector(".relato")) iniciarLetra();
