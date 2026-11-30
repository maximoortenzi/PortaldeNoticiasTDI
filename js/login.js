/* =========================================================
   Página de login
   ---------------------------------------------------------
   Valida usuario y contraseña contra DummyJSON. Si la
   respuesta es correcta, guarda la sesión y redirige al
   panel de administración.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  App.ui.iniciarTema();

  /* Si ya hay una sesión activa, no tiene sentido mostrar el
     formulario otra vez. */
  if (App.auth.estaLogueado()) {
    window.location.replace("admin.html");
    return;
  }

  var form = document.getElementById("form-login");
  var error = document.getElementById("error-login");
  var boton = document.getElementById("btn-ingresar");

  form.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    error.hidden = true;

    var usuario = document.getElementById("usuario").value.trim();
    var password = document.getElementById("password").value;

    if (!usuario || !password) {
      error.textContent = "Completá usuario y contraseña.";
      error.hidden = false;
      return;
    }

    boton.disabled = true;
    boton.textContent = "Ingresando…";

    try {
      var datos = await App.auth.login(usuario, password);

      App.storage.guardarSesion({
        token: datos.accessToken,
        usuario: datos.username,
        nombre: datos.firstName + " " + datos.lastName
      });

      window.location.replace("admin.html");
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
      boton.disabled = false;
      boton.textContent = "Ingresar";
    }
  });
});
