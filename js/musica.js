// Sonido y pentagrama compartidos por todas las lecturas.
const NOTAS = ["do", "re", "mi", "fa", "sol", "la", "si", "do agudo"];
const SEMITONOS = [0, 2, 4, 5, 7, 9, 11, 12];
const SVG = "http://www.w3.org/2000/svg";
let audio = null;
const callar = () => { if (audio) { audio.close(); audio = null; } };

// Prepara el audio. Los navegadores exigen que haya antes un clic o una tecla.
function prepararAudio() {
  const Contexto = window.AudioContext || window.webkitAudioContext;
  if (!Contexto) return null;
  audio = audio || new Contexto();
  if (audio.state === "suspended") audio.resume();
  return audio;
}

// Toca una frecuencia (en Hz) dentro de "retardo" segundos.
function tocarFrecuencia(hz, retardo = 0, duracion = 0.5) {
  const a = prepararAudio();
  if (!a) return;
  const t = a.currentTime + retardo + 0.02;
  const salida = a.createGain();
  salida.gain.setValueAtTime(0.0001, t);
  salida.gain.exponentialRampToValueAtTime(0.28, t + 0.015);
  salida.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
  salida.connect(a.destination);
  [[1, 1], [2, 0.3], [3, 0.12]].forEach(([armonico, fuerza]) => {
    const o = a.createOscillator(), g = a.createGain();
    o.frequency.value = hz * armonico;
    g.gain.value = fuerza;
    o.connect(g).connect(salida);
    o.start(t);
    o.stop(t + duracion + 0.05);
  });
}
// Sonido mantenido y parejo, para escuchar los batidos entre dos notas.
function tocarSostenido(hz, retardo = 0, duracion = 4) {
  const a = prepararAudio();
  if (!a) return;
  const t = a.currentTime + retardo + 0.02, salida = a.createGain();
  salida.gain.setValueAtTime(0.0001, t);
  salida.gain.exponentialRampToValueAtTime(0.12, t + 0.08);
  salida.gain.setValueAtTime(0.12, t + duracion - 0.4);
  salida.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
  salida.connect(a.destination);
  [[1, 1], [2, 0.5], [3, 0.4], [4, 0.3], [5, 0.25]].forEach(([armonico, fuerza]) => {
    const o = a.createOscillator(), g = a.createGain();
    o.frequency.value = hz * armonico; g.gain.value = fuerza;
    o.connect(g).connect(salida); o.start(t); o.stop(t + duracion + 0.05);
  });
}
// Grado 0 = do central (261,63 Hz); grado 7 = do agudo.
const tocarGrado = (grado, retardo, duracion) =>
  tocarFrecuencia(261.6256 * 2 ** (SEMITONOS[grado] / 12), retardo, duracion);

function crear(tipo, atributos, padre) {
  const e = document.createElementNS(SVG, tipo);
  for (const k in atributos) e.setAttribute(k, atributos[k]);
  if (padre) padre.appendChild(e);
  return e;
}

// Altura en el dibujo: la primera linea (mi) esta en y = 90.
const alturaDe = (grado) => 102 - grado * 6;

function dibujarPentagrama(svg, ancho) {
  for (let i = 0; i < 5; i++)
    crear("line", { class: "linea", x1: 4, x2: ancho - 4, y1: 90 - i * 12, y2: 90 - i * 12 }, svg);
  crear("text", { class: "clave", x: 8, y: 90, "font-size": 48 }, svg).textContent = "\u{1D11E}";
}

function dibujarNota(grupo, x, grado) {
  const y = alturaDe(grado);
  if (grado === 0) crear("line", { class: "linea", x1: x - 14, x2: x + 14, y1: y, y2: y }, grupo);
  crear("path", { d: grado < 6 ? `M${x + 7.5} ${y - 2}V${y - 38}` : `M${x - 7.5} ${y + 2}V${y + 38}` }, grupo);
  crear("ellipse", { cx: x, cy: y, rx: 8, ry: 5.6, transform: `rotate(-18 ${x} ${y})` }, grupo);
}
