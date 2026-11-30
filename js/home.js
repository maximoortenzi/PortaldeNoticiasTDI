/* =========================================================
   Página de inicio (modo visitante)
   ---------------------------------------------------------
   Muestra la fecha, la cotización del dólar, el botón de
   tema y la grilla con todas las noticias guardadas.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  App.ui.mostrarFechaActual();
  App.ui.iniciarTema();

  App.dolar.init(document.getElementById("dolar"));

  var contenedor = document.getElementById("lista-noticias");

  App.ui.iniciarImagenes(contenedor);
  App.ui.renderNoticias(contenedor, App.storage.obtenerNoticias());

  /* Si el navegador restaura la página desde la caché (por
     ejemplo, al volver con el botón "atrás" desde el panel),
     volvemos a leer las noticias por si cambiaron. */
  window.addEventListener("pageshow", function (evento) {
    if (evento.persisted) {
      App.ui.renderNoticias(contenedor, App.storage.obtenerNoticias());
    }
  });
});
