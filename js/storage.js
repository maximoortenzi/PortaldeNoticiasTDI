/* =========================================================
   Capa de almacenamiento (Web Storage)
   ---------------------------------------------------------
   Acá vive todo el acceso a localStorage y sessionStorage:
   noticias, tema, sesión y cotización del dólar.

   Tener las claves y las operaciones en un solo archivo evita
   repetir código en las tres páginas y hace más fácil de
   explicar dónde se guarda cada dato.
   ========================================================= */

App.storage = (function () {
  /* Lee y parsea un valor. Si no existe o está roto, devuelve
     el valor por defecto. */
  function leer(clave, porDefecto) {
    try {
      var crudo = localStorage.getItem(clave);
      return crudo === null ? porDefecto : JSON.parse(crudo);
    } catch (error) {
      return porDefecto;
    }
  }

  function escribir(clave, valor) {
    localStorage.setItem(clave, JSON.stringify(valor));
  }

  /* Genera un id único para cada noticia. */
  function nuevoId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return "n-" + Date.now() + "-" + Math.floor(Math.random() * 1000000);
  }

  /* Copia profunda simple de las noticias de ejemplo. */
  function copiarSeed() {
    return App.seedNoticias.map(function (noticia) {
      return {
        id: noticia.id,
        titulo: noticia.titulo,
        descripcion: noticia.descripcion,
        imagen: noticia.imagen,
        fecha: noticia.fecha
      };
    });
  }

  /* Devuelve las noticias guardadas. La primera vez siembra
     las 6 noticias de ejemplo. */
  function obtenerNoticias() {
    var noticias = leer(App.CLAVES.NOTICIAS, null);

    if (!Array.isArray(noticias)) {
      noticias = copiarSeed();
      guardarNoticias(noticias);
    }

    return noticias;
  }

  function guardarNoticias(noticias) {
    escribir(App.CLAVES.NOTICIAS, noticias);
  }

  function obtenerNoticia(id) {
    var noticias = obtenerNoticias();

    for (var i = 0; i < noticias.length; i++) {
      if (noticias[i].id === id) {
        return noticias[i];
      }
    }

    return null;
  }

  function agregarNoticia(datos) {
    var noticias = obtenerNoticias();

    var noticia = {
      id: nuevoId(),
      titulo: datos.titulo,
      descripcion: datos.descripcion,
      imagen: datos.imagen,
      fecha: new Date().toISOString().slice(0, 10)
    };

    /* La más nueva aparece primero en el home. */
    noticias.unshift(noticia);
    guardarNoticias(noticias);

    return noticia;
  }

  function actualizarNoticia(id, datos) {
    var noticias = obtenerNoticias();

    for (var i = 0; i < noticias.length; i++) {
      if (noticias[i].id === id) {
        noticias[i].titulo = datos.titulo;
        noticias[i].descripcion = datos.descripcion;
        noticias[i].imagen = datos.imagen;
        guardarNoticias(noticias);
        return noticias[i];
      }
    }

    return null;
  }

  function eliminarNoticia(id) {
    var noticias = obtenerNoticias().filter(function (noticia) {
      return noticia.id !== id;
    });

    guardarNoticias(noticias);
  }

  function restaurarNoticias() {
    var noticias = copiarSeed();
    guardarNoticias(noticias);
    return noticias;
  }

  /* ---------- Tema claro / oscuro ---------- */

  function obtenerTema() {
    return localStorage.getItem(App.CLAVES.TEMA) === "dark" ? "dark" : "light";
  }

  function guardarTema(tema) {
    localStorage.setItem(App.CLAVES.TEMA, tema);
  }

  /* ---------- Sesión ---------- */

  function leerSesion() {
    return leer(App.CLAVES.SESION, null);
  }

  /* Guarda el token en localStorage y deja un marcador en
     sessionStorage. El marcador desaparece al cerrar el
     navegador, y así sabemos que hay que cerrar la sesión. */
  function guardarSesion(sesion) {
    escribir(App.CLAVES.SESION, sesion);
    sessionStorage.setItem(App.CLAVES.ACTIVO, "1");
  }

  function cerrarSesion() {
    localStorage.removeItem(App.CLAVES.SESION);
    sessionStorage.removeItem(App.CLAVES.ACTIVO);
  }

  return {
    leer: leer,
    escribir: escribir,
    obtenerNoticias: obtenerNoticias,
    guardarNoticias: guardarNoticias,
    obtenerNoticia: obtenerNoticia,
    agregarNoticia: agregarNoticia,
    actualizarNoticia: actualizarNoticia,
    eliminarNoticia: eliminarNoticia,
    restaurarNoticias: restaurarNoticias,
    obtenerTema: obtenerTema,
    guardarTema: guardarTema,
    leerSesion: leerSesion,
    guardarSesion: guardarSesion,
    cerrarSesion: cerrarSesion
  };
})();
