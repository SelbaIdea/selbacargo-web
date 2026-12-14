// Muestra la elección actual de cookies en la página Configuración de cookies.
document.addEventListener("DOMContentLoaded", function () {
  var el = document.getElementById("sc-estado");
  if (!el) return;
  function pintar() {
    var d = window.SelbaCookies && SelbaCookies.get();
    if (!d) { el.textContent = "Sin elegir"; return; }
    var cats = (window.SELBA_COOKIES_CONFIG || {}).categories || {};
    var activas = Object.keys(d.categories).filter(function (c) { return d.categories[c]; })
      .map(function (c) { return cats[c] ? cats[c].label : c; });
    el.textContent = activas.length ? "Aceptadas: " + activas.join(", ") : "Solo cookies técnicas";
  }
  pintar();
  document.addEventListener("selba:consent", pintar);
});
