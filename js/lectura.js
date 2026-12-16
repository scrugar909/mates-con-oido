// Pide una lectura al Apps Script. Si esta cerrada, solo se entrega al profesor (con su clave del panel).
(async () => {
  const caja = document.getElementById("contenido");
  const n = Number(new URLSearchParams(location.search).get("n"));
  const m = /[#&]clave=([\w-]+)/.exec(location.hash);
  let clave = m ? m[1] : "";
  try {
    if (clave) { sessionStorage.setItem("clave", clave); history.replaceState(null, "", location.pathname + location.search); }
    else clave = sessionStorage.getItem("clave") || "";
  } catch (e) {}
  const aviso = (titulo, texto) => {
    caja.innerHTML = `<div class="texto cabecera"><a class="volver" href="index.html">Volver al programa</a><h1 style="margin-top:1.5rem">${titulo}</h1><p class="entrada">${texto}</p></div>`;
  };
  if (n === 1) return location.replace("lecturas/01-melodias.html");
  if (!MATES.datos || !Number.isInteger(n)) return aviso("Todavía no", "Esta lectura aún no está abierta.");
  let r;
  try {
    r = await (await fetch(`${MATES.datos}?accion=lectura&n=${n}&clave=${encodeURIComponent(clave)}`)).json();
  } catch (e) {
    return aviso("No se ha podido cargar", "Comprueba tu conexión y recarga la página.");
  }
  if (!r.ok) return aviso("Todavía no", "Esta lectura aún no está abierta. Pregunta a tu profesor cuándo la leeréis.");
  caja.innerHTML = r.html;
  const h1 = caja.querySelector("h1");
  if (h1) document.title = h1.textContent + " | Mates con oído";
  if (r.borrador) caja.insertAdjacentHTML("afterbegin", '<p class="borrador">Borrador cerrado: solo lo ves tú.</p>');
  iniciarLetra();
  // Los scripts insertados con innerHTML no se ejecutan: se vuelven a crear.
  caja.querySelectorAll("script").forEach((viejo) => {
    const s = document.createElement("script");
    s.textContent = viejo.textContent;
    viejo.replaceWith(s);
  });
})();
