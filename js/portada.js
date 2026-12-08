/* Animación de la portada: distintas carnes llegan a la tabla y un cuchillo las corta.
   Respeta "reducir movimiento" y se pausa cuando la portada no se ve en pantalla. */
(function () {
  "use strict";

  var svg = document.getElementById("escenaCorte");
  if (!svg) return;

  var CARNES = [
    { id: "m-res", nombre: "Res" },
    { id: "m-pollo", nombre: "Pollo" },
    { id: "m-cerdo", nombre: "Cerdo" },
    { id: "m-embutido", nombre: "Embutidos" }
  ];

  var $ = function (id) {
    return document.getElementById(id);
  };
  var mitadIzq = $("mitadIzq");
  var mitadDer = $("mitadDer");
  var cuchillo = $("cuchillo");
  var estela = $("estela");
  var destello = $("destello");
  var particulas = $("particulas");
  var escena = $("escena");
  var sombraCarne = $("sombraCarne");
  var etiqueta = $("corteNombre");
  var puntos = document.querySelectorAll("#cortePuntos button");
  var usos = svg.querySelectorAll("use.carne");
  // franjas rosadas que muestran la cara del corte (solo se ven cuando las mitades se separan)
  var caraIzq = svg.querySelector('[clip-path="url(#bandaIzq)"]');
  var caraDer = svg.querySelector('[clip-path="url(#bandaDer)"]');

  var reducir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Medidas de la escena (coordenadas del SVG) ---- */
  var CUCH_X = 320;
  var CUCH_REPOSO = 215; // altura del filo mientras espera
  var CUCH_ANTICIPO = 182; // se levanta antes de golpear
  var CUCH_TABLA = 380; // el filo llega hasta la tabla
  var CICLO = 3600; // ms por cada carne

  /* ---- Utilidades ---- */
  var lerp = function (a, b, t) {
    return a + (b - a) * t;
  };
  var acot = function (t) {
    return Math.max(0, Math.min(1, t));
  };
  var outCubic = function (t) {
    return 1 - Math.pow(1 - t, 3);
  };
  var inCubic = function (t) {
    return t * t * t;
  };
  var inOutQuad = function (t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  };
  var outBack = function (t) {
    var c1 = 1.9,
      c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  /* ---- Estado ---- */
  var reloj = 0; // tiempo acumulado (ms) de la animación
  var ultimo = null;
  var visible = true;
  var indice = 0;
  var cicloActual = -1;
  var impactoHecho = false;
  var tiempoImpacto = -1;
  var gotas = [];

  function elegirCarne(i) {
    indice = i;
    var ref = "#" + CARNES[i].id;
    usos.forEach(function (u) {
      u.setAttribute("href", ref);
    });
    if (etiqueta) {
      etiqueta.textContent = CARNES[i].nombre;
      etiqueta.classList.remove("cambia");
      void etiqueta.offsetWidth; // reinicia la animación del texto
      etiqueta.classList.add("cambia");
    }
    puntos.forEach(function (p, k) {
      p.classList.toggle("activo", k === i);
    });
  }

  /* ---- Gotas / trocitos que saltan al cortar ---- */
  var COLORES = ["#c4252b", "#a81f27", "#e0474c", "#f6cfc0", "#8a141c"];
  function salpicar() {
    var ns = "http://www.w3.org/2000/svg";
    for (var i = 0; i < 16; i++) {
      var c = document.createElementNS(ns, "circle");
      var r = 2 + Math.random() * 3.6;
      c.setAttribute("r", r.toFixed(1));
      c.setAttribute("fill", COLORES[(Math.random() * COLORES.length) | 0]);
      particulas.appendChild(c);
      var ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
      var vel = 150 + Math.random() * 230;
      gotas.push({
        el: c,
        x: (Math.random() - 0.5) * 16,
        y: 40,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel,
        vida: 0,
        dura: 650 + Math.random() * 500
      });
    }
  }

  function moverGotas(dt) {
    var s = dt / 1000;
    for (var i = gotas.length - 1; i >= 0; i--) {
      var g = gotas[i];
      g.vida += dt;
      g.vy += 900 * s;
      g.x += g.vx * s;
      g.y += g.vy * s;
      var t = g.vida / g.dura;
      if (t >= 1 || g.y > 48) {
        particulas.removeChild(g.el);
        gotas.splice(i, 1);
        continue;
      }
      g.el.setAttribute("cx", g.x.toFixed(1));
      g.el.setAttribute("cy", g.y.toFixed(1));
      g.el.setAttribute("opacity", (1 - t * t).toFixed(2));
    }
  }

  /* ---- Dibujo de cada fotograma ---- */
  function poner(t, dt) {
    var ciclo = Math.floor(reloj / CICLO);
    if (ciclo !== cicloActual) {
      cicloActual = ciclo;
      impactoHecho = false;
      tiempoImpacto = -1;
      if (ciclo > 0 || indice !== 0) elegirCarne(ciclo === 0 ? indice : (indice + 1) % CARNES.length);
    }

    var x = 0; // desplazamiento de toda la carne
    var sep = 0; // separación de las mitades
    var salto = 0;
    var giro = 0;
    var opacidad = 1;
    var cy = CUCH_REPOSO;
    var cr = -4;
    var velocidad = 0;

    // Mientras el cuchillo espera, "respira" suavemente
    var flota = Math.sin(reloj / 260) * 4;

    if (t < 800) {
      // 1. la carne llega deslizándose
      var e = outCubic(acot(t / 800));
      x = lerp(-470, 0, e);
      cy = CUCH_REPOSO + flota;
      cr = -4 + Math.sin(reloj / 330) * 2;
    } else if (t < 1150) {
      // 2. el cuchillo se levanta y se inclina hacia atrás
      var a = outCubic(acot((t - 800) / 350));
      cy = lerp(CUCH_REPOSO, CUCH_ANTICIPO, a);
      cr = lerp(-4, -15, a);
    } else if (t < 1235) {
      // 3. golpe rápido hacia abajo
      var g = inCubic(acot((t - 1150) / 85));
      cy = lerp(CUCH_ANTICIPO, CUCH_TABLA, g);
      cr = lerp(-15, 0, g);
      velocidad = g;
    } else {
      cy = CUCH_TABLA;
      cr = 0;
    }

    // Impacto: salpicadura, destello y temblor
    if (t >= 1235 && !impactoHecho) {
      impactoHecho = true;
      tiempoImpacto = t;
      salpicar();
    }

    if (t >= 1235) {
      var tt = t - 1235;
      // 4. las mitades se separan con un saltito
      var p = acot(tt / 520);
      sep = lerp(0, 46, outBack(p));
      salto = -16 * Math.sin(Math.PI * p);
      giro = lerp(0, 7, outCubic(p));
      // 5. siguen abriéndose despacio
      if (t > 1755) sep += lerp(0, 14, inOutQuad(acot((t - 1755) / 800)));
      // el cuchillo sale de la carne
      if (t > 1380) {
        var s = inOutQuad(acot((t - 1380) / 650));
        cy = lerp(CUCH_TABLA, CUCH_REPOSO, s);
        cr = lerp(0, -4, s);
      }
      // 6. las mitades salen de la tabla
      if (t > 2650) {
        var o = inCubic(acot((t - 2650) / 750));
        x = 0;
        sep = lerp(60, 560, o);
        giro = lerp(7, 16, o);
        opacidad = 1 - acot((o - 0.55) / 0.45);
        salto = 0;
      }
    }

    // Aplicar transformaciones
    mitadIzq.setAttribute(
      "transform",
      "translate(" + (x - sep).toFixed(1) + " " + salto.toFixed(1) + ") rotate(" + (-giro).toFixed(2) + " -60 46)"
    );
    mitadDer.setAttribute(
      "transform",
      "translate(" + (x + sep).toFixed(1) + " " + salto.toFixed(1) + ") rotate(" + giro.toFixed(2) + " 60 46)"
    );
    var cara = acot(sep / 4).toFixed(2);
    caraIzq.setAttribute("opacity", cara);
    caraDer.setAttribute("opacity", cara);
    mitadIzq.setAttribute("opacity", opacidad.toFixed(2));
    mitadDer.setAttribute("opacity", opacidad.toFixed(2));

    sombraCarne.setAttribute("cx", 320 + x);
    sombraCarne.setAttribute("rx", (118 + sep * 0.9).toFixed(1));
    sombraCarne.setAttribute("opacity", (0.3 * opacidad).toFixed(2));

    cuchillo.setAttribute("transform", "translate(" + CUCH_X + " " + cy.toFixed(1) + ") rotate(" + cr.toFixed(2) + ")");
    estela.setAttribute("opacity", (velocidad * 0.7).toFixed(2));

    // Destello del corte (dura ~200 ms)
    if (tiempoImpacto >= 0 && t - tiempoImpacto < 220) {
      destello.setAttribute("opacity", (1 - (t - tiempoImpacto) / 220).toFixed(2));
    } else {
      destello.setAttribute("opacity", "0");
    }

    // Temblor de la escena al golpear
    var temblor = 0;
    if (tiempoImpacto >= 0 && t - tiempoImpacto < 260) {
      var k = (t - tiempoImpacto) / 260;
      temblor = Math.sin(k * 38) * 5 * (1 - k);
    }
    escena.setAttribute("transform", "translate(0 " + temblor.toFixed(2) + ")");

    moverGotas(dt);
  }

  /* ---- Bucle principal ---- */
  function cuadro(ahora) {
    if (ultimo === null) ultimo = ahora;
    var dt = Math.min(50, ahora - ultimo);
    ultimo = ahora;
    if (document.documentElement.classList.contains("cargando")) {
      reloj = 0; // la animación empieza cuando termina la pantalla de carga
    } else if (visible) {
      reloj += dt;
      poner(reloj % CICLO, dt);
    }
    requestAnimationFrame(cuadro);
  }

  // Pausa cuando la portada no se ve (ahorra batería)
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      function (en) {
        visible = en[0].isIntersecting;
      },
      { threshold: 0.05 }
    ).observe(svg);
  }

  // Los puntos permiten elegir qué carne cortar
  puntos.forEach(function (p) {
    p.addEventListener("click", function () {
      var i = parseInt(p.getAttribute("data-i"), 10);
      // salta al inicio del siguiente ciclo con la carne elegida
      reloj = (Math.floor(reloj / CICLO) + 1) * CICLO;
      indice = (i + CARNES.length - 1) % CARNES.length; // el ciclo suma 1
      cicloActual = -1;
      ultimo = null;
      gotas.forEach(function (g) {
        if (g.el.parentNode) g.el.parentNode.removeChild(g.el);
      });
      gotas = [];
      if (reducir) {
        elegirCarne(i);
        poner(2000, 0);
      }
    });
  });

  elegirCarne(0);
  if (reducir) {
    // Sin movimiento: se muestra la carne ya cortada
    poner(2000, 0);
  } else {
    requestAnimationFrame(cuadro);
  }
})();
