/* Lógica del Sistema de Gestión de Carnicería (datos guardados en localStorage) */
const CLAVE = "carniceria_sistema_v1";
let datos = JSON.parse(localStorage.getItem(CLAVE) || "null") || {
  productos: [],
  clientes: [],
  proveedores: [],
  ventas: [],
};
let carrito = [];
const $ = (id) => document.getElementById(id);
const bs = (n) => "Bs " + Number(n || 0).toFixed(2);
const escapar = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

/* ---- Acceso y permisos (ver js/auth.js) ---- */
const LOGIN_URL = "login.html?next=index.html%23sistema";
function permitido(accion) {
  if (!Auth.actual()) {
    alert("Tu sesión expiró. Inicia sesión nuevamente.");
    location.href = LOGIN_URL;
    return false;
  }
  if (accion && !Auth.puede(accion)) {
    alert("Tu perfil no tiene permiso para realizar esta acción.");
    return false;
  }
  return true;
}
function cerrarSesion() {
  Auth.cerrar();
  location.href = "login.html?salio=1";
}
/* El administrador ve todas las ventas; el usuario solo las que registró él */
function ventasVisibles() {
  const s = Auth.actual();
  if (!s) return [];
  return Auth.puede("ventas.todas") ? datos.ventas : datos.ventas.filter((v) => v.vendedorId === s.id);
}
function vistaAcceso() {
  const s = Auth.actual();
  $("sistemaBloqueado").hidden = !!s;
  $("layoutSistema").hidden = !s;
  const b = $("btnIngresar");
  if (s && b) {
    b.setAttribute("href", "#sistema");
    b.textContent = "Ir al sistema";
  }
  if (!s) {
    const pedida = new URLSearchParams(location.search).get("seccion");
    const siguiente = "index.html" + (pedida ? "?seccion=" + encodeURIComponent(pedida) : "") + "#sistema";
    $("bloqueadoLogin").setAttribute("href", "login.html?next=" + encodeURIComponent(siguiente));
  }
}
function aplicarPermisos() {
  const s = Auth.actual();
  if (!s) return;
  document.querySelectorAll("[data-permiso]").forEach((el) => {
    el.hidden = !Auth.puede(el.dataset.permiso);
  });
  document.querySelectorAll("[data-sin-permiso]").forEach((el) => {
    el.hidden = Auth.puede(el.dataset.sinPermiso);
  });
  document.querySelectorAll(".side-btn").forEach((b) => {
    b.hidden = !Auth.seccionPermitida(b.dataset.section);
  });
  document.querySelectorAll(".grid-two").forEach((g) => {
    const visibles = [...g.children].filter((c) => !c.hidden);
    g.classList.toggle("una-columna", visibles.length === 1);
  });
  const esAdmin = s.rol === "admin";
  $("tituloSidebar").textContent = esAdmin ? "Administración" : "Panel de trabajo";
  $("bienvenida").textContent = `Bienvenido, ${s.nombre} · ${Auth.rolNombre(s.rol)}`;
  $("subtituloProductos").textContent = Auth.puede("producto.guardar")
    ? "Registra y administra los productos que ofrece la carnicería."
    : "Consulta los productos, precios y existencias de la carnicería.";
  $("subtituloClientes").textContent = Auth.puede("cliente.listar")
    ? "Registra y administra los datos de los clientes de la carnicería."
    : "Registra los datos de un nuevo cliente de la carnicería.";
  $("etiquetaVentas").textContent = esAdmin ? "Ventas realizadas" : "Mis ventas";
  $("cuentaNombre").textContent = s.nombre;
  $("cuentaUsuario").textContent = s.usuario;
  $("cuentaRol").textContent = Auth.rolNombre(s.rol);
}

function guardar() {
  localStorage.setItem(CLAVE, JSON.stringify(datos));
  actualizarTodo();
}
function mostrarSeccion(id) {
  if (!Auth.seccionPermitida(id)) id = "dashboard";
  document.querySelectorAll(".section").forEach((s) => s.classList.toggle("active", s.id === id));
  document
    .querySelectorAll(".side-btn")
    .forEach((b) => b.classList.toggle("active", b.dataset.section === id));
}
document
  .querySelectorAll(".side-btn")
  .forEach((b) => b.addEventListener("click", () => mostrarSeccion(b.dataset.section)));

