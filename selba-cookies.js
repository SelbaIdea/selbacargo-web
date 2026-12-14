/*!
 * SELBA Cookies v1.0 — Banner de consentimiento de cookies para productos SELBA I.D.E.A.
 * Cumple la Guía sobre el uso de las cookies de la AEPD (art. 22.2 LSSI + RGPD):
 *  - Aceptar, Rechazar y Configurar en la primera capa, con el mismo formato.
 *  - Ninguna cookie no técnica se carga antes del consentimiento.
 *  - Segunda capa por categorías, desmarcadas por defecto.
 *  - Consentimiento guardado con fecha y versión; caduca a los 12 meses (AEPD: máx. 24).
 *  - Retirada igual de fácil: cualquier elemento con [data-selba-cookies-open] reabre el panel.
 *  - Al rechazar o retirar, borra las cookies declaradas y recarga la página.
 *
 * USO
 * 1) Configura y carga el script lo antes posible en <head>:
 *    <script>
 *      window.SELBA_COOKIES_CONFIG = {
 *        product: "Selba Cargo",
 *        owner: "SELBA I.D.E.A.",
 *        policyUrl: "/politica-de-cookies",
 *        privacyUrl: "/politica-de-privacidad",
 *        version: "2026-12-14",          // cámbiala si cambian las cookies: se vuelve a pedir consentimiento
 *        categories: {
 *          analytics: { label: "Analítica", description: "Estadísticas de uso para mejorar el servicio.", cookies: ["_ga", "_ga_*"] },
 *          marketing: { label: "Publicidad", description: "Anuncios personalizados y medición de campañas.", cookies: ["_fbp", "_gcl_au"] }
 *        }
 *      };
 *    </script>
 *    <script src="/selba-cookies.js" defer></script>
 *
 * 2) Bloquea cada script de terceros cambiando su tipo y marcando su categoría:
 *    <script type="text/plain" data-selba-cookie="analytics" src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>
 *    <script type="text/plain" data-selba-cookie="analytics"> ...código inline... </script>
 *    Iframes (YouTube, mapas): <iframe data-selba-cookie="marketing" data-src="https://..."></iframe>
 *
 * 3) Enlace permanente en el pie:  <a href="#" data-selba-cookies-open>Configurar cookies</a>
 *
 * API: SelbaCookies.open(), SelbaCookies.get(), SelbaCookies.has("analytics"), SelbaCookies.reset()
 * Evento: document.addEventListener("selba:consent", e => e.detail)  // { categories, date, version }
 */
