// Lectura 1: compone una melodia de 12 sonidos y calcula su puesto en el disco.
(() => {
  const svg = document.getElementById("pentagrama");
  const ANCHO = 720, PASO = 52, INICIO = 92;
  let melodia = Array(12).fill(0), relojes = [];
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
    // El algoritmo prueba las notas en orden, como un contador en base 8.
    const puesto = melodia.reduce((n, g) => n * 8 + g, 0) + 1;
    document.getElementById("puesto").textContent = puesto.toLocaleString("es-ES", { useGrouping: "always" });
    document.getElementById("siguiente").disabled = melodia.every((g) => g === 7);
  }
  function parar() {
    relojes.forEach(clearTimeout); relojes = [];
    grupos.forEach((g) => g.classList.remove("suena", "cambia"));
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
  // Pasa a la siguiente melodia: sube la ultima nota o, si ya esta arriba, "se lleva una".
  document.getElementById("siguiente").onclick = () => {
    parar();
    let i = 11;
    while (i >= 0 && melodia[i] === 7) melodia[i--] = 0;
    if (i < 0) return;
    melodia[i]++;
    pintar();
    for (let j = i; j < 12; j++) grupos[j].classList.add("cambia");
    tocarGrado(melodia[i]);
  };
  pintar();

  // Ejemplo pequeno: nueve melodias de dos sonidos.
  document.querySelectorAll(".mini button").forEach((b) => {
    b.onclick = () => {
      parar();
      b.dataset.notas.split(",").forEach((g, i) => tocarGrado(Number(g), i * 0.4));
      document.querySelectorAll(".suena-mini").forEach((e) => e.classList.remove("suena-mini"));
      b.classList.add("suena-mini");
    };
  });
})();
