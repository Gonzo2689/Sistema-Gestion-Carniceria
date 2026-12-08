/* Autenticación y permisos por rol (Administrador / Usuario).
   Se carga en TODAS las páginas, antes de comun.js.
   - Los usuarios se guardan en localStorage (clave "carniceria_usuarios_v1").
   - La sesión vive en sessionStorage (se cierra con la pestaña) o en localStorage si se marca "Mantener sesión".
   - Las contraseñas no se guardan en texto plano, sino como huella (hash) con sal.
   NOTA: es un proyecto académico sin servidor; la protección es del lado del navegador. */
(function () {
  "use strict";

  var K_USUARIOS = "carniceria_usuarios_v1";
  var K_SESION = "carniceria_sesion_v1";
  var K_INTENTOS = "carniceria_intentos_v1";
  var MAX_INTENTOS = 5;
  var BLOQUEO_MS = 30000;

  var ROLES = { admin: "Administrador", usuario: "Usuario" };

  /* Qué secciones del sistema ve cada rol y qué acciones puede realizar */
  var PERMISOS = {
    admin: {
      secciones: ["dashboard", "productos", "inventario", "ventas", "clientes", "proveedores", "reportes", "usuarios", "cuenta"],
      acciones: ["*"]
    },
    usuario: {
      secciones: ["dashboard", "productos", "inventario", "ventas", "cuenta"],
      acciones: ["venta.registrar"]
    }
  };

  /* ---------- utilidades de almacenamiento ---------- */
  function leer(almacen, clave) {
    try {
      var t = almacen.getItem(clave);
      return t ? JSON.parse(t) : null;
    } catch (e) {
      return null;
    }
  }
  function escribir(almacen, clave, valor) {
    try {
      almacen.setItem(clave, JSON.stringify(valor));
      return true;
    } catch (e) {
      return false;
    }
  }
  function quitar(almacen, clave) {
    try {
      almacen.removeItem(clave);
    } catch (e) {
      /* sin almacenamiento */
    }
  }

  /* ---------- huella de contraseñas (cyrb53, doble pasada) ---------- */
  function cyrb53(str, seed) {
    var h1 = 0xdeadbeef ^ seed,
      h2 = 0x41c6ce57 ^ seed;
    for (var i = 0, ch; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }
  function huella(clave, sal) {
    var s = sal + ":" + clave;
    return cyrb53(s, 1) + cyrb53(s, 7) + cyrb53(s, 13);
  }
  function nuevaSal() {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }
  function nuevoId() {
    return "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function crearRegistro(nombre, usuario, rol, clave, activo) {
    var sal = nuevaSal();
    return {
      id: nuevoId(),
      nombre: nombre,
      usuario: usuario,
      rol: rol,
      activo: activo !== false,
      sal: sal,
      hash: huella(clave, sal),
      creado: new Date().toISOString()
    };
  }

  /* ---------- usuarios ---------- */
  function usuarios() {
    var lista = leer(localStorage, K_USUARIOS);
    if (!Array.isArray(lista) || !lista.length) {
      // Cuentas de demostración iniciales
      lista = [
        crearRegistro("Administrador General", "admin", "admin", "admin123", true),
        crearRegistro("Empleado de Ventas", "usuario", "usuario", "usuario123", true)
      ];
      escribir(localStorage, K_USUARIOS, lista);
    }
    return lista;
  }
  function guardarUsuarios(lista) {
    return escribir(localStorage, K_USUARIOS, lista);
  }
  function buscarPorNombre(lista, usuario) {
    var u = String(usuario || "").trim().toLowerCase();
    for (var i = 0; i < lista.length; i++) if (lista[i].usuario.toLowerCase() === u) return lista[i];
    return null;
  }
  function adminsActivos(lista) {
    return lista.filter(function (u) {
      return u.rol === "admin" && u.activo;
    }).length;
  }

  /* ---------- sesión ---------- */
  function actual() {
    var s = leer(sessionStorage, K_SESION) || leer(localStorage, K_SESION);
    if (!s || !s.id) return null;
    var lista = usuarios();
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].id === s.id) {
        if (!lista[i].activo) {
          cerrar();
          return null;
        }
        // El rol se toma siempre del registro de usuarios, no de lo guardado en la sesión
        return { id: lista[i].id, usuario: lista[i].usuario, nombre: lista[i].nombre, rol: lista[i].rol };
      }
    }
    cerrar();
    return null;
  }
  function cerrar() {
    quitar(sessionStorage, K_SESION);
    quitar(localStorage, K_SESION);
  }
  function estadoBloqueo() {
    var info = leer(localStorage, K_INTENTOS) || { n: 0, hasta: 0 };
    var resto = info.hasta - Date.now();
    return resto > 0 ? Math.ceil(resto / 1000) : 0;
  }
  function iniciar(usuario, clave, rol, recordar) {
    var espera = estadoBloqueo();
    if (espera > 0) {
      return { ok: false, bloqueo: espera, error: "Demasiados intentos fallidos. Espera " + espera + " s para volver a intentar." };
    }
    var lista = usuarios();
    var u = buscarPorNombre(lista, usuario);
    if (!u || u.hash !== huella(String(clave || ""), u.sal)) {
      var info = leer(localStorage, K_INTENTOS) || { n: 0, hasta: 0 };
      info.n = (info.n || 0) + 1;
      if (info.n >= MAX_INTENTOS) {
        info = { n: 0, hasta: Date.now() + BLOQUEO_MS };
        escribir(localStorage, K_INTENTOS, info);
        return { ok: false, bloqueo: BLOQUEO_MS / 1000, error: "Demasiados intentos fallidos. Espera " + BLOQUEO_MS / 1000 + " s para volver a intentar." };
      }
      escribir(localStorage, K_INTENTOS, info);
      var quedan = MAX_INTENTOS - info.n;
      return { ok: false, error: "Usuario o contraseña incorrectos." + (quedan <= 2 ? " Intentos restantes: " + quedan + "." : "") };
    }
    if (!u.activo) return { ok: false, error: "Esta cuenta está desactivada. Consulta con el administrador." };
    if (rol && u.rol !== rol) {
      return { ok: false, error: "Esta cuenta no tiene el perfil de " + ROLES[rol] + ". Elige el perfil correcto." };
    }
    quitar(localStorage, K_INTENTOS);
    cerrar();
    escribir(recordar ? localStorage : sessionStorage, K_SESION, { id: u.id, ts: Date.now() });
    return { ok: true, usuario: { id: u.id, usuario: u.usuario, nombre: u.nombre, rol: u.rol } };
  }

  /* ---------- permisos ---------- */
  function puede(accion) {
    var s = actual();
    if (!s) return false;
    var p = PERMISOS[s.rol];
    if (!p) return false;
    return p.acciones.indexOf("*") >= 0 || p.acciones.indexOf(accion) >= 0;
  }
  function seccionPermitida(seccion) {
    var s = actual();
    if (!s) return false;
    var p = PERMISOS[s.rol];
    return !!p && p.secciones.indexOf(seccion) >= 0;
  }

  /* ---------- administración de usuarios ---------- */
  function validar(d, esNuevo) {
    var nombre = String(d.nombre || "").trim();
    var usuario = String(d.usuario || "").trim();
    var clave = String(d.clave || "");
    if (nombre.length < 3) return "Escribe el nombre completo (mínimo 3 caracteres).";
    if (!/^[a-zA-Z0-9._-]{3,20}$/.test(usuario)) return "El usuario debe tener de 3 a 20 caracteres (letras, números, punto, guion o guion bajo).";
    if (!ROLES[d.rol]) return "Selecciona un rol válido.";
    if ((esNuevo || clave) && clave.length < 6) return "La contraseña debe tener al menos 6 caracteres.";
    return "";
  }
  function crearUsuario(d) {
    var s = actual();
    if (!s || !puede("usuario.gestionar")) return { ok: false, error: "No tienes permiso para administrar usuarios." };
    var err = validar(d, true);
    if (err) return { ok: false, error: err };
    var lista = usuarios();
    if (buscarPorNombre(lista, d.usuario)) return { ok: false, error: "Ese nombre de usuario ya existe." };
    lista.push(crearRegistro(String(d.nombre).trim(), String(d.usuario).trim(), d.rol, String(d.clave), d.activo !== false));
    guardarUsuarios(lista);
    return { ok: true };
  }
  function actualizarUsuario(id, d) {
    var s = actual();
    if (!s || !puede("usuario.gestionar")) return { ok: false, error: "No tienes permiso para administrar usuarios." };
    var err = validar(d, false);
    if (err) return { ok: false, error: err };
    var lista = usuarios();
    var u = lista.filter(function (x) {
      return x.id === id;
    })[0];
    if (!u) return { ok: false, error: "El usuario no existe." };
    var otro = buscarPorNombre(lista, d.usuario);
    if (otro && otro.id !== id) return { ok: false, error: "Ese nombre de usuario ya existe." };
    var pierdeAdmin = u.rol === "admin" && u.activo && (d.rol !== "admin" || d.activo === false);
    if (pierdeAdmin && id === s.id) return { ok: false, error: "No puedes quitarte el rol de administrador ni desactivar tu propia cuenta." };
    if (pierdeAdmin && adminsActivos(lista) <= 1) return { ok: false, error: "Debe existir al menos un administrador activo." };
    u.nombre = String(d.nombre).trim();
    u.usuario = String(d.usuario).trim();
    u.rol = d.rol;
    u.activo = d.activo !== false;
    if (d.clave) {
      u.sal = nuevaSal();
      u.hash = huella(String(d.clave), u.sal);
    }
    guardarUsuarios(lista);
    return { ok: true };
  }
  function eliminarUsuario(id) {
    var s = actual();
    if (!s || !puede("usuario.gestionar")) return { ok: false, error: "No tienes permiso para administrar usuarios." };
    if (id === s.id) return { ok: false, error: "No puedes eliminar tu propia cuenta." };
    var lista = usuarios();
    var u = lista.filter(function (x) {
      return x.id === id;
    })[0];
    if (!u) return { ok: false, error: "El usuario no existe." };
    if (u.rol === "admin" && u.activo && adminsActivos(lista) <= 1) return { ok: false, error: "Debe existir al menos un administrador activo." };
    guardarUsuarios(
      lista.filter(function (x) {
        return x.id !== id;
      })
    );
    return { ok: true };
  }
  function cambiarClave(id, claveActual, claveNueva) {
    var s = actual();
    if (!s || s.id !== id) return { ok: false, error: "Solo puedes cambiar tu propia contraseña." };
    var lista = usuarios();
    var u = lista.filter(function (x) {
      return x.id === id;
    })[0];
    if (!u || u.hash !== huella(String(claveActual || ""), u.sal)) return { ok: false, error: "La contraseña actual no es correcta." };
    if (String(claveNueva || "").length < 6) return { ok: false, error: "La nueva contraseña debe tener al menos 6 caracteres." };
    if (claveNueva === claveActual) return { ok: false, error: "La nueva contraseña debe ser distinta de la actual." };
    u.sal = nuevaSal();
    u.hash = huella(String(claveNueva), u.sal);
    guardarUsuarios(lista);
    return { ok: true };
  }

  /* Solo se aceptan destinos internos del sitio (evita redirecciones a otras webs) */
  function destinoSeguro(destino, porDefecto) {
    var d = String(destino || "");
    return /^[A-Za-z0-9_-]+\.html(\?[A-Za-z0-9_=&%.-]*)?(#[A-Za-z0-9_-]*)?$/.test(d) ? d : porDefecto || "index.html";
  }

  window.Auth = {
    ROLES: ROLES,
    rolNombre: function (r) {
      return ROLES[r] || r;
    },
    actual: actual,
    iniciar: iniciar,
    cerrar: cerrar,
    estadoBloqueo: estadoBloqueo,
    puede: puede,
    seccionPermitida: seccionPermitida,
    usuarios: usuarios,
    crearUsuario: crearUsuario,
    actualizarUsuario: actualizarUsuario,
    eliminarUsuario: eliminarUsuario,
    cambiarClave: cambiarClave,
    destinoSeguro: destinoSeguro
  };

  /* ---------- cabecera: usuario conectado y botón de salir ---------- */
  function iniciarCabecera() {
    var cab = document.querySelector(".site-header");
    if (!cab) return;
    var fecha = document.getElementById("fecha");
    var grupo = document.createElement("div");
    grupo.className = "cabecera-derecha";
    if (fecha) grupo.appendChild(fecha);

    var s = actual();
    var caja = document.createElement("div");
    caja.className = "sesion";
    if (s) {
      var avatar = document.createElement("span");
      avatar.className = "sesion-avatar";
      avatar.textContent = (s.nombre.trim().charAt(0) || "?").toUpperCase();
      var info = document.createElement("span");
      info.className = "sesion-info";
      var nombre = document.createElement("b");
      nombre.textContent = s.nombre;
      var rol = document.createElement("small");
      rol.textContent = ROLES[s.rol] || s.rol;
      rol.className = "rol-" + s.rol;
      info.appendChild(nombre);
      info.appendChild(rol);
      var salir = document.createElement("button");
      salir.type = "button";
      salir.className = "sesion-salir";
      salir.textContent = "Cerrar sesión";
      salir.addEventListener("click", function () {
        cerrar();
        location.href = "login.html?salio=1";
      });
      caja.appendChild(avatar);
      caja.appendChild(info);
      caja.appendChild(salir);
    } else if (!document.body.hasAttribute("data-login")) {
      var enlace = document.createElement("a");
      enlace.className = "sesion-login";
      enlace.href = "login.html";
      enlace.textContent = "Iniciar sesión";
      caja.appendChild(enlace);
    }
    if (caja.childNodes.length) grupo.appendChild(caja);
    cab.appendChild(grupo);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciarCabecera);
  else iniciarCabecera();
})();
