// Lectura 1: compone una melodia de 12 sonidos y calcula su puesto en el disco.
(() => {
  const svg = document.getElementById("pentagrama");
  const ANCHO = 720, PASO = 52, INICIO = 92;
  const ejemplo = [0, 1, 2, 4, 2, 1, 0, 2, 4, 7, 4, 0];
  let melodia = ejemplo.slice(), relojes = [];
  dibujarPentagrama(svg, ANCHO);

  const grupos = melodia.map((_, i) => {
    const g = crear("g", { class: "nota", tabindex: 0, role: "slider", "aria-valuemin": 1, "aria-valuemax": 8, "aria-label": `Sonido ${i + 1}` }, svg);
    g.addEventListener("pointerdown", (e) => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      cambiar(i, Math.round((102 - p.y) / 6));
    });
    g.addEventListener("keydown", (e) => {
      const salto = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (salto) { e.preventDefault(); cambiar(i, melodia[i] + salto); }
    });
    return g;
  });

  function cambiar(i, grado) {
    parar();
    melodia[i] = Math.max(0, Math.min(7, grado));
    pintar();
    tocarGrado(melodia[i]);
  }
  function pintar() {
    melodia.forEach((grado, i) => {
      const g = grupos[i], x = INICIO + i * PASO;
      g.replaceChildren();
      crear("rect", { class: "zona", x: x - 24, y: 20, width: 48, height: 122 }, g);
      dibujarNota(g, x, grado);
      crear("text", { class: "nombre", x, y: 136 }, g).textContent = grado === 7 ? "do'" : NOTAS[grado];
      g.setAttribute("aria-valuenow", grado + 1);
      g.setAttribute("aria-valuetext", NOTAS[grado]);
    });
    // El algoritmo prueba las notas en orden, como un cuentakilometros de ocho cifras.
    const puesto = melodia.reduce((n, g) => n * 8 + g, 0) + 1;
    document.getElementById("puesto").textContent = puesto.toLocaleString("es-ES");
  }
  function parar() {
    relojes.forEach(clearTimeout); relojes = [];
    grupos.forEach((g) => g.classList.remove("suena"));
    if (audio) { audio.close(); audio = null; }
  }
  document.getElementById("escuchar").onclick = () => {
    parar();
    melodia.forEach((grado, i) => {
      tocarGrado(grado, i * 0.38, i === 11 ? 1.2 : 0.5);
      relojes.push(setTimeout(() => {
        grupos.forEach((g, j) => g.classList.toggle("suena", j === i));
      }, i * 380));
    });
    relojes.push(setTimeout(() => grupos[11].classList.remove("suena"), 12 * 380 + 500));
  };
  document.getElementById("azar").onclick = () => {
    parar(); melodia = melodia.map(() => Math.floor(Math.random() * 8)); pintar();
    document.getElementById("escuchar").click();
  };
  document.getElementById("inicio").onclick = () => { parar(); melodia = Array(12).fill(0); pintar(); };
  pintar();
})();
