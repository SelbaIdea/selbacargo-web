// Configuración del banner de cookies SELBA para selbacargo.com.
// Va en un archivo aparte (y no dentro del HTML) porque la política de seguridad
// de la web (vercel.json, Content-Security-Policy) no permite scripts en línea.
// Si cambian las cookies de la web, cambia "version" para volver a pedir el consentimiento.
window.SELBA_COOKIES_CONFIG = {
  product: "SELBA Cargo",
  owner: "SELBA I.D.E.A.",
  policyUrl: "/politica-de-cookies",
  privacyUrl: "/politica-de-privacidad",
  version: "2026-12-14",
  categories: {}
};
