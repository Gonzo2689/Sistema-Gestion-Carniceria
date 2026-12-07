/* Pantalla de carga: una balanza de carnicero "pesa" el pedido mientras carga la página.
   Al terminar, un cuchillo cae, corta la pantalla en dos y se revela el sitio.
   Se carga en el <head> para que aparezca antes que el contenido. */
(function () {
  "use strict";

  var raiz = document.documentElement;
  var pagina = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var esInicio = pagina === "index.html" || pagina === "";

  // En el inicio se muestra siempre; en las demás páginas solo la primera vez de la sesión.
  try {
    if (!esInicio && sessionStorage.getItem("carniceria-cargado")) return;
    sessionStorage.setItem("carniceria-cargado", "1");
  } catch (e) {
    /* sin sessionStorage: se muestra igual */
  }

  var reducir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MIN = reducir ? 500 : esInicio ? 3200 : 2200; // tiempo mínimo visible (ms)

  raiz.classList.add("cargando");

  /* ---- Construcción de la balanza (SVG) ---- */
  var CX = 150,
    CY = 172;
  function polar(r, grados) {
    var a = (grados * Math.PI) / 180;
    return [CX + r * Math.sin(a), CY - r * Math.cos(a)];
  }
  var marcas = "";
  for (var i = 0; i <= 50; i++) {
    var ang = -120 + i * 4.8;
    var mayor = i % 5 === 0;
    var p1 = polar(66, ang);
    var p2 = polar(mayor ? 54 : 60, ang);
    marcas +=
      '<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) +
      '" y2="' + p2[1].toFixed(1) + '" stroke="#3a2a24" stroke-width="' + (mayor ? 2.2 : 1) + '" stroke-linecap="round"/>';
    if (i % 10 === 0) {
      var t = polar(43, ang);
      marcas +=
        '<text x="' + t[0].toFixed(1) + '" y="' + (t[1] + 4).toFixed(1) +
        '" text-anchor="middle" font-size="12" font-weight="700" fill="#5c1010" font-family="Georgia,serif">' + i / 5 + "</text>";
    }
  }

  var svg =
    '<svg class="tel-balanza" viewBox="0 0 300 310" aria-hidden="true">' +
    "<defs>" +
    '<linearGradient id="telEsm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c22a35"/><stop offset="1" stop-color="#7a1019"/></linearGradient>' +
    '<linearGradient id="telAcero" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".5" stop-color="#c5ccd4"/><stop offset="1" stop-color="#8a939d"/></linearGradient>' +
    '<radialGradient id="telDial" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f0e2c4"/></radialGradient>' +
    '<linearGradient id="telBife" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e0484c"/><stop offset=".55" stop-color="#b02430"/><stop offset="1" stop-color="#7e1520"/></linearGradient>' +
    "</defs>" +
    '<ellipse cx="150" cy="296" rx="110" ry="9" fill="#000" opacity=".35"/>' +
    '<path d="M52 292 Q50 268 86 262 H214 Q250 268 248 292Z" fill="url(#telEsm)" stroke="#c9a24d" stroke-width="3"/>' +
    '<rect x="136" y="70" width="28" height="30" fill="url(#telAcero)"/>' +
    '<circle cx="150" cy="172" r="88" fill="url(#telEsm)" stroke="#c9a24d" stroke-width="4"/>' +
    '<circle cx="150" cy="172" r="75" fill="url(#telDial)" stroke="#8a6a2a" stroke-width="2"/>' +
    '<path d="M-' + 0 + ' 0" fill="none"/>' +
    '<path d="' + (function () {
      var a = polar(72, -120), b = polar(72, 120);
      return "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + " A72 72 0 1 1 " + b[0].toFixed(1) + " " + b[1].toFixed(1);
    })() + '" fill="none" stroke="#c9a24d" stroke-width="2" opacity=".6"/>' +
    marcas +
    '<text x="150" y="206" text-anchor="middle" font-size="10" letter-spacing="2" fill="#7a1019" font-family="Segoe UI,Arial,sans-serif" font-weight="700">KILOGRAMOS</text>' +
    '<g id="telAguja" transform="translate(150 172) rotate(-120)">' +
    '<path d="M-3.5 12 L0 -64 L3.5 12Z" fill="#b01f2a" stroke="#6e0d15" stroke-width="1"/>' +
    '<circle r="7" fill="#c9a24d" stroke="#6e5a1c" stroke-width="1.5"/></g>' +
    // plato y bife
    '<g class="tel-plato"><ellipse cx="150" cy="70" rx="86" ry="13" fill="#7f8790"/>' +
    '<ellipse cx="150" cy="66" rx="86" ry="13" fill="url(#telAcero)" stroke="#69727c" stroke-width="1.5"/>' +
    '<ellipse cx="150" cy="65" rx="66" ry="8" fill="#fff" opacity=".35"/>' +
    '<g transform="translate(150 47)"><g class="tel-bife"><g transform="scale(.5)">' +
    '<path d="M-118 4 C-124 -40 -74 -60 -8 -56 C52 -60 116 -46 120 -4 C124 34 70 48 8 46 C-52 50 -114 40 -118 4Z" fill="url(#telBife)" stroke="#f6e0c6" stroke-width="8" stroke-linejoin="round"/>' +
    '<g fill="none" stroke="#ff9f93" stroke-width="4" stroke-linecap="round" opacity=".55"><path d="M-30 -30 q30 8 60 -2"/><path d="M10 -6 q34 10 70 -4"/><path d="M-20 20 q24 -8 54 4"/></g>' +
    '<path d="M-74 -30 q-16 22 -2 50 q18 10 30 -8 q4 -30 -14 -46 q-8 -2 -14 4z" fill="#f8ecd8" stroke="#e3cfae" stroke-width="2"/>' +
    "</g></g></g></g>" +
    "</svg>";

  var cuchillo =
    '<svg class="tel-cuchillo" viewBox="0 0 100 270" aria-hidden="true">' +
    '<defs><linearGradient id="telAc2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa3ad"/><stop offset=".45" stop-color="#fbfcfd"/><stop offset="1" stop-color="#8a939d"/></linearGradient>' +
    '<linearGradient id="telMg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a2f14"/><stop offset=".5" stop-color="#8a5226"/><stop offset="1" stop-color="#4a250f"/></linearGradient></defs>' +
    '<rect x="36" y="0" width="28" height="86" rx="10" fill="url(#telMg)"/>' +
    '<g fill="#e0b25a"><circle cx="50" cy="16" r="3.4"/><circle cx="50" cy="40" r="3.4"/><circle cx="50" cy="64" r="3.4"/></g>' +
    '<rect x="39" y="86" width="22" height="12" fill="#8a939d"/>' +
    '<path d="M12 262 H88 V106 Q88 98 80 98 H20 Q12 98 12 106Z" fill="url(#telAc2)" stroke="#69727c" stroke-width="2"/>' +
    '<rect x="12" y="98" width="76" height="7" fill="#5f6770"/>' +
    '<circle cx="66" cy="124" r="7" fill="#4a5058"/>' +
    '<path d="M16 262 H84" stroke="#fff" stroke-width="3"/>' +
    "</svg>";

  var logo = '<img class="tel-logo" src="img/carniceria/logo.svg" alt="" />';

  var el = document.createElement("div");
  el.id = "pantallaCarga";
  el.className = "tel";
  el.setAttribute("role", "status");
  el.setAttribute("aria-live", "polite");
  el.innerHTML =
    '<div class="tel-panel tel-izq"></div><div class="tel-panel tel-der"></div>' +
    '<div class="tel-contenido">' +
    logo +
    '<h2 class="tel-titulo">Sistema de Gestión de <span>Carnicería</span></h2>' +
    svg +
    '<div class="tel-peso"><b id="telKg">0.00</b><small>kg</small><span id="telPct">0%</span></div>' +
    '<div class="tel-barra"><i id="telBarra"></i></div>' +
    '<p class="tel-mensaje" id="telMsg">Preparando la balanza…</p>' +
    "</div>" +
    '<div class="tel-tajo"></div>' +
    '<div class="tel-cuchillo-caja">' +
    cuchillo +
    "</div>";
  raiz.appendChild(el);

  var aguja = el.querySelector("#telAguja");
  var kg = el.querySelector("#telKg");
  var pct = el.querySelector("#telPct");
  var barra = el.querySelector("#telBarra");
  var msg = el.querySelector("#telMsg");

  var MENSAJES = [
    "Preparando la balanza…",
    "Afilando los cuchillos…",
    "Seleccionando los mejores cortes…",
    "Ordenando el inventario…",
    "¡Todo listo para atender!"
  ];

  /* ---- Progreso ---- */
  var inicio = null;
  var listo = document.readyState === "complete";
  var finDesde = null;
  var angulo = -120;
  var vel = 0;
  var ultimoT = null;
  var msgIdx = -1;
  var saliendo = false;
  var ultimoKg = "";

  if (!listo) window.addEventListener("load", function () { listo = true; });

  function cuadro(ahora) {
    if (inicio === null) inicio = ahora;
    var dt = ultimoT === null ? 16 : Math.min(40, ahora - ultimoT);
    ultimoT = ahora;
    var s = dt / 1000;
    var trans = ahora - inicio;

    var f = Math.min(trans / MIN, 1);
    var p = 0.9 * (1 - Math.pow(1 - f, 2));
    if (trans > MIN) p += Math.min(0.07, (trans - MIN) / 30000);
    if (listo && trans >= MIN) {
      if (finDesde === null) finDesde = ahora;
      p = 0.93 + 0.07 * Math.min((ahora - finDesde) / 380, 1);
    }

    // la aguja es un resorte: llega con rebote, como una balanza real
    var objetivo = -120 + 240 * p;
    vel += (objetivo - angulo) * 150 * s;
    vel *= Math.exp(-9 * s);
    angulo += vel * s;
    aguja.setAttribute("transform", "translate(150 172) rotate(" + angulo.toFixed(2) + ")");

    var peso = Math.max(0, Math.min(10, ((angulo + 120) / 240) * 10)).toFixed(2);
    if (peso !== ultimoKg) {
      kg.textContent = peso;
      ultimoKg = peso;
    }
    var porc = Math.round(p * 100);
    pct.textContent = porc + "%";
    barra.style.width = porc + "%";

    var idx = Math.min(MENSAJES.length - 1, Math.floor(p * MENSAJES.length));
    if (idx !== msgIdx) {
      msgIdx = idx;
      msg.textContent = MENSAJES[idx];
      msg.classList.remove("cambia");
      void msg.offsetWidth;
      msg.classList.add("cambia");
    }

    if (finDesde !== null && ahora - finDesde > 520 && Math.abs(objetivo - angulo) < 2.5 && !saliendo) {
      saliendo = true;
      salir();
      return;
    }
    requestAnimationFrame(cuadro);
  }

  /* ---- Salida: cae el cuchillo, corta la pantalla y se abren las dos mitades ---- */
  function terminar() {
    raiz.classList.remove("cargando");
    if (el.parentNode) el.parentNode.removeChild(el);
    window.dispatchEvent(new Event("carniceria:listo"));
  }

  function salir() {
    if (reducir) {
      el.classList.add("tel-fundido");
      raiz.classList.remove("cargando");
      setTimeout(terminar, 450);
      return;
    }
    el.classList.add("tel-sale"); // el contenido se aleja y cae el cuchillo
    setTimeout(function () {
      el.classList.add("tel-corta"); // destello del corte
    }, 520);
    setTimeout(function () {
      el.classList.add("tel-abre"); // las dos mitades se separan
      raiz.classList.remove("cargando"); // arrancan las animaciones del sitio
    }, 640);
    setTimeout(terminar, 1750);
  }

  requestAnimationFrame(cuadro);

  // Seguridad: si algo falla, nunca se bloquea el sitio
  setTimeout(function () {
    if (!saliendo) {
      saliendo = true;
      terminar();
    }
  }, 15000);
})();
