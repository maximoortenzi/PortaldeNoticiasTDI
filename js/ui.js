/* =========================================================
   Utilidades de interfaz
   ---------------------------------------------------------
   Funciones compartidas por el home, el login y el panel:
   tema, formato de fechas, tarjetas de noticias, escape de
   HTML y notificaciones (toasts).
   ========================================================= */

App.ui = (function () {
  /* Convierte texto en HTML seguro. Se usa antes de insertar
     contenido cargado por el administrador con innerHTML. */
  function escaparHtml(texto) {
    return String(texto == null ? "" : texto).replace(/[&<>"']/g, function (caracter) {
      var entidades = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };
      return entidades[caracter];
    });
  }

  /* Espera una fecha "YYYY-MM-DD" y la muestra como
     "28 de noviembre de 2026". Se agrega T12:00 para evitar
     corrimientos por zona horaria. */
  function formatearFecha(iso) {
    if (!iso) {
      return "";
    }

    var fecha = new Date(iso + "T12:00:00");

    if (isNaN(fecha.getTime())) {
      return "";
    }

    return fecha.toLocaleDateString("es-AR", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function mostrarFechaActual() {
    var elemento = document.getElementById("fecha");

    if (!elemento) {
      return;
    }

    elemento.textContent = new Date()
      .toLocaleDateString("es-AR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      })
      .replace(/^./, function (letra) {
        return letra.toUpperCase();
      });
  }

  /* Aplica el tema en el <html>, lo guarda y actualiza el botón. */
  function aplicarTema(tema) {
    document.documentElement.setAttribute("data-theme", tema);
    App.storage.guardarTema(tema);

    var boton = document.getElementById("btn-tema");

    if (!boton) {
      return;
    }

    var oscuro = tema === "dark";
    boton.setAttribute("aria-pressed", String(oscuro));
    boton.textContent = oscuro ? "Modo claro" : "Modo oscuro";
  }

  function iniciarTema() {
    var boton = document.getElementById("btn-tema");

    aplicarTema(App.storage.obtenerTema());

    if (!boton) {
      return;
    }

    boton.addEventListener("click", function () {
      var actual = document.documentElement.getAttribute("data-theme");
      aplicarTema(actual === "dark" ? "light" : "dark");
    });
  }

  function tarjetaNoticia(noticia) {
    var titulo = escaparHtml(noticia.titulo);
    var descripcion = escaparHtml(noticia.descripcion);
    var imagen = escaparHtml(noticia.imagen);
    var fecha = escaparHtml(formatearFecha(noticia.fecha));

    return (
      '<article class="noticia">' +
      '<img class="noticia-img" src="' + imagen + '" alt="' + titulo + '" loading="lazy">' +
      '<div class="noticia-cuerpo">' +
      '<p class="noticia-fecha">' + fecha + "</p>" +
      '<h2 class="noticia-titulo">' + titulo + "</h2>" +
      '<p class="noticia-desc">' + descripcion + "</p>" +
      "</div>" +
      "</article>"
    );
  }

  function renderNoticias(contenedor, noticias) {
    if (!contenedor) {
      return;
    }

    if (!noticias.length) {
      contenedor.innerHTML =
        '<p class="vacio">Todavía no hay noticias publicadas.</p>';
      return;
    }

    contenedor.innerHTML = noticias.map(tarjetaNoticia).join("");
  }

  /* Si una imagen externa falla, se reemplaza por el
     placeholder local. El evento "error" no burbujea, por eso
     se escucha en fase de captura. */
  function iniciarImagenes(contenedor) {
    if (!contenedor) {
      return;
    }

    contenedor.addEventListener(
      "error",
      function (evento) {
        if (evento.target.tagName === "IMG") {
          evento.target.src = "assets/img/placeholder.svg";
        }
      },
      true
    );
  }

  var temporizador = null;

  function toast(mensaje) {
    var elemento = document.getElementById("toast");

    if (!elemento) {
      return;
    }

    elemento.textContent = mensaje;
    elemento.classList.add("visible");

    clearTimeout(temporizador);
    temporizador = setTimeout(function () {
      elemento.classList.remove("visible");
    }, 2500);
  }

  return {
    escaparHtml: escaparHtml,
    formatearFecha: formatearFecha,
    mostrarFechaActual: mostrarFechaActual,
    aplicarTema: aplicarTema,
    iniciarTema: iniciarTema,
    renderNoticias: renderNoticias,
    iniciarImagenes: iniciarImagenes,
    toast: toast
  };
})();
