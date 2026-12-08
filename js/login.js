/* Página de inicio de sesión (login.html) */
(function () {
  "use strict";

  var $ = function (id) {
    return document.getElementById(id);
  };
  var params = new URLSearchParams(location.search);
  var destino = Auth.destinoSeguro(params.get("next"), "index.html?seccion=dashboard#sistema");
  var temporizador = null;

  function mensaje(texto, tipo) {
    var m = $("loginMensaje");
    if (!texto) {
      m.hidden = true;
      m.textContent = "";
      return;
    }
    m.textContent = texto;
    m.className = "login-mensaje " + (tipo || "error");
    m.hidden = false;
  }

  function mostrarSesionActiva(s) {
    $("loginFormulario").hidden = true;
    $("loginActiva").hidden = false;
    $("activaNombre").textContent = s.nombre;
    $("activaRol").textContent = Auth.rolNombre(s.rol);
    $("activaIr").setAttribute("href", destino);
  }

  /* Cuenta regresiva cuando hay bloqueo por intentos fallidos */
  function controlarBloqueo(segundos) {
    var boton = $("loginEntrar");
    clearInterval(temporizador);
    if (segundos <= 0) {
      boton.disabled = false;
      boton.textContent = "Ingresar";
      return;
    }
    boton.disabled = true;
    var resto = segundos;
    boton.textContent = "Espera " + resto + " s";
    temporizador = setInterval(function () {
      resto--;
      if (resto <= 0) {
        clearInterval(temporizador);
        boton.disabled = false;
        boton.textContent = "Ingresar";
        mensaje("");
      } else {
        boton.textContent = "Espera " + resto + " s";
      }
    }, 1000);
  }

  /* Pestañas: iniciar sesión / registrar cliente */
  function pestana(registro) {
    $("panelIngreso").hidden = registro;
    $("panelRegistro").hidden = !registro;
    $("tabIngreso").classList.toggle("activo", !registro);
    $("tabRegistro").classList.toggle("activo", registro);
    $("tabIngreso").setAttribute("aria-selected", String(!registro));
    $("tabRegistro").setAttribute("aria-selected", String(registro));
  }
  $("tabIngreso").addEventListener("click", function () {
    pestana(false);
  });
  $("tabRegistro").addEventListener("click", function () {
    pestana(true);
  });
  if (location.hash === "#registro") pestana(true);

  function mensajeRegistro(texto, tipo) {
    var m = $("regMensaje");
    m.textContent = texto;
    m.className = "login-mensaje " + (tipo || "error");
    m.hidden = !texto;
  }
  /* Los clientes se guardan en los mismos datos que usa el sistema de gestión */
  $("formRegistro").addEventListener("submit", function (e) {
    e.preventDefault();
    var nombre = $("regNombre").value.trim().replace(/\s+/g, " ");
    var telefono = $("regTelefono").value.trim();
    var correo = $("regCorreo").value.trim();
    if (nombre.length < 3) return mensajeRegistro("Escribe tu nombre completo (mínimo 3 caracteres).");
    if (!/^[0-9+() -]{7,20}$/.test(telefono)) return mensajeRegistro("Escribe un teléfono válido (solo números, de 7 a 20 dígitos).");
    if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return mensajeRegistro("El correo electrónico no es válido.");
    var datos;
    try {
      datos = JSON.parse(localStorage.getItem("carniceria_sistema_v1") || "null");
    } catch (err) {
      datos = null;
    }
    datos = datos || { productos: [], clientes: [], proveedores: [], ventas: [] };
    datos.clientes = datos.clientes || [];
    var duplicado = datos.clientes.some(function (c) {
      return (c.telefono && c.telefono === telefono) || (correo && c.correo && c.correo.toLowerCase() === correo.toLowerCase());
    });
    if (duplicado) return mensajeRegistro("Ya existe un cliente registrado con ese teléfono o correo.");
    datos.clientes.push({ id: String(Date.now()), nombre: nombre, telefono: telefono, correo: correo });
    try {
      localStorage.setItem("carniceria_sistema_v1", JSON.stringify(datos));
    } catch (err) {
      return mensajeRegistro("No se pudo guardar el registro en este navegador.");
    }
    $("formRegistro").reset();
    mensajeRegistro("¡Listo, " + nombre + "! Quedaste registrado como cliente.", "ok");
  });

  var sesion = Auth.actual();
  if (sesion && !params.get("salio")) {
    mostrarSesionActiva(sesion);
  } else if (params.get("salio")) {
    mensaje("Cerraste sesión correctamente.", "ok");
  } else if (params.get("next")) {
    mensaje("Inicia sesión para continuar.", "ok");
  }
  controlarBloqueo(Auth.estadoBloqueo());

  $("activaSalir").addEventListener("click", function () {
    Auth.cerrar();
    location.href = "login.html?salio=1";
  });

  $("loginVer").addEventListener("click", function () {
    var campo = $("loginClave");
    var ver = campo.type === "password";
    campo.type = ver ? "text" : "password";
    this.textContent = ver ? "Ocultar" : "Mostrar";
    this.setAttribute("aria-label", ver ? "Ocultar contraseña" : "Mostrar contraseña");
  });

  document.querySelectorAll("[data-demo]").forEach(function (b) {
    b.addEventListener("click", function () {
      var rol = b.getAttribute("data-demo");
      $(rol === "admin" ? "rolAdmin" : "rolUsuario").checked = true;
      $("loginUsuario").value = rol === "admin" ? "admin" : "usuario";
      $("loginClave").value = rol === "admin" ? "admin123" : "usuario123";
      mensaje("");
      $("loginEntrar").focus();
    });
  });

  $("formLogin").addEventListener("submit", function (e) {
    e.preventDefault();
    var usuario = $("loginUsuario").value.trim();
    var clave = $("loginClave").value;
    var rol = document.querySelector('input[name="rol"]:checked').value;
    if (!usuario || !clave) {
      mensaje("Escribe tu usuario y tu contraseña.");
      (usuario ? $("loginClave") : $("loginUsuario")).focus();
      return;
    }
    var r = Auth.iniciar(usuario, clave, rol, $("loginRecordar").checked);
    if (!r.ok) {
      mensaje(r.error);
      $("loginClave").value = "";
      $("loginClave").focus();
      if (r.bloqueo) controlarBloqueo(r.bloqueo);
      return;
    }
    mensaje("Bienvenido, " + r.usuario.nombre + ". Ingresando…", "ok");
    $("loginEntrar").disabled = true;
    setTimeout(function () {
      location.href = destino;
    }, 450);
  });
})();