function limpiarProducto() {
  $("formProducto").reset();
  $("productoId").value = "";
  $("guardarProducto").textContent = "Guardar producto";
}
$("formProducto").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!permitido("producto.guardar")) return;
  const id = $("productoId").value;
  const p = {
    id: id || String(Date.now()),
    nombre: $("nombreProducto").value.trim(),
    categoria: $("categoriaProducto").value,
    precio: Number($("precioProducto").value),
    stock: Number($("stockProducto").value),
    unidad: $("unidadProducto").value,
  };
  if (!p.nombre || p.precio <= 0 || p.stock < 0) return alert("Verifica los datos del producto.");
  if (id) {
    const anterior = datos.productos.find((x) => x.id === id);
    if (anterior) {
      p.stock = Number($("stockProducto").value);
      Object.assign(anterior, p);
    }
  } else datos.productos.push(p);
  limpiarProducto();
  guardar();
});
function editarProducto(id) {
  if (!permitido("producto.guardar")) return;
  const p = datos.productos.find((x) => x.id === id);
  if (!p) return;
  $("productoId").value = p.id;
  $("nombreProducto").value = p.nombre;
  $("categoriaProducto").value = p.categoria;
  $("precioProducto").value = p.precio;
  $("stockProducto").value = p.stock;
  $("unidadProducto").value = p.unidad;
  $("guardarProducto").textContent = "Actualizar producto";
  mostrarSeccion("productos");
}
function eliminarProducto(id) {
  if (!permitido("producto.eliminar")) return;
  if (!confirm("¿Eliminar este producto?")) return;
  datos.productos = datos.productos.filter((p) => p.id !== id);
  guardar();
}
function renderProductos() {
  const q = $("buscarProducto").value.toLowerCase();
  const lista = datos.productos.filter(
    (p) => p.nombre.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q),
  );
  $("tablaProductos").innerHTML = lista.length
    ? lista
        .map(
          (p) =>
            `<tr><td>${escapar(p.nombre)}</td><td>${escapar(p.categoria)}</td><td>${bs(p.precio)}</td><td>${p.stock} ${escapar(p.unidad)}</td><td>${Auth.puede("producto.guardar") ? `<button class="btn small" onclick="editarProducto('${p.id}')">Editar</button> <button class="btn danger small" onclick="eliminarProducto('${p.id}')">Eliminar</button>` : '<span class="muted">Solo lectura</span>'}</td></tr>`,
        )
        .join("")
    : '<tr><td colspan="5" class="empty">No hay productos registrados.</td></tr>';
}

function renderInventario() {
  const q = $("buscarInventario").value.toLowerCase();
  const lista = datos.productos.filter((p) => p.nombre.toLowerCase().includes(q));
  $("tablaInventario").innerHTML = lista.length
    ? lista
        .map(
          (p) =>
            `<tr><td>${escapar(p.nombre)}</td><td>${escapar(p.categoria)}</td><td><span class="pill ${p.stock <= 5 ? "warn" : ""}">${p.stock}</span></td><td>${escapar(p.unidad)}</td>${Auth.puede("inventario.editar") ? `<td><input type="number" min="0" step="0.01" id="stock-${p.id}" value="${p.stock}" style="width:100px"> <button class="btn small" onclick="actualizarStock('${p.id}')">Guardar</button></td>` : ""}</tr>`,
        )
        .join("")
    : `<tr><td colspan="${Auth.puede("inventario.editar") ? 5 : 4}" class="empty">No hay productos registrados.</td></tr>`;
}
function actualizarStock(id) {
  if (!permitido("inventario.editar")) return;
  const p = datos.productos.find((x) => x.id === id);
  const n = Number($("stock-" + id).value);
  if (!p || !Number.isFinite(n) || n < 0) return alert("Ingresa una cantidad válida.");
  p.stock = n;
  guardar();
}

