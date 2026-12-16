// Botones para cambiar el tamano de letra. Recuerda la ultima eleccion en este navegador.
(() => {
  const MIN = 0.8, MAX = 2, PASO = 0.1;
  let escala = 1;
  try { escala = Number(localStorage.getItem("escala")) || 1; } catch (e) {}
  const caja = document.createElement("div");
  caja.className = "letra";
  caja.setAttribute("role", "group");
  caja.setAttribute("aria-label", "Tamaño de letra");
  caja.innerHTML = '<button type="button" class="menos" aria-label="Letra más pequeña">A−</button><button type="button" class="mas" aria-label="Letra más grande">A+</button>';
  const [menos, mas] = caja.children;
  function aplicar(nueva) {
    escala = Math.min(MAX, Math.max(MIN, Math.round(nueva * 10) / 10));
    document.documentElement.style.setProperty("--escala", escala);
    menos.disabled = escala <= MIN;
    mas.disabled = escala >= MAX;
    try { localStorage.setItem("escala", escala); } catch (e) {}
  }
  // Conserva en pantalla el parrafo que se estaba leyendo.
  function cambiar(paso) {
    const visible = [...document.querySelectorAll("main p, main li, main h2, main h1")].find((e) => e.getBoundingClientRect().bottom > 80);
    const antes = visible && visible.getBoundingClientRect().top;
    aplicar(escala + paso);
    if (visible && scrollY > 0) scrollBy(0, visible.getBoundingClientRect().top - antes);
  }
  menos.onclick = () => cambiar(-PASO);
  mas.onclick = () => cambiar(PASO);
  document.body.prepend(caja);
  aplicar(escala);
})();
