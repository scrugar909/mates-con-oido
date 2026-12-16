// La lectura 1 esta en la propia web. Si el profesor la cierra en el panel, aqui se oculta.
(async () => {
  const m = /[#&]clave=([\w-]+)/.exec(location.hash);
  let clave = m ? m[1] : "";
  try {
    if (clave) { sessionStorage.setItem("clave", clave); history.replaceState(null, "", location.pathname); }
    else clave = sessionStorage.getItem("clave") || "";
  } catch (e) {}
  try {
    const r = await (await fetch(`${MATES.datos}?accion=estado&clave=${encodeURIComponent(clave)}`)).json();
    if (r.primera !== false) return;
    const main = document.querySelector("main");
    if (r.profesor) main.insertAdjacentHTML("afterbegin", '<p class="borrador">Lectura cerrada: solo la ves tú.</p>');
    else main.innerHTML = '<div class="texto cabecera"><h1 style="margin-top:1.5rem">Todavía no</h1><p class="entrada">Esta lectura no está abierta ahora. Pregunta a tu profesor cuándo la leeréis.</p></div>';
  } catch (e) {} // Sin conexion con el panel, la lectura se queda visible.
})();