function limpiarCliente() {
  $("formCliente").reset();
  $("clienteId").value = "";
}
$("formCliente").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!permitido("cliente.guardar")) return;
  const id = $("clienteId").value;
  if (id && !permitido("cliente.listar")) return;
  const c = {
    id: id || String(Date.now()),
    nombre: $("nombreCliente").value.trim(),
    telefono: $("telefonoCliente").value.trim(),
    correo: $("correoCliente").value.trim(),
  };
  if (id) {
    const i = datos.clientes.findIndex((x) => x.id === id);
    if (i >= 0) datos.clientes[i] = c;
  } else datos.clientes.push(c);
  limpiarCliente();
  guardar();
  alert(id ? "Cliente actualizado correctamente." : "Cliente registrado correctamente.");
});
function editarCliente(id) {
  if (!permitido("cliente.listar")) return;
  const c = datos.clientes.find((x) => x.id === id);
  if (!c) return;
  $("clienteId").value = c.id;
  $("nombreCliente").value = c.nombre;
  $("telefonoCliente").value = c.telefono;
  $("correoCliente").value = c.correo;
  mostrarSeccion("clientes");
}
function eliminarCliente(id) {
  if (!permitido("cliente.eliminar")) return;
  if (!confirm("¿Eliminar este cliente?")) return;
  datos.clientes = datos.clientes.filter((c) => c.id !== id);
  guardar();
}
function renderClientes() {
  if (!Auth.puede("cliente.listar")) {
    $("tablaClientes").innerHTML = "";
    return;
  }
  const q = $("buscarCliente").value.toLowerCase();
  const lista = datos.clientes.filter((c) => c.nombre.toLowerCase().includes(q) || c.telefono.includes(q));
  $("tablaClientes").innerHTML = lista.length
    ? lista
        .map(
          (c) =>
            `<tr><td>${escapar(c.nombre)}</td><td>${escapar(c.telefono)}</td><td>${escapar(c.correo)}</td><td><button class="btn small" onclick="editarCliente('${c.id}')">Editar</button>${Auth.puede("cliente.eliminar") ? ` <button class="btn danger small" onclick="eliminarCliente('${c.id}')">Eliminar</button>` : ""}</td></tr>`,
        )
        .join("")
    : '<tr><td colspan="4" class="empty">No hay clientes registrados.</td></tr>';
}

function limpiarProveedor() {
  $("formProveedor").reset();
  $("proveedorId").value = "";
}
$("formProveedor").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!permitido("proveedor.gestionar")) return;
  const id = $("proveedorId").value;
  const p = {
    id: id || String(Date.now()),
    nombre: $("nombreProveedor").value.trim(),
    contacto: $("contactoProveedor").value.trim(),
    telefono: $("telefonoProveedor").value.trim(),
    producto: $("productoProveedor").value.trim(),
  };
  if (id) {
    const i = datos.proveedores.findIndex((x) => x.id === id);
    if (i >= 0) datos.proveedores[i] = p;
  } else datos.proveedores.push(p);
  limpiarProveedor();
  guardar();
});
function editarProveedor(id) {
  if (!permitido("proveedor.gestionar")) return;
  const p = datos.proveedores.find((x) => x.id === id);
  if (!p) return;
  $("proveedorId").value = p.id;
  $("nombreProveedor").value = p.nombre;
  $("contactoProveedor").value = p.contacto;
  $("telefonoProveedor").value = p.telefono;
  $("productoProveedor").value = p.producto;
  mostrarSeccion("proveedores");
}
function eliminarProveedor(id) {
  if (!permitido("proveedor.gestionar")) return;
  if (!confirm("¿Eliminar este proveedor?")) return;
  datos.proveedores = datos.proveedores.filter((p) => p.id !== id);
  guardar();
}
function renderProveedores() {
  const q = $("buscarProveedor").value.toLowerCase();
  const lista = datos.proveedores.filter(
    (p) => p.nombre.toLowerCase().includes(q) || p.producto.toLowerCase().includes(q),
  );
  $("tablaProveedores").innerHTML = lista.length
    ? lista
        .map(
          (p) =>
            `<tr><td>${escapar(p.nombre)}</td><td>${escapar(p.contacto)}</td><td>${escapar(p.telefono)}</td><td>${escapar(p.producto)}</td><td><button class="btn small" onclick="editarProveedor('${p.id}')">Editar</button> <button class="btn danger small" onclick="eliminarProveedor('${p.id}')">Eliminar</button></td></tr>`,
        )
        .join("")
    : '<tr><td colspan="5" class="empty">No hay proveedores registrados.</td></tr>';
}

