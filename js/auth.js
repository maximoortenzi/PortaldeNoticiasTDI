/* =========================================================
   Autenticación
   ---------------------------------------------------------
   El login se valida contra la API de DummyJSON. No hay
   backend propio: la API devuelve un token que guardamos
   en el navegador.

   Importante: esto es una práctica académica. En un sitio
   real, la validación de credenciales y el manejo de tokens
   tienen que ocurrir en un servidor.
   ========================================================= */

App.auth = (function () {
  /* Hay sesión si existe el token guardado y, además, el
     marcador de la pestaña sigue vivo. */
  function estaLogueado() {
    var sesion = App.storage.leerSesion();
    var activo = sessionStorage.getItem(App.CLAVES.ACTIVO);
    return Boolean(sesion && sesion.token && activo);
  }

  /* Si quedó un token en localStorage pero el marcador de
     sessionStorage ya no está, significa que el navegador se
     cerró: descartamos la sesión vieja. */
  function reconciliarSesion() {
    var sesion = App.storage.leerSesion();
    var activo = sessionStorage.getItem(App.CLAVES.ACTIVO);

    if (sesion && !activo) {
      App.storage.cerrarSesion();
    }
  }

  async function login(usuario, password) {
    var respuesta;

    try {
      respuesta = await fetch(App.API.LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: usuario,
          password: password,
          expiresInMins: 60
        })
      });
    } catch (error) {
      throw new Error("No se pudo conectar con el servidor. Revisá tu conexión.");
    }

    if (!respuesta.ok) {
      throw new Error("Usuario o contraseña incorrectos.");
    }

    var datos = await respuesta.json();

    if (!datos.accessToken) {
      throw new Error("La API no devolvió una sesión válida.");
    }

    return datos;
  }

  /* Se usa en admin.html: si no hay sesión, redirige al login.
     El body arranca oculto (clase "verificando") y recién se
     muestra cuando la verificación pasa. */
  function requerirAdmin() {
    if (!estaLogueado()) {
      window.location.replace("login.html");
      return false;
    }

    document.body.classList.remove("verificando");
    return true;
  }

  function cerrarSesion() {
    App.storage.cerrarSesion();
    window.location.href = "index.html";
  }

  /* Se ejecuta apenas se carga este archivo en cualquier página. */
  reconciliarSesion();

  return {
    estaLogueado: estaLogueado,
    login: login,
    requerirAdmin: requerirAdmin,
    cerrarSesion: cerrarSesion,
    reconciliarSesion: reconciliarSesion
  };
})();
