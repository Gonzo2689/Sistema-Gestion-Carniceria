/* Código compartido por todas las páginas:
   1. Fecha en la cabecera
   2. Menú principal desplegable (con submenús de varios niveles)
   3. Barra de progreso, botón "subir" y animaciones de aparición al hacer scroll */
(function () {
  "use strict";

  /* 1. FECHA
     ---------------------------------------------------------------------- */
  var elemento = document.getElementById("fecha");
  if (elemento) {
    var opciones = { year: "numeric", month: "long", day: "numeric" };
    if (elemento.hasAttribute("data-largo")) opciones.weekday = "long";
    elemento.textContent = new Date().toLocaleDateString("es-BO", opciones);
  }

  /* 2. MENÚ DESPLEGABLE
     Para agregar o quitar opciones solo se edita este arreglo.
     - { t: texto, href: enlace, sub: [ ...más opciones ] }  → si tiene "sub" se despliega
     - "---"  → línea separadora
     - sec: "productos" → abre esa sección del sistema de gestión en index.html
     ---------------------------------------------------------------------- */
  var MENU = [
    {
      t: "INICIO",
      href: "index.html",
      sub: [
        { t: "Portada", href: "index.html" },
        { t: "Nuestras categorías", href: "index.html#categorias" },
        "---",
        {
          t: "Sistema de gestión",
          href: "index.html#sistema",
          sub: [
            { t: "Panel principal", sec: "dashboard" },
            { t: "Productos", sec: "productos" },
            { t: "Inventario", sec: "inventario" },
            { t: "Ventas", sec: "ventas" },
            { t: "Clientes", sec: "clientes" },
            { t: "Proveedores", sec: "proveedores" },
            { t: "Reportes", sec: "reportes" },
            { t: "Usuarios", sec: "usuarios" },
            { t: "Mi perfil", sec: "cuenta" }
          ]
        }
      ]
    },
    {
      t: "GENERALIDADES Y MARCO TEÓRICO",
      href: "marcoTeorico.html",
      sub: [
        { t: "1. Introducción", href: "marcoTeorico.html#introduccion" },
        {
          t: "2. Antecedentes",
          href: "marcoTeorico.html#antecedentes",
          sub: [{ t: "Antecedente tecnológico", href: "marcoTeorico.html#ant-tecnologico" }]
        },
        { t: "3. Planteamiento del problema", href: "marcoTeorico.html#problema" },
        {
          t: "4. Árbol de problemas",
          href: "marcoTeorico.html#arbol",
          sub: [{ t: "Interpretación del árbol", href: "marcoTeorico.html#interpretacion-arbol" }]
        },
        { t: "5. Formulación del problema", href: "marcoTeorico.html#formulacion" },
        "---",
        {
          t: "6. Propósito del estudio",
          href: "marcoTeorico.html#proposito",
          sub: [
            { t: "Objetivo general", href: "marcoTeorico.html#obj-general" },
            { t: "Objetivos específicos", href: "marcoTeorico.html#obj-especificos" }
          ]
        },
        {
          t: "7. Método e instrumentos",
          href: "marcoTeorico.html#metodo",
          sub: [
            { t: "7.1 Método de investigación", href: "marcoTeorico.html#m-metodo" },
            { t: "7.2 Medios e instrumentos", href: "marcoTeorico.html#m-medios" },
            { t: "7.3 Justificación", href: "marcoTeorico.html#m-justificacion" },
            { t: "7.4 Alcances y limitaciones", href: "marcoTeorico.html#m-alcances" },
            { t: "7.5 Metodología RUP", href: "marcoTeorico.html#m-rup" }
          ]
        },
        {
          t: "8. Planificación de actividades",
          href: "marcoTeorico.html#planificacion",
          sub: [
            { t: "Actividades por fase", href: "marcoTeorico.html#actividades-fase" },
            { t: "Prácticas de trabajo", href: "marcoTeorico.html#practicas-trabajo" }
          ]
        }
      ]
    },
    {
      t: "ANÁLISIS Y DISEÑO ESTRUCTURADO",
      href: "analisisEstructurado.html",
      sub: [
        { t: "1. Introducción", href: "analisisEstructurado.html#intro" },
        {
          t: "2. Descripción del sistema",
          href: "analisisEstructurado.html#descripcion",
          sub: [
            { t: "Entradas", href: "analisisEstructurado.html#entradas" },
            { t: "Procesos", href: "analisisEstructurado.html#procesos-sistema" },
            { t: "Salidas", href: "analisisEstructurado.html#salidas" }
          ]
        },
        "---",
        { t: "3. Diagrama de contexto", href: "analisisEstructurado.html#contexto" },
        { t: "4. DFD nivel 0", href: "analisisEstructurado.html#dfd0" },
        { t: "5. DFD nivel 1", href: "analisisEstructurado.html#dfd1" },
        "---",
        { t: "6. Diccionario de datos", href: "analisisEstructurado.html#diccionario" },
        { t: "7. Diagrama entidad-relación", href: "analisisEstructurado.html#er" },
        {
          t: "8. Especificación de procesos",
          href: "analisisEstructurado.html#procesos",
          sub: [
            { t: "Registrar producto", href: "analisisEstructurado.html#p-producto" },
            { t: "Registrar venta", href: "analisisEstructurado.html#p-venta" },
            { t: "Actualizar inventario", href: "analisisEstructurado.html#p-inventario" }
          ]
        }
      ]
    },
    {
      t: "ANÁLISIS Y DISEÑO ORIENTADO A OBJETOS",
      href: "analisisOO.html",
      sub: [
        { t: "1. Introducción", href: "analisisOO.html#intro" },
        { t: "2. Identificación de actores", href: "analisisOO.html#actores" },
        "---",
        {
          t: "Diagramas de comportamiento",
          href: "analisisOO.html#casos",
          sub: [
            { t: "3. Casos de uso", href: "analisisOO.html#casos" },
            { t: "3.1 Casos de uso de negocio", href: "analisisOO.html#casos-negocio" },
            { t: "6. Actividades", href: "analisisOO.html#actividades" },
            { t: "7. Secuencia", href: "analisisOO.html#secuencia" },
            { t: "8. Estados", href: "analisisOO.html#estados" }
          ]
        },
        {
          t: "Diagramas de estructura",
          href: "analisisOO.html#clases",
          sub: [
            { t: "4. Clases", href: "analisisOO.html#clases" },
            { t: "5. Objetos", href: "analisisOO.html#objetos" },
            { t: "9. Componentes", href: "analisisOO.html#componentes" },
            { t: "10. Despliegue", href: "analisisOO.html#despliegue" }
          ]
        }
      ]
    },
    {
      t: "VIDEOS",
      href: "videos.html",
      sub: [
        { t: "1. Nuestro sitio web", href: "videos.html#video-1" },
        { t: "2. Tutorial de diagrama de clases", href: "videos.html#video-2" },
        { t: "3. Tutorial de entidad-relación", href: "videos.html#video-3" },
        { t: "4. Tutorial de casos de uso", href: "videos.html#video-4" },
        { t: "5. Tutorial de casos de uso en Enterprise Architect", href: "videos.html#video-5" },
        { t: "6. Tutorial DFD de nivel 0 y nivel 1", href: "videos.html#video-6" },
        { t: "7. Tutorial de diagrama de contexto", href: "videos.html#video-7" }
      ]
    },
    {
      t: "CONTACTOS",
      href: "contactos.html",
      sub: [
        {
          t: "Integrantes del grupo",
          href: "contactos.html#integrantes",
          sub: [
            { t: "Tarqui Chiri Kleyder", href: "contactos.html#int-1" },
            { t: "Quispe Chipana Cesar", href: "contactos.html#int-2" },
            { t: "Mena Zenteno Brandon", href: "contactos.html#int-3" },
            { t: "Caguaya Apaza Yonathan", href: "contactos.html#int-4" }
          ]
        },
        { t: "Información académica", href: "contactos.html#academica" }
      ]
    }
  ];

  /* Solo se muestran las secciones del sistema que el rol actual puede abrir */
  function filtrarMenu(items) {
    var salida = [];
    items.forEach(function (it) {
      if (it === "---") return salida.push(it);
      if (it.sec && !(window.Auth && window.Auth.seccionPermitida(it.sec))) return;
      if (it.sub) {
        var copia = { t: it.t, href: it.href, sub: filtrarMenu(it.sub) };
        if (!copia.sub.length) delete copia.sub;
        return salida.push(copia);
      }
      salida.push(it);
    });
    return salida;
  }
  MENU = filtrarMenu(MENU);

  var nav = document.getElementById("menuPrincipal");
  var pagina = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var esMovil = function () {
    return window.matchMedia("(max-width: 900px)").matches;
  };

  function enlaceDe(item) {
    if (item.sec) return "index.html?seccion=" + item.sec + "#sistema";
    return item.href;
  }

  function crearLista(items, nivel, derecha) {
    var ul = document.createElement("ul");
    ul.className = "submenu nivel-" + nivel + (derecha ? " a-la-izquierda" : "");
    ul.setAttribute("role", "menu");
    items.forEach(function (item) {
      if (item === "---") {
        var sep = document.createElement("li");
        sep.className = "separador";
        sep.setAttribute("role", "separator");
        ul.appendChild(sep);
        return;
      }
      ul.appendChild(crearItem(item, nivel, derecha));
    });
    return ul;
  }

  function crearItem(item, nivel, derecha) {
    var li = document.createElement("li");
    li.setAttribute("role", "none");
    var a = document.createElement("a");
    a.href = enlaceDe(item);
    a.textContent = item.t;
    a.setAttribute("role", "menuitem");
    if (item.sec) a.setAttribute("data-seccion", item.sec);
    li.appendChild(a);

    if (item.sub) {
      li.classList.add("tiene-sub");
      a.setAttribute("aria-haspopup", "true");
      a.setAttribute("aria-expanded", "false");
      var caret = document.createElement("button");
      caret.type = "button";
      caret.className = "caret";
      caret.setAttribute("aria-label", "Abrir submenú de " + item.t);
      li.appendChild(caret);
      li.appendChild(crearLista(item.sub, nivel + 1, derecha));
    }
    return li;
  }

  function cerrarTodo(excepto) {
    nav.querySelectorAll(".tiene-sub.abierto").forEach(function (li) {
      if (excepto && li.contains(excepto)) return;
      li.classList.remove("abierto");
      var a = li.querySelector(":scope > a");
      if (a) a.setAttribute("aria-expanded", "false");
    });
  }

  function alternar(li, abrir) {
    var yaAbierto = li.classList.contains("abierto");
    abrir = typeof abrir === "boolean" ? abrir : !yaAbierto;
    if (abrir) {
      // cierra las ramas hermanas
      Array.prototype.forEach.call(li.parentNode.children, function (h) {
        if (h !== li) h.classList.remove("abierto");
      });
    }
    li.classList.toggle("abierto", abrir);
    var a = li.querySelector(":scope > a");
    if (a) a.setAttribute("aria-expanded", abrir ? "true" : "false");
  }

  if (nav) {
    var fallback = nav.innerHTML; // enlaces originales por si algo falla
    try {
      nav.innerHTML = "";

      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "nav-toggle";
      toggle.setAttribute("aria-expanded", "false");
      toggle.innerHTML = '<span class="barras"></span><span class="texto">Menú</span>';
      nav.appendChild(toggle);

      var raiz = document.createElement("ul");
      raiz.className = "menu-raiz";
      raiz.setAttribute("role", "menubar");
      MENU.forEach(function (item, i) {
        var li = crearItem(item, 1, i >= 3);
        li.classList.add("raiz");
        var a = li.querySelector(":scope > a");
        var destino = item.href.split("#")[0].toLowerCase();
        if (destino === pagina || (pagina === "" && destino === "index.html")) a.classList.add("active");
        raiz.appendChild(li);
      });
      nav.appendChild(raiz);

      toggle.addEventListener("click", function () {
        var abierto = nav.classList.toggle("menu-abierto");
        toggle.setAttribute("aria-expanded", abierto ? "true" : "false");
        if (!abierto) cerrarTodo();
      });

      // Escritorio: se abre al pasar el mouse
      nav.querySelectorAll(".tiene-sub").forEach(function (li) {
        var temporizador;
        li.addEventListener("mouseenter", function () {
          if (esMovil()) return;
          clearTimeout(temporizador);
          alternar(li, true);
        });
        li.addEventListener("mouseleave", function () {
          if (esMovil()) return;
          temporizador = setTimeout(function () {
            li.classList.remove("abierto");
            var a = li.querySelector(":scope > a");
            if (a) a.setAttribute("aria-expanded", "false");
          }, 160);
        });
        // Táctil / teclado: la flecha abre y cierra
        li.querySelector(":scope > .caret").addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          alternar(li);
        });
      });

      // En móvil, tocar un título con submenú lo despliega primero
      nav.addEventListener("click", function (e) {
        var a = e.target.closest("a");
        if (!a) return;
        var li = a.parentNode;

        // Enlaces a secciones del sistema de gestión (index.html)
        var sec = a.getAttribute("data-seccion");
        if (sec && typeof window.mostrarSeccion === "function" && pagina !== "" && pagina === "index.html") {
          e.preventDefault();
          window.mostrarSeccion(sec);
          var destino = document.getElementById("sistema");
          if (destino) destino.scrollIntoView({ behavior: "smooth", block: "start" });
          nav.classList.remove("menu-abierto");
          cerrarTodo();
          return;
        }

        if (esMovil() && li.classList.contains("tiene-sub") && !li.classList.contains("abierto")) {
          e.preventDefault();
          alternar(li, true);
          return;
        }
        nav.classList.remove("menu-abierto");
        cerrarTodo();
      });

      document.addEventListener("click", function (e) {
        if (!nav.contains(e.target)) {
          cerrarTodo();
          nav.classList.remove("menu-abierto");
        }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          cerrarTodo();
          nav.classList.remove("menu-abierto");
        }
      });

      // index.html?seccion=ventas#sistema  → abre esa sección al llegar desde otra página
      var params = new URLSearchParams(location.search);
      var pedida = params.get("seccion");
      if (pedida) {
        window.addEventListener("load", function () {
          if (typeof window.mostrarSeccion === "function") window.mostrarSeccion(pedida);
          var d = document.getElementById("sistema");
          if (d) d.scrollIntoView({ block: "start" });
        });
      }
    } catch (err) {
      nav.innerHTML = fallback;
      if (window.console) console.error("Menú desplegable no disponible:", err);
    }
  }

  /* 3. EXTRAS DINÁMICOS
     ---------------------------------------------------------------------- */
  var reducir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Barra de progreso de lectura
  var barra = document.createElement("div");
  barra.className = "barra-progreso";
  document.body.appendChild(barra);

  // Botón para volver arriba
  var subir = document.createElement("button");
  subir.type = "button";
  subir.className = "btn-subir";
  subir.setAttribute("aria-label", "Volver arriba");
  subir.innerHTML = "&#8593;";
  subir.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reducir ? "auto" : "smooth" });
  });
  document.body.appendChild(subir);

  function alDesplazar() {
    var alto = document.documentElement.scrollHeight - window.innerHeight;
    var pct = alto > 0 ? (window.scrollY / alto) * 100 : 0;
    barra.style.width = pct + "%";
    subir.classList.toggle("visible", window.scrollY > 500);
  }
  window.addEventListener("scroll", alDesplazar, { passive: true });
  alDesplazar();

  // Aparición suave de bloques al hacer scroll
  var objetivos = document.querySelectorAll(
    ".article-section, .card, .categoria, .panel, .metric, .member, .video-slot, .titulo-seccion, .image-frame, .data"
  );
  if ("IntersectionObserver" in window && !reducir) {
    var obs = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("visto");
            obs.unobserve(en.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    objetivos.forEach(function (el, i) {
      el.classList.add("aparece");
      el.style.setProperty("--retraso", (i % 4) * 70 + "ms");
      obs.observe(el);
    });
  }
})();