(function () {
  "use strict";

  var DEFAULTS = {
    product: "este sitio",
    owner: "SELBA I.D.E.A.",
    policyUrl: "/politica-de-cookies",
    privacyUrl: "/politica-de-privacidad",
    version: "1",
    maxAgeDays: 365,
    cookieName: "selba_consent",
    lang: {
      title: "Usamos cookies",
      text: "{owner} utiliza cookies propias técnicas, necesarias para que {product} funcione, y, solo si las aceptas, cookies propias y de terceros para las finalidades indicadas en la configuración. Puedes aceptarlas, rechazarlas o elegir cuáles permites.",
      minors: "Si eres menor de 14 años, pide a tu padre, madre o tutor que acepte o rechace las cookies.",
      accept: "Aceptar",
      reject: "Rechazar",
      settings: "Configurar",
      save: "Guardar mi selección",
      policy: "Política de cookies",
      panelTitle: "Configuración de cookies",
      necessaryLabel: "Técnicas (siempre activas)",
      necessaryDescription: "Imprescindibles para que el sitio funcione y para recordar tu elección sobre cookies. No requieren consentimiento.",
      close: "Cerrar"
    },
    showMinorsNotice: false,
    categories: {},
    primaryColor: "#1f3a2e",
    textColor: "#1b1b1b",
    background: "#ffffff"
  };

  var cfg = merge(DEFAULTS, window.SELBA_COOKIES_CONFIG || {});
  cfg.lang = merge(DEFAULTS.lang, (window.SELBA_COOKIES_CONFIG || {}).lang || {});
  var root = null;

  function merge(a, b) {
    var o = {}, k;
    for (k in a) o[k] = a[k];
    for (k in b) o[k] = b[k];
    return o;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fill(s) {
    return esc(s).replace("{owner}", esc(cfg.owner)).replace("{product}", esc(cfg.product));
  }

  /* ---------- Almacenamiento del consentimiento (cookie técnica exenta) ---------- */
  function read() {
    var m = document.cookie.match(new RegExp("(?:^|; )" + cfg.cookieName + "=([^;]*)"));
    if (!m) return null;
    try {
      var data = JSON.parse(decodeURIComponent(m[1]));
      if (data.version !== cfg.version) return null;
      if (Date.now() - new Date(data.date).getTime() > cfg.maxAgeDays * 864e5) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  function write(categories) {
    var data = { version: cfg.version, date: new Date().toISOString(), categories: categories };
    var secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = cfg.cookieName + "=" + encodeURIComponent(JSON.stringify(data)) +
      "; Max-Age=" + cfg.maxAgeDays * 86400 + "; Path=/; SameSite=Lax" + secure;
    return data;
  }

  /* ---------- Borrado de cookies de categorías rechazadas ---------- */
  function deleteCookie(name) {
    var host = location.hostname.split(".");
    var domains = [""];
    for (var i = 0; i < host.length - 1; i++) domains.push("; domain=." + host.slice(i).join("."));
    domains.forEach(function (d) {
      document.cookie = name + "=; Max-Age=0; Path=/" + d;
    });
  }

  function purge(rejected) {
    var existing = document.cookie.split("; ").map(function (c) { return c.split("=")[0]; });
    rejected.forEach(function (cat) {
      var patterns = (cfg.categories[cat] && cfg.categories[cat].cookies) || [];
      patterns.forEach(function (p) {
        var re = new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
        existing.forEach(function (name) { if (re.test(name)) deleteCookie(name); });
      });
    });
  }

  /* ---------- Activación de scripts e iframes bloqueados ---------- */
  function activate(categories) {
    document.querySelectorAll('script[type="text/plain"][data-selba-cookie]').forEach(function (old) {
      if (!categories[old.getAttribute("data-selba-cookie")]) return;
      var s = document.createElement("script");
      for (var i = 0; i < old.attributes.length; i++) {
        var a = old.attributes[i];
        if (a.name !== "type" && a.name !== "data-selba-cookie") s.setAttribute(a.name, a.value);
      }
      s.text = old.text;
      old.parentNode.replaceChild(s, old);
    });
    document.querySelectorAll("iframe[data-selba-cookie][data-src]").forEach(function (f) {
      if (categories[f.getAttribute("data-selba-cookie")]) {
        f.src = f.getAttribute("data-src");
        f.removeAttribute("data-src");
      }
    });
  }

  function apply(categories, previous) {
    var data = write(categories);
    var rejected = Object.keys(cfg.categories).filter(function (c) { return !categories[c]; });
    purge(rejected);
    document.dispatchEvent(new CustomEvent("selba:consent", { detail: data }));
    var withdrew = previous && rejected.some(function (c) { return previous.categories[c]; });
    if (withdrew) {
      location.reload(); // los scripts ya cargados no se pueden descargar: se recarga sin ellos
      return;
    }
    activate(categories);
    hide();
  }

  function all(value) {
    var o = {};
    Object.keys(cfg.categories).forEach(function (c) { o[c] = value; });
    return o;
  }

  /* ---------- Interfaz ---------- */
  function css() {
    if (document.getElementById("selba-cookies-style")) return;
    var st = document.createElement("style");
    st.id = "selba-cookies-style";
    st.textContent =
      "#selba-cookies{position:fixed;inset:auto 0 0 0;z-index:2147483000;display:flex;justify-content:center;padding:16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}" +
      "#selba-cookies .sc-box{background:" + cfg.background + ";color:" + cfg.textColor + ";max-width:760px;width:100%;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,.2);padding:20px 24px;max-height:85vh;overflow:auto}" +
      "#selba-cookies h2{font-size:18px;margin:0 0 8px}#selba-cookies p{font-size:14px;line-height:1.5;margin:0 0 12px}" +
      "#selba-cookies a{color:" + cfg.primaryColor + ";text-decoration:underline}" +
      "#selba-cookies .sc-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}" +
      "#selba-cookies .sc-btn{flex:1 1 160px;font:600 15px/1 inherit;font-family:inherit;padding:12px 16px;border-radius:8px;cursor:pointer;border:2px solid " + cfg.primaryColor + ";background:" + cfg.primaryColor + ";color:#fff}" +
      "#selba-cookies .sc-btn:focus-visible,#selba-cookies input:focus-visible{outline:3px solid #f2a900;outline-offset:2px}" +
      "#selba-cookies .sc-cat{border-top:1px solid #e3e3e3;padding:12px 0;display:flex;gap:12px;align-items:flex-start}" +
      "#selba-cookies .sc-cat label{font-weight:600;font-size:15px;display:block;margin-bottom:4px}#selba-cookies .sc-cat p{margin:0}" +
      "#selba-cookies input[type=checkbox]{width:20px;height:20px;margin-top:2px;accent-color:" + cfg.primaryColor + "}";
    document.head.appendChild(st);
  }

  function hide() {
    if (root) { root.remove(); root = null; }
  }

  function render(mode) {
    css();
    hide();
    var L = cfg.lang;
    var current = read();
    root = document.createElement("div");
    root.id = "selba-cookies";
    var links = '<a href="' + esc(cfg.policyUrl) + '">' + esc(L.policy) + "</a>";
    var html = '<div class="sc-box" role="dialog" aria-modal="false" aria-labelledby="sc-title">';

    if (mode === "settings") {
      html += '<h2 id="sc-title">' + esc(L.panelTitle) + "</h2>";
      html += '<div class="sc-cat"><input type="checkbox" checked disabled id="sc-nec"><div><label for="sc-nec">' +
        esc(L.necessaryLabel) + "</label><p>" + esc(L.necessaryDescription) + "</p></div></div>";
      Object.keys(cfg.categories).forEach(function (c) {
        var cat = cfg.categories[c];
        var on = current && current.categories[c] ? " checked" : "";
        html += '<div class="sc-cat"><input type="checkbox" id="sc-' + esc(c) + '" data-cat="' + esc(c) + '"' + on + '><div><label for="sc-' +
          esc(c) + '">' + esc(cat.label) + "</label><p>" + esc(cat.description || "") + "</p></div></div>";
      });
      html += "<p>" + links + "</p>";
      html += '<div class="sc-actions">' +
        '<button type="button" class="sc-btn" data-act="reject">' + esc(L.reject) + "</button>" +
        '<button type="button" class="sc-btn" data-act="save">' + esc(L.save) + "</button>" +
        '<button type="button" class="sc-btn" data-act="accept">' + esc(L.accept) + "</button></div>";
    } else {
      html += '<h2 id="sc-title">' + esc(L.title) + "</h2>";
      html += "<p>" + fill(L.text) + " " + links + ".</p>";
      if (cfg.showMinorsNotice) html += "<p>" + esc(L.minors) + "</p>";
      html += '<div class="sc-actions">' +
        '<button type="button" class="sc-btn" data-act="accept">' + esc(L.accept) + "</button>" +
        '<button type="button" class="sc-btn" data-act="reject">' + esc(L.reject) + "</button>" +
        '<button type="button" class="sc-btn" data-act="settings">' + esc(L.settings) + "</button></div>";
    }
    html += "</div>";
    root.innerHTML = html;
    document.body.appendChild(root);

    root.addEventListener("click", function (e) {
      var act = e.target.getAttribute && e.target.getAttribute("data-act");
      if (!act) return;
      var prev = read();
      if (act === "accept") apply(all(true), prev);
      else if (act === "reject") apply(all(false), prev);
      else if (act === "settings") render("settings");
      else if (act === "save") {
        var sel = all(false);
        root.querySelectorAll("input[data-cat]").forEach(function (i) { sel[i.getAttribute("data-cat")] = i.checked; });
        apply(sel, prev);
      }
    });
    var first = root.querySelector(".sc-btn");
    if (first && mode === "settings") first.focus();
  }

  /* ---------- API pública ---------- */
  window.SelbaCookies = {
    open: function () { render("settings"); },
    get: read,
    has: function (cat) { var d = read(); return !!(d && d.categories[cat]); },
    reset: function () { deleteCookie(cfg.cookieName); render("banner"); }
  };

  function init() {
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-selba-cookies-open]");
      if (t) { e.preventDefault(); render("settings"); }
    });
    var data = read();
    if (data) activate(data.categories);
    else render("banner");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
