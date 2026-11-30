# Actualidad

Portal de noticias desarrollado como trabajo práctico para **Taller de Internet 1** (Universidad Austral, 2026).

El sitio tiene un **modo visitante** público y un **panel de administración** protegido con login, donde se pueden crear, editar y eliminar noticias. Todo se guarda en el navegador con Web Storage: no hay backend ni base de datos.

> Las noticias precargadas son de ejemplo y no representan noticias reales.

## Demo

- **Sitio publicado:** https://maximoortenzi.github.io/PortaldeNoticiasTDI/
- **Repositorio:** https://github.com/maximoortenzi/PortaldeNoticiasTDI

## Tecnologías

- HTML5
- CSS3 (variables, grid, flexbox, modo oscuro)
- JavaScript vanilla (sin frameworks ni librerías)
- Web Storage: `localStorage` y `sessionStorage`
- APIs externas:
  - [DummyJSON Auth](https://dummyjson.com/docs/auth) para validar el login.
  - [Bluelytics](https://bluelytics.com.ar/#!/api) para la cotización del dólar.

## Funcionalidades

### Modo visitante

- Home pública con la lista de noticias (título, descripción, imagen y fecha).
- Cotización del dólar **blue** y **oficial** actualizada desde la API.
- Manejo de error de conexión: si la API falla, se muestra la última cotización guardada o un aviso con botón para reintentar.
- Modo claro / oscuro persistente entre visitas.
- Diseño responsive.

### Modo administrador

- Login con usuario y contraseña validados contra DummyJSON.
- Sesión persistente mientras el navegador está abierto; al cerrarlo se cierra la sesión.
- Panel con listado de noticias y contador.
- Crear, editar y eliminar noticias.
- Confirmación antes de eliminar.
- Botón para restaurar las 6 noticias de ejemplo.
- Notificaciones (toasts) de cada acción.

## Credenciales de administrador

La autenticación se valida contra DummyJSON. Usuario de prueba:

```text
Usuario:  emilys
Contraseña: emilyspass
```

> Las credenciales son públicas porque pertenecen a la API de demostración de DummyJSON. No usar datos reales.

## Cómo ejecutar el proyecto

### Opción 1: abrir el archivo

Descargar o clonar el repositorio y abrir `index.html` con doble clic. El sitio funciona sin servidor porque usa scripts clásicos (no módulos ES).

### Opción 2: servidor local (recomendado)

Desde la carpeta del proyecto:

```bash
python -m http.server 8000
```

Luego abrir `http://localhost:8000` en el navegador.

## Estructura del proyecto

```text
/
├── index.html              → Home pública (modo visitante)
├── login.html              → Formulario de acceso
├── admin.html              → Panel de administración (CRUD)
├── css/
│   └── styles.css          → Estilos, temas y responsive
├── js/
│   ├── config.js           → Claves de storage y URLs de APIs
│   ├── data/
│   │   └── seed.js         → 6 noticias de ejemplo
│   ├── storage.js          → Acceso a localStorage / sessionStorage
│   ├── auth.js             → Login, sesión y protección del panel
│   ├── dolar.js            → Consumo de la API de Bluelytics
│   ├── ui.js               → Tema, tarjetas, fechas y toasts
│   ├── home.js             → Inicialización del home
│   ├── login.js            → Inicialización del login
│   └── admin.js            → Inicialización del panel y CRUD
├── assets/
│   └── img/
│       ├── favicon.svg
│       └── placeholder.svg
└── README.md
```

## Cómo se guardan los datos

| Dato | Clave | Dónde |
| --- | --- | --- |
| Noticias | `portal_noticias` | `localStorage` |
| Tema | `portal_tema` | `localStorage` |
| Sesión (token y usuario) | `portal_sesion` | `localStorage` |
| Marcador de sesión activa | `portal_activo` | `sessionStorage` |
| Última cotización del dólar | `portal_dolar` | `localStorage` |

### Lógica de la sesión

El trabajo pide dos cosas a la vez: que la sesión persista en `localStorage` y que se cierre al cerrar el navegador. Para cumplir ambas:

1. Al iniciar sesión se guarda el token en `localStorage` y un marcador en `sessionStorage`.
2. Al navegar entre páginas, el token sigue disponible.
3. Al cerrar el navegador, `sessionStorage` se vacía. En la próxima visita, `auth.js` detecta que hay token pero no marcador, y cierra la sesión automáticamente.

> Aclaración: la autenticación es académica y ocurre en el cliente. En un sitio real, las credenciales y los tokens deben validarse en un servidor.

## Cómo cambiar el nombre y los colores

- **Nombre del portal:** buscar “Actualidad” en `index.html`, `login.html` y `admin.html`.
- **Colores:** editar las variables `--accent`, `--bg`, `--surface`, `--text` y `--line` al inicio de `css/styles.css`.
- **Noticias iniciales:** editar el array de `js/data/seed.js`.

## Publicación en GitHub Pages

1. Subir los cambios a la rama `main`.
2. En GitHub, entrar a **Settings → Pages**.
3. En **Source**, elegir **Deploy from a branch**.
4. Seleccionar la rama `main` y la carpeta `/ (root)`.
5. Guardar y esperar a que GitHub genere la URL pública.

## Organización del trabajo

- Cada integrante trabaja en una rama propia (`feat/...` o `fix/...`).
- Los cambios se integran a `main` mediante Pull Requests.
- Uno o dos responsables revisan y mergean.
- `main` es la rama que se publica en GitHub Pages.
