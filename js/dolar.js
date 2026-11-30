/* =========================================================
   Cotización del dólar
   ---------------------------------------------------------
   Consume la API pública de Bluelytics y muestra el valor
   blue y oficial. Nunca hardcodea el precio.

   Manejo de errores:
   - Si la API responde mal, se usa la última cotización
     guardada en localStorage (si existe).
   - Si no hay nada guardado, se muestra un aviso con un
     botón para reintentar.
   ========================================================= */

App.dolar = (function () {
  var contenedor = null;

  function formatear(valor) {
    return "$" + Number(valor).toLocaleString("es-AR", {
      maximumFractionDigits: 0
    });
  }

  function formatearFecha(iso) {
    var fecha = new Date(iso);

    if (isNaN(fecha.getTime())) {
      return "";
    }

    return fecha.toLocaleString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function render(datos, desdeCache) {
    if (!contenedor) {
      return;
    }

    contenedor.innerHTML =
      '<span class="dolar-item">' +
      '<span class="dolar-etiqueta">Blue</span> ' +
      "<strong>" + formatear(datos.blue) + "</strong>" +
      "</span>" +
      '<span class="dolar-item">' +
      '<span class="dolar-etiqueta">Oficial</span> ' +
      "<strong>" + formatear(datos.oficial) + "</strong>" +
      "</span>" +
      (desdeCache
        ? '<span class="dolar-aviso" title="No se pudo actualizar: mostramos la última cotización guardada.">guardado</span>'
        : "");

    contenedor.title = "Actualizado: " + formatearFecha(datos.fecha);
  }

  function guardarCache(datos) {
    try {
      localStorage.setItem(
        App.CLAVES.DOLAR,
        JSON.stringify({ datos: datos, guardado: Date.now() })
      );
    } catch (error) {
      /* El almacenamiento puede estar lleno o deshabilitado. */
    }
  }

  function leerCache() {
    try {
      var crudo = localStorage.getItem(App.CLAVES.DOLAR);
      return crudo ? JSON.parse(crudo) : null;
    } catch (error) {
      return null;
    }
  }

  function mostrarError() {
    contenedor.innerHTML =
      '<span class="dolar-error">Sin conexión. ' +
      '<button type="button" class="btn-reintentar">Reintentar</button>' +
      "</span>";
  }

  async function cargar() {
    if (!contenedor) {
      return;
    }

    contenedor.innerHTML =
      '<span class="dolar-cargando">Cargando cotización…</span>';

    try {
      var respuesta = await fetch(App.API.DOLAR);

      if (!respuesta.ok) {
        throw new Error("HTTP " + respuesta.status);
      }

      var json = await respuesta.json();

      if (!json.blue || !json.oficial) {
        throw new Error("Respuesta inesperada de la API");
      }

      var datos = {
        blue: json.blue.value_sell,
        oficial: json.oficial.value_sell,
        fecha: json.last_update
      };

      guardarCache(datos);
      render(datos, false);
    } catch (error) {
      var cache = leerCache();

      if (cache && cache.datos) {
        render(cache.datos, true);
      } else {
        mostrarError();
      }
    }
  }

  function init(elemento) {
    contenedor = elemento;

    if (!contenedor) {
      return;
    }

    /* Delegación de eventos: el botón se crea recién cuando
       falla la petición, así que no existe al iniciar. */
    contenedor.addEventListener("click", function (evento) {
      if (evento.target.classList.contains("btn-reintentar")) {
        cargar();
      }
    });

    cargar();
  }

  return { init: init };
})();