function actualizarOpcionesVenta() {
  const actual = $("productoVenta").value;
  $("productoVenta").innerHTML =
    '<option value="">Seleccionar producto</option>' +
    datos.productos
      .filter((p) => p.stock > 0)
      .map(
        (p) =>
          `<option value="${p.id}">${escapar(p.nombre)} — ${bs(p.precio)} / ${escapar(p.unidad)} (stock: ${p.stock})</option>`,
      )
      .join("");
  if (datos.productos.some((p) => p.id === actual && p.stock > 0)) $("productoVenta").value = actual;
  $("clienteVenta").innerHTML =
    '<option value="">Cliente ocasional</option>' +
    datos.clientes.map((c) => `<option value="${c.id}">${escapar(c.nombre)}</option>`).join("");
}
$("agregarVenta").addEventListener("click", () => {
  if (!permitido("venta.registrar")) return;
  const id = $("productoVenta").value;
  const cantidad = Number($("cantidadVenta").value);
  const p = datos.productos.find((x) => x.id === id);
  if (!p) return alert("Selecciona un producto.");
  if (!Number.isFinite(cantidad) || cantidad <= 0) return alert("Ingresa una cantidad válida.");
  const enCarrito = carrito.filter((x) => x.productoId === id).reduce((a, x) => a + x.cantidad, 0);
  if (enCarrito + cantidad > p.stock) return alert("No hay suficiente stock disponible.");
  carrito.push({ productoId: id, cantidad });
  renderCarrito();
});
function renderCarrito() {
  const filas = carrito
    .map((x, i) => {
      const p = datos.productos.find((y) => y.id === x.productoId);
      return p
        ? `<tr><td>${escapar(p.nombre)}</td><td>${x.cantidad} ${escapar(p.unidad)}</td><td>${bs(p.precio * x.cantidad)}</td><td><button class="btn danger small" onclick="quitarCarrito(${i})">Quitar</button></td></tr>`
        : "";
    })
    .join("");
  $("detalleVenta").innerHTML =
    filas || '<tr><td colspan="4" class="empty">No hay productos agregados.</td></tr>';
  $("totalPagar").textContent = carrito
    .reduce((t, x) => {
      const p = datos.productos.find((y) => y.id === x.productoId);
      return t + (p ? p.precio * x.cantidad : 0);
    }, 0)
    .toFixed(2);
}
function quitarCarrito(i) {
  carrito.splice(i, 1);
  renderCarrito();
}
function vaciarCarrito() {
  carrito = [];
  renderCarrito();
}
$("confirmarVenta").addEventListener("click", () => {
  if (!permitido("venta.registrar")) return;
  if (!carrito.length) return alert("Agrega al menos un producto.");
  for (const x of carrito) {
    const p = datos.productos.find((y) => y.id === x.productoId);
    if (!p || p.stock < x.cantidad) return alert("El stock cambió. Revisa el detalle de la venta.");
  }
  const cliente = datos.clientes.find((c) => c.id === $("clienteVenta").value);
  const items = carrito.map((x) => {
    const p = datos.productos.find((y) => y.id === x.productoId);
    p.stock = Number((p.stock - x.cantidad).toFixed(2));
    return {
      nombre: p.nombre,
      cantidad: x.cantidad,
      unidad: p.unidad,
      precio: p.precio,
      subtotal: p.precio * x.cantidad,
    };
  });
  const total = items.reduce((a, x) => a + x.subtotal, 0);
  datos.ventas.unshift({
    id: String(Date.now()),
    fecha: new Date().toLocaleString("es-BO"),
    cliente: cliente ? cliente.nombre : "Cliente ocasional",
    vendedorId: Auth.actual().id,
    vendedor: Auth.actual().nombre,
    items,
    total,
  });
  carrito = [];
  guardar();
  alert("Venta registrada correctamente. El inventario fue actualizado.");
});
function renderVentas() {
  const lista = ventasVisibles();
  $("historialVentas").innerHTML = lista.length
    ? lista
        .map(
          (v) =>
            `<tr><td>${datos.ventas.length - datos.ventas.indexOf(v)}</td><td>${escapar(v.fecha)}</td><td>${escapar(v.cliente)}</td><td>${escapar(v.vendedor || "—")}</td><td>${v.items.map((x) => `${escapar(x.nombre)} (${x.cantidad})`).join(", ")}</td><td>${bs(v.total)}</td></tr>`,
        )
        .join("")
    : '<tr><td colspan="6" class="empty">Todavía no hay ventas registradas.</td></tr>';
}

function actualizarTodo() {
  renderProductos();
  renderInventario();
  renderClientes();
  renderProveedores();
  actualizarOpcionesVenta();
  renderCarrito();
  renderVentas();
  actualizarDashboard();
  actualizarReportes();
  renderUsuarios();
}
function actualizarDashboard() {
  $("totalProductos").textContent = datos.productos.length;
  $("totalInventario").textContent = datos.productos.reduce((a, p) => a + Number(p.stock), 0).toFixed(2);
  $("totalVentas").textContent = ventasVisibles().length;
  $("totalClientes").textContent = datos.clientes.length;
  const bajos = datos.productos.filter((p) => p.stock <= 5);
  $("alertasInventario").innerHTML = bajos.length
    ? bajos
        .map((p) => `<p>⚠️ <strong>${escapar(p.nombre)}</strong>: quedan ${p.stock} ${escapar(p.unidad)}</p>`)
        .join("")
    : '<span class="pill">Inventario sin alertas de stock bajo</span>';
  $("ultimasVentas").innerHTML =
    ventasVisibles()
      .slice(0, 5)
      .map(
        (v) => `<tr><td>${escapar(v.fecha)}</td><td>${escapar(v.cliente)}</td><td>${bs(v.total)}</td></tr>`,
      )
      .join("") || '<tr><td colspan="3" class="empty">No hay ventas todavía.</td></tr>';
}
function actualizarReportes() {
  if (!Auth.puede("reportes.ver")) return;
  $("ingresosTotales").textContent = bs(datos.ventas.reduce((a, v) => a + v.total, 0));
  $("cantidadVentas").textContent = datos.ventas.length;
  $("productosRegistrados").textContent = datos.productos.length;
  $("alertasStock").textContent = datos.productos.filter((p) => p.stock <= 5).length;
  $("tablaReportes").innerHTML = datos.ventas.length
    ? datos.ventas
        .map(
          (v) =>
            `<tr><td>${escapar(v.fecha)}</td><td>${escapar(v.cliente)}</td><td>${escapar(v.vendedor || "—")}</td><td>${v.items.map((x) => `${escapar(x.nombre)} x ${x.cantidad}`).join(", ")}</td><td>${bs(v.total)}</td></tr>`,
        )
        .join("")
    : '<tr><td colspan="5" class="empty">No hay información para mostrar.</td></tr>';
}

