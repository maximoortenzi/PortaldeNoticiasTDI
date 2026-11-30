/* =========================================================
   Configuración global del portal
   ---------------------------------------------------------
   Se carga antes que el resto de los scripts para que todas
   las páginas usen las mismas claves de Web Storage y las
   mismas URLs de APIs.
   ========================================================= */

window.App = window.App || {};

App.CLAVES = {
  NOTICIAS: "portal_noticias",
  TEMA: "portal_tema",
  SESION: "portal_sesion",
  ACTIVO: "portal_activo",
  DOLAR: "portal_dolar"
};

App.API = {
  LOGIN: "https://dummyjson.com/auth/login",
  DOLAR: "https://api.bluelytics.com.ar/v2/latest"
};
