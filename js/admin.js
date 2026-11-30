/* =========================================================
   Panel de administración
   ---------------------------------------------------------
   CRUD de noticias:
   - Crear: formulario vacío + "Guardar noticia".
   - Editar: se cargan los datos en el formulario.
   - Eliminar: con confirmación.
   - Restaurar: vuelve a las 6 noticias de ejemplo.

   Todo se persiste en localStorage a través de App.storage.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  /* Si no hay sesión, esta función redirige al login y frena
     la ejecución del resto del panel. */
  if (!App.auth.requerirAdmin()) {
    return;
  }

  App.ui.iniciarTema();

  var sesion = App.storage.leerSesion();
  var nombre = sesion && sesion.nombre ? sesion.nombre : "administrador";
  document.getElementById("usuario-activo").textContent = "Hola, " + nombre;

  var form = document.getElementById("form-noticia");
  var idInput = document.getElementById("noticia-id");
  var tituloInput = document.getElementById("titulo");
  var descripcionInput = document.getElementById("descripcion");
  var imagenInput = document.getElementById("imagen");
  var errorForm = document.getElementById("error-form");
  var tituloForm = document.getElementById("titulo-form");
  var btnGuardar = document.getElementById("btn-guardar");
  var btnCancelar = document.getElementById("btn-cancelar");
  var cuerpoTabla = document.getElementById("cuerpo-tabla");
  var contador = document.getElementById("contador");
  var sinNoticias = document.getElementById("sin-noticias");

  /* Un solo listener para las miniaturas de la tabla: si una
     imagen externa falla, se muestra el placeholder local. */
  App.ui.iniciarImagenes(cuerpoTabla);

  function renderTabla() {
    var noticias = App.storage.obtenerNoticias();

    contador.textContent = noticias.length;
    sinNoticias.hidden = noticias.length > 0;

    cuerpoTabla.innerHTML = noticias
      .map(function (noticia) {
        var id = App.ui.escaparHtml(noticia.id);

        return (
          "<tr>" +
          '<td><img class="tabla-img" src="' +
          App.ui.escaparHtml(noticia.imagen) +
          '" alt=""></td>' +
          "<td>" +
          '<strong class="tabla-titulo">' +
          App.ui.escaparHtml(noticia.titulo) +
          "</strong>" +
          '<span class="tabla-fecha">' +
          App.ui.escaparHtml(App.ui.formatearFecha(noticia.fecha)) +
          "</span>" +
          "</td>" +
          '<td class="tabla-acciones">' +
          '<button type="button" class="btn btn-chico btn-secundario" data-accion="editar" data-id="' +
          id +
          '">Editar</button>' +
          '<button type="button" class="btn btn-chico btn-peligro" data-accion="eliminar" data-id="' +
          id +
          '">Eliminar</button>' +
          "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function limpiarFormulario() {
    form.reset();
    idInput.value = "";
    tituloForm.textContent = "Agregar noticia";
    btnGuardar.textContent = "Guardar noticia";
    btnCancelar.hidden = true;
    errorForm.hidden = true;
  }

  function mostrarError(mensaje) {
    errorForm.textContent = mensaje;
    errorForm.hidden = false;
  }

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    errorForm.hidden = true;

    var titulo = tituloInput.value.trim();
    var descripcion = descripcionInput.value.trim();
    var imagen = imagenInput.value.trim();

    if (!titulo || !descripcion || !imagen) {
      mostrarError("Completá título, descripción y URL de la imagen.");
      return;
    }

    if (!/^https?:\/\//i.test(imagen) && !/^assets\//i.test(imagen)) {
      mostrarError("La imagen debe ser un enlace que empiece con http:// o https://.");
      return;
    }

    var datos = {
      titulo: titulo,
      descripcion: descripcion,
      imagen: imagen
    };

    var id = idInput.value;

    if (id) {
      App.storage.actualizarNoticia(id, datos);
      App.ui.toast("Noticia actualizada.");
    } else {
      App.storage.agregarNoticia(datos);
      App.ui.toast("Noticia agregada.");
    }

    limpiarFormulario();
    renderTabla();
  });

  btnCancelar.addEventListener("click", limpiarFormulario);

  /* Delegación: un solo listener para todos los botones de la
     tabla, incluso los que se crean después. */
  cuerpoTabla.addEventListener("click", function (evento) {
    var boton = evento.target.closest("button[data-accion]");

    if (!boton) {
      return;
    }

    var id = boton.getAttribute("data-id");
    var accion = boton.getAttribute("data-accion");
    var noticia = App.storage.obtenerNoticia(id);

    if (!noticia) {
      return;
    }

    if (accion === "editar") {
      idInput.value = noticia.id;
      tituloInput.value = noticia.titulo;
      descripcionInput.value = noticia.descripcion;
      imagenInput.value = noticia.imagen;
      tituloForm.textContent = "Editar noticia";
      btnGuardar.textContent = "Guardar cambios";
      btnCancelar.hidden = false;
      errorForm.hidden = true;

      form.scrollIntoView({ behavior: "smooth", block: "start" });
      tituloInput.focus();
    }

    if (accion === "eliminar") {
      var confirmar = window.confirm(
        '¿Eliminar la noticia "' + noticia.titulo + '"?'
      );

      if (!confirmar) {
        return;
      }

      App.storage.eliminarNoticia(id);

      if (idInput.value === id) {
        limpiarFormulario();
      }

      renderTabla();
      App.ui.toast("Noticia eliminada.");
    }
  });

  document.getElementById("btn-restaurar").addEventListener("click", function () {
    var confirmar = window.confirm(
      "¿Restaurar las 6 noticias de ejemplo? Se reemplazan las noticias actuales."
    );

    if (!confirmar) {
      return;
    }

    App.storage.restaurarNoticias();
    limpiarFormulario();
    renderTabla();
    App.ui.toast("Noticias de ejemplo restauradas.");
  });

  document.getElementById("btn-salir").addEventListener("click", function () {
    App.storage.cerrarSesion();
    window.location.href = "index.html";
  });

  renderTabla();
});