/* ---- Usuarios (solo administrador) ---- */
function limpiarUsuario() {
  $("formUsuario").reset();
  $("usuarioId").value = "";
  $("guardarUsuario").textContent = "Guardar usuario";
  $("ayudaClave").textContent = "(mínimo 6 caracteres)";
  $("claveNuevo").required = true;
}
$("formUsuario").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!permitido("usuario.gestionar")) return;
  const id = $("usuarioId").value;
  const d = {
    nombre: $("nombreUsuario").value,
    usuario: $("loginNuevo").value,
    rol: $("rolNuevo").value,
    clave: $("claveNuevo").value,
    activo: $("estadoNuevo").value === "1",
  };
  const r = id ? Auth.actualizarUsuario(id, d) : Auth.crearUsuario(d);
  if (!r.ok) return alert(r.error);
  limpiarUsuario();
  renderUsuarios();
  alert(id ? "Usuario actualizado correctamente." : "Usuario creado correctamente.");
});
function editarUsuario(id) {
  if (!permitido("usuario.gestionar")) return;
  const u = Auth.usuarios().find((x) => x.id === id);
  if (!u) return;
  $("usuarioId").value = u.id;
  $("nombreUsuario").value = u.nombre;
  $("loginNuevo").value = u.usuario;
  $("rolNuevo").value = u.rol;
  $("estadoNuevo").value = u.activo ? "1" : "0";
  $("claveNuevo").value = "";
  $("claveNuevo").required = false;
  $("ayudaClave").textContent = "(déjala vacía para no cambiarla)";
  $("guardarUsuario").textContent = "Actualizar usuario";
  mostrarSeccion("usuarios");
}
function eliminarUsuario(id) {
  if (!permitido("usuario.gestionar")) return;
  if (!confirm("¿Eliminar este usuario? Ya no podrá ingresar al sistema.")) return;
  const r = Auth.eliminarUsuario(id);
  if (!r.ok) return alert(r.error);
  renderUsuarios();
}
function renderUsuarios() {
  const s = Auth.actual();
  if (!s || !Auth.puede("usuario.gestionar")) return;
  $("tablaUsuarios").innerHTML = Auth.usuarios()
    .map(
      (u) =>
        `<tr><td>${escapar(u.nombre)}${u.id === s.id ? '<span class="tu-cuenta">(tú)</span>' : ""}</td><td>${escapar(u.usuario)}</td><td><span class="pill rol-${u.rol}">${escapar(Auth.rolNombre(u.rol))}</span></td><td><span class="pill ${u.activo ? "" : "estado-off"}">${u.activo ? "Activo" : "Inactivo"}</span></td><td><button class="btn small" onclick="editarUsuario('${u.id}')">Editar</button>${u.id === s.id ? "" : ` <button class="btn danger small" onclick="eliminarUsuario('${u.id}')">Eliminar</button>`}</td></tr>`,
    )
    .join("");
}

/* ---- Mi perfil: cambio de contraseña (todos los roles) ---- */
$("formClave").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!permitido()) return;
  const nueva = $("claveNueva").value;
  if (nueva !== $("claveConfirmar").value) return alert("Las contraseñas nuevas no coinciden.");
  const r = Auth.cambiarClave(Auth.actual().id, $("claveActual").value, nueva);
  if (!r.ok) return alert(r.error);
  $("formClave").reset();
  alert("Tu contraseña fue actualizada.");
});

vistaAcceso();
aplicarPermisos();
actualizarTodo();
