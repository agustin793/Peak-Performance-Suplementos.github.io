// ==========================================
// 1. LÓGICA DEL CARRITO DE COMPRAS
// ==========================================
let carrito = [];

const contadorCarrito = document.getElementById("contador-carrito");
const contenedorCarrito = document.getElementById("carrito-contenido");
const totalCarrito = document.getElementById("total-carrito");
const contenedorCarritoLateral = document.getElementById("carrito-contenido-lateral");
const totalCarritoLateral = document.getElementById("total-carrito-lateral");
const formularioPedido = document.getElementById("formulario-pedido");

document.querySelectorAll(".btn-carrito").forEach(boton => {
  boton.textContent = "Detalles del producto";
  boton.dataset.accion = "detalles";
  boton.removeAttribute("data-bs-toggle");
  boton.removeAttribute("data-bs-target");
});

const menuProductos = document.getElementById("menuProductos");
const panelCarritoLateral = document.getElementById("panelCarritoLateral");
if (menuProductos && panelCarritoLateral) {
  menuProductos.addEventListener("show.bs.offcanvas", () => {
    if (window.matchMedia("(min-width: 768px)").matches) {
      bootstrap.Offcanvas.getOrCreateInstance(panelCarritoLateral).show();
    } else {
      bootstrap.Offcanvas.getOrCreateInstance(panelCarritoLateral).hide();
    }
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(max-width: 767.98px)").matches) {
      bootstrap.Offcanvas.getOrCreateInstance(panelCarritoLateral).hide();
    }
  });
}

// Controles de cantidad y paneles de carrito dentro de cada tarjeta.
document.addEventListener("click", (e) => {
  const boton = e.target.closest(".btn-carrito");
  if (boton) {
    if (boton.dataset.accion === "detalles") return;
    if (boton.closest("[data-es-gel=\"true\"]")) return;
    const nombre = boton.getAttribute("data-nombre");
    const precio = parseFloat(boton.getAttribute("data-precio"));
    const imagen = boton.getAttribute("data-imagen");
    agregarAlCarrito(nombre, precio, imagen);
    e.stopPropagation();
    return;
  }

  const control = e.target.closest("[data-accion-cantidad]");
  if (control) {
    const tarjeta = control.closest(".tarjeta-producto");
    if (tarjeta.getAttribute("data-es-gel") === "true") {
      tarjeta.click();
      e.stopPropagation();
      return;
    }
    const nombre = tarjeta.getAttribute("data-titulo");
    const precio = parseFloat(tarjeta.getAttribute("data-precio"));
    const imagen = tarjeta.getAttribute("data-img1");
    const item = carrito.find(producto => producto.nombre === nombre);

    if (control.dataset.accionCantidad === "sumar") {
      agregarAlCarrito(nombre, precio, imagen);
    } else if (item) {
      cambiarCantidad(item.clave, -1);
    }
    e.stopPropagation();
    return;
  }

  const tarjeta = e.target.closest(".tarjeta-producto");
  if (tarjeta && !e.target.closest("button, a, select")) {
    tarjeta.classList.toggle("panel-carrito-visible");
  }
});

function claveProducto(nombre, opciones = {}) {
  return [nombre, opciones.formula || "", opciones.sabor || ""].join("|");
}

function agregarAlCarrito(nombre, precio, imagen, opciones = {}, cantidad = 1) {
  const clave = claveProducto(nombre, opciones);
  const productoExistente = carrito.find(item => item.clave === clave);

  if (productoExistente) {
    productoExistente.cantidad += cantidad;
  } else {
    carrito.push({ clave, nombre, precio, imagen, cantidad, ...opciones });
  }

  actualizarCarrito();
}

function cambiarCantidad(clave, cambio) {
  const item = carrito.find(producto => producto.clave === clave);
  if (!item) return;

  item.cantidad += cambio;
  if (item.cantidad <= 0) {
    carrito = carrito.filter(producto => producto.clave !== clave);
  }
  actualizarCarrito();
}

function renderizarControlesTarjetas() {
  // Los controles se renderizan dentro del detalle del producto.
}

function actualizarPanelesTarjetas() {
  document.querySelectorAll(".tarjeta-producto").forEach(tarjeta => {
    const nombre = tarjeta.getAttribute("data-titulo");
    const item = carrito.find(producto => producto.nombre === nombre);
    const cantidad = tarjeta.querySelector(".cantidad-tarjeta");
    const panel = tarjeta.querySelector(".producto-carrito-panel");

    if (!cantidad || !panel) return;
    cantidad.textContent = item ? item.cantidad : "0";

    if (item) {
      tarjeta.classList.add("panel-carrito-visible");
    }

    if (!item && !tarjeta.classList.contains("panel-carrito-visible")) {
      panel.innerHTML = "";
      return;
    }

    panel.innerHTML = `
      <div class="panel-producto-activo">
        <div class="d-flex justify-content-between align-items-start gap-2">
          <div><strong>${nombre}</strong><small>${item ? `${item.cantidad} unidad(es) · $${item.precio * item.cantidad}` : "Todavía no agregado"}</small></div>
          ${item ? `<button type="button" class="btn btn-sm btn-link text-danger p-0 btn-quitar-producto" data-clave="${item.clave}" aria-label="Quitar ${nombre}">×</button>` : ""}
        </div>
      </div>
      <div class="panel-carrito-lista">
        ${carrito.length ? carrito.map(producto => `<span>${producto.nombre} x${producto.cantidad}</span>`).join("") : "<span>El carrito está vacío</span>"}
      </div>
    `;
  });
}

function actualizarCarrito() {
  contenedorCarrito.innerHTML = "";
  let total = 0;
  let cantidadTotal = 0;

  if (carrito.length === 0) {
    contenedorCarrito.innerHTML = `<p class="text-secondary">Tu carrito está vacío.</p>`;
    contadorCarrito.textContent = "0";
    totalCarrito.textContent = "0";
    if (contenedorCarritoLateral) contenedorCarritoLateral.innerHTML = contenedorCarrito.innerHTML;
    if (totalCarritoLateral) totalCarritoLateral.textContent = "0";
    actualizarPanelesTarjetas();
    return;
  }

  carrito.forEach((item, index) => {
    total += item.precio * item.cantidad;
    cantidadTotal += item.cantidad;

    const div = document.createElement("div");
    div.classList.add("d-flex", "align-items-center", "justify-content-between", "mb-3", "p-2", "border-bottom", "border-secondary");
    div.innerHTML = `
      <div class="d-flex align-items-center gap-3">
        <img src="${item.imagen}" style="width: 50px; height: 50px; object-fit: contain;" class="bg-black p-1 rounded border border-secondary">
        <div>
          <h6 class="mb-0 fw-bold">${nombreVisibleProducto(item)}</h6>
          <small class="text-secondary">$${item.precio} x ${item.cantidad}</small>
        </div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <div class="control-cantidad d-flex align-items-center gap-2">
          <button class="btn btn-sm btn-outline-light btn-cantidad" data-accion-carrito="restar" data-clave="${item.clave}">−</button>
          <span class="fw-bold">${item.cantidad}</span>
          <button class="btn btn-sm btn-outline-light btn-cantidad" data-accion-carrito="sumar" data-clave="${item.clave}">+</button>
        </div>
        <span class="fw-bold text-success">$${item.precio * item.cantidad}</span>
        <button class="btn btn-sm btn-outline-danger btn-quitar-producto" data-clave="${item.clave}" aria-label="Quitar ${item.nombre}">×</button>
      </div>
    `;
    contenedorCarrito.appendChild(div);
  });

  contadorCarrito.textContent = cantidadTotal;
  totalCarrito.textContent = total;
  if (contenedorCarritoLateral) contenedorCarritoLateral.innerHTML = contenedorCarrito.innerHTML;
  if (totalCarritoLateral) totalCarritoLateral.textContent = total;
  actualizarPanelesTarjetas();
}

function eliminarDelCarrito(index) {
  carrito.splice(index, 1);
  actualizarCarrito();
}

document.addEventListener("click", (e) => {
  const botonCantidad = e.target.closest("[data-accion-carrito]");
  if (botonCantidad) {
    cambiarCantidad(botonCantidad.dataset.clave, botonCantidad.dataset.accionCarrito === "sumar" ? 1 : -1);
    e.stopPropagation();
    return;
  }

  const botonQuitar = e.target.closest(".btn-quitar-producto");
  if (botonQuitar) {
    carrito = carrito.filter(item => item.clave !== botonQuitar.dataset.clave);
    actualizarCarrito();
    actualizarDetalleCarrito();
    e.stopPropagation();
  }
});

renderizarControlesTarjetas();
actualizarCarrito();

// ==========================================
// 2. FILTRADO DE CATÁLOGO (CATEGORÍAS Y MARCAS)
// ==========================================
// ==========================================
// FILTRADO DE PRODUCTOS
// ==========================================
let filtroActual = "";
let tipoActual = "";

const tituloCatalogo = document.getElementById("tituloCatalogo");
const filtroTipoContainer = document.getElementById("filtroTipoContainer");

// Cuando se clickea un filtro (marca o categoría)
document.querySelectorAll(".btn-filtro-general").forEach(btn => {
  btn.addEventListener("click", function() {
    filtroActual = this.getAttribute("data-filtro");
    tipoActual = ""; // Resetear tipo
    
    if (tituloCatalogo) {
      tituloCatalogo.textContent = filtroActual;
    }

    // Mostrar filtro de tipos solo si es una marca
    const marcas = ["STAR Nutrition", "One Fit", "ENA Sport", "GenTECH", "BSN", "Xtrenght", "GOLD Nutrition"];
    if (filtroTipoContainer) {
      if (marcas.includes(filtroActual)) {
        filtroTipoContainer.style.display = "block";
        // Resetear botones de tipo
        document.querySelectorAll(".filtro-tipo").forEach(b => {
          b.classList.remove("active");
        });
        const btnTodos = document.querySelector(".filtro-tipo[data-tipo='']");
        if (btnTodos) {
          btnTodos.classList.add("active");
        }
      } else {
        filtroTipoContainer.style.display = "none";
      }
    }

    mostrarProductos();
  });
});

// Cuando se clickea un botón de tipo
document.querySelectorAll(".filtro-tipo").forEach(btn => {
  btn.addEventListener("click", function() {
    tipoActual = this.getAttribute("data-tipo") || "";
    
    // Marcar activo
    document.querySelectorAll(".filtro-tipo").forEach(b => {
      b.classList.remove("active");
    });
    this.classList.add("active");
    
    mostrarProductos();
  });
});

// Función para mostrar/ocultar productos
function mostrarProductos() {
  const contenedor = document.getElementById("contenedorTarjetas");
  if (!contenedor) return;

  contenedor.querySelectorAll(".col").forEach(col => {
    const esGel = col.getAttribute("data-es-gel");
    const categoria = col.getAttribute("data-categoria");
    const marca = col.getAttribute("data-marca");

    // Si es gel, ocultarlo siempre
    if (esGel === "true") {
      col.classList.add("d-none");
      return;
    }

    // Si no hay filtro, ocultarlo
    if (!filtroActual) {
      col.classList.add("d-none");
      return;
    }

    // Verificar si coincide con marca o categoría
    let coincideFiltro = false;
    if (categoria === filtroActual || marca === filtroActual) {
      coincideFiltro = true;
    }
    
    // Verificar tipo si hay uno seleccionado
    let coincideTipo = true;
    if (tipoActual) {
      coincideTipo = (categoria === tipoActual);
    }

    // Mostrar solo si coincide con filtro Y tipo
    if (coincideFiltro && coincideTipo) {
      col.classList.remove("d-none");
    } else {
      col.classList.add("d-none");
    }
  });
}

// Filtrado exclusivo de Geles por Marcas
document.querySelectorAll(".btn-filtro-gel").forEach(btn => {
  btn.addEventListener("click", () => {
    const filtroMarca = btn.getAttribute("data-filtro");
    tituloCatalogo.textContent = "Geles Energéticos - " + filtroMarca;

    document.querySelectorAll("#contenedorTarjetas .col").forEach(col => {
      const esGel = col.getAttribute("data-es-gel");
      const marcaGel = col.getAttribute("data-marca");

      if (esGel === "true" && (marcaGel === filtroMarca || !filtroMarca)) {
        col.classList.remove("d-none");
      } else {
        col.classList.add("d-none");
      }
    });
  });
});

// ==========================================
// 3. MODAL DE DETALLE Y SELECTORES PARA GELES
// ==========================================
const modalDetalleProducto = document.getElementById("modalDetalleProducto");
const contenedorOpcionesGel = document.getElementById("contenedorOpcionesGel");
const selectFormulaGel = document.getElementById("selectFormulaGel");
const selectSaborGel = document.getElementById("selectSaborGel");
const btnAgregarModal = document.getElementById("detalleBtnAgregar");
const detalleControlCarrito = document.getElementById("detalleControlCarrito");
const detalleCantidad = document.getElementById("detalleCantidad");
const detalleResumenCarrito = document.getElementById("detalleResumenCarrito");
let cantidadDetalleSeleccionada = 1;

function nombreVisibleProducto(item) {
  return item.etiqueta || item.nombre;
}

function actualizarDetalleCarrito() {
  if (!btnAgregarModal || !detalleCantidad || !detalleResumenCarrito) return;

  const nombre = btnAgregarModal.getAttribute("data-nombre");
  const items = carrito.filter(item => item.nombre === nombre || item.nombre.startsWith(`${nombre} (`));
  const cantidad = items.reduce((total, item) => total + item.cantidad, 0);

  detalleCantidad.textContent = cantidadDetalleSeleccionada;
  detalleResumenCarrito.innerHTML = carrito.length
    ? carrito.map(item => `
        <div class="detalle-item-carrito d-flex align-items-center justify-content-between gap-2">
          <span>${nombreVisibleProducto(item)} x${item.cantidad}</span>
          <button type="button" class="btn btn-sm btn-link text-danger btn-quitar-producto p-0" data-clave="${item.clave}" aria-label="Quitar ${nombreVisibleProducto(item)}">×</button>
        </div>
      `).join("")
    : "<span>El carrito está vacío</span>";
}

function cargarDetalleProducto(elemento) {
  const tarjeta = elemento.closest(".tarjeta-producto");
  const fuente = tarjeta || elemento;
  const titulo = fuente.getAttribute("data-titulo") || fuente.getAttribute("data-nombre");
  const precio = fuente.getAttribute("data-precio");
  const desc = fuente.getAttribute("data-desc") || "Información del producto.";
  const img1 = fuente.getAttribute("data-img1") || fuente.getAttribute("data-imagen");
  const img2 = fuente.getAttribute("data-img2") || img1;
  const img3 = fuente.getAttribute("data-img3") || img1;
  const esGel = fuente.getAttribute("data-es-gel") || "false";

  if (!titulo || !precio || !img1) return;

  document.getElementById("detalleTitulo").textContent = titulo;
  document.getElementById("detalleNombreProd").textContent = titulo;
  document.getElementById("detallePrecioProd").textContent = precio;
  document.getElementById("detalleDescripcion").textContent = desc;

  document.getElementById("detalleImg1").src = img1;
  document.getElementById("detalleImg2").src = img2;
  document.getElementById("detalleImg3").src = img3;
  document.getElementById("detalleImagenPrincipal").src = img1;

  btnAgregarModal.setAttribute("data-nombre", titulo);
  btnAgregarModal.setAttribute("data-precio", precio);
  btnAgregarModal.setAttribute("data-imagen", img1);
  btnAgregarModal.setAttribute("data-es-gel", esGel);
  cantidadDetalleSeleccionada = 1;
  actualizarDetalleCarrito();

  if (esGel === "true") {
    contenedorOpcionesGel.classList.remove("d-none");
    selectFormulaGel.value = "";
    selectSaborGel.value = "";
  } else {
    contenedorOpcionesGel.classList.add("d-none");
  }
}

if (modalDetalleProducto) {
  modalDetalleProducto.addEventListener("show.bs.modal", (event) => {
    if (event.relatedTarget) cargarDetalleProducto(event.relatedTarget);
  });
}

document.querySelectorAll(".btn-carrito").forEach(boton => {
  boton.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    cargarDetalleProducto(boton);
    bootstrap.Modal.getOrCreateInstance(modalDetalleProducto).show();
  });
});

function cambiarImagenModal(nuevaSrc) {
  document.getElementById("detalleImagenPrincipal").src = nuevaSrc;
}

// Agregar al carrito desde la ventana de detalles
if (btnAgregarModal) {
  btnAgregarModal.addEventListener("click", () => {
    const esGel = btnAgregarModal.getAttribute("data-es-gel");
    const nombreBase = btnAgregarModal.getAttribute("data-nombre");
    let nombre = nombreBase;
    const precio = parseFloat(btnAgregarModal.getAttribute("data-precio"));
    const imagen = btnAgregarModal.getAttribute("data-imagen");

    if (esGel === "true") {
      const formula = selectFormulaGel.value;
      const sabor = selectSaborGel.value;

      if (!formula || !sabor) {
        alert("Por favor elegí el Tipo de Fórmula y el Sabor antes de agregar al carrito.");
        return;
      }

      agregarAlCarrito(nombreBase, precio, imagen, {
        formula,
        sabor,
        etiqueta: `${nombreBase} (${formula} - ${sabor})`
      }, cantidadDetalleSeleccionada);
    } else {
      agregarAlCarrito(nombre, precio, imagen, {}, cantidadDetalleSeleccionada);
    }

    const bsModal = bootstrap.Modal.getInstance(modalDetalleProducto);
    if (bsModal) bsModal.hide();
  });
}

document.addEventListener("click", (e) => {
  const control = e.target.closest("[data-accion-detalle]");
  if (!control || !btnAgregarModal) return;

  if (control.dataset.accionDetalle === "sumar") {
    cantidadDetalleSeleccionada++;
  } else if (cantidadDetalleSeleccionada > 1) {
    cantidadDetalleSeleccionada--;
  }
  actualizarDetalleCarrito();
  e.stopPropagation();
});

// ==========================================
// 4. CIUDADES SEGÚN PROVINCIA (SELECTOR DINÁMICO)
// ==========================================
const ciudadesPorProvincia = {
  "Buenos Aires": ["La Plata", "Mar del Plata", "Bahía Blanca", "San Isidro", "Tigre", "Quilmes", "Avellaneda", "Merlo", "Lanús", "Morón"],
  "Capital Federal (CABA)": ["CABA - Centro / Microcentro", "Palermo", "Belgrano", "Caballito", "Villa Crespo", "Recoleta", "Almagro", "Flores", "Nuñez", "San Telmo"],
  "Catamarca": ["San Fernando del Valle de Catamarca", "Andalgalá", "Tinogasta", "Fiambalá", "Belén", "Santa María"],
  "Chaco": ["Resistencia", "Sáenz Peña", "Barranqueras", "Villa Ángela", "General San Martín"],
  "Chubut": ["Comodoro Rivadavia", "Trelew", "Puerto Madryn", "Esquel", "Rawson"],
  "Córdoba": ["Córdoba Capital", "Villa Carlos Paz", "Río Cuarto", "San Francisco", "Villa María", "Alta Gracia", "Cosquín"],
  "Corrientes": ["Corrientes Capital", "Goya", "Paso de los Libres", "Curuzú Cuatiá", "Mercedes"],
  "Entre Ríos": ["Paraná", "Concordia", "Gualeguaychú", "Concepción del Uruguay", "Villaguay"],
  "Formosa": ["Formosa Capital", "Clorinda", "Pirané", "El Colorado"],
  "Jujuy": ["San Salvador de Jujuy", "San Pedro de Jujuy", "Palpalá", "La Quiaca", "Tilcara"],
  "La Pampa": ["Santa Rosa", "General Pico", "Toay", "Eduardo Castex"],
  "La Rioja": ["La Rioja Capital", "Chilecito", "Aimogasta", "Chamical"],
  "Mendoza": ["Mendoza Capital", "Godoy Cruz", "Guaymallén", "Las Heras", "San Rafael", "Maipú", "Luján de Cuyo"],
  "Misiones": ["Posadas", "Oberá", "Eldorado", "Puerto Iguazú", "Apóstoles"],
  "Neuquén": ["Neuquén Capital", "San Martín de los Andes", "Bariloche (zona)", "Cutral Có", "Plottier", "Centenario"],
  "Río Negro": ["Viedma", "San Carlos de Bariloche", "General Roca", "Cipolletti", "Villa Regina"],
  "Salta": ["Salta Capital", "San Ramón de la Nueva Orán", "Tartagal", "General Güemes", "Cafayate"],
  "San Juan": ["San Juan Capital", "Rawson", "Rivadavia", "Chimbas", "Santa Lucía"],
  "San Luis": ["San Luis Capital", "Villa Mercedes", "Merlo", "La Toma"],
  "Santa Cruz": ["Río Gallegos", "Caleta Olivia", "El Calafate", "Pico Truncado"],
  "Santa Fe": ["Rosario", "Santa Fe Capital", "Rafaela", "Venado Tuerto", "Reconquista", "Santo Tomé"],
  "Santiago del Estero": ["Santiago del Estero Capital", "La Banda", "Termas de Río Hondo", "Frías"],
  "Tierra del Fuego": ["Ushuaia", "Río Grande", "Tolhuin"],
  "Tucumán": ["San Miguel de Tucumán", "Yerba Buena", "Tafí Viejo", "Concepción", "Banda del Río Salí", "Manantial", "Famaillá"]
};

const selectProvincia = document.getElementById("pedido-provincia");
const selectLocalidad = document.getElementById("pedido-localidad");

if (selectProvincia) {
  Object.keys(ciudadesPorProvincia).forEach(provincia => {
    const option = document.createElement("option");
    option.value = provincia;
    option.textContent = provincia;
    selectProvincia.appendChild(option);
  });

  selectProvincia.addEventListener("change", (e) => {
    const provinciaSeleccionada = e.target.value;
    const ciudades = ciudadesPorProvincia[provinciaSeleccionada] || [];

    selectLocalidad.innerHTML = '<option value="" selected disabled>Seleccioná tu ciudad / localidad</option>';

    if (ciudades.length > 0) {
      selectLocalidad.removeAttribute("disabled");
      ciudades.forEach(ciudad => {
        const option = document.createElement("option");
        option.value = ciudad;
        option.textContent = ciudad;
        selectLocalidad.appendChild(option);
      });
    } else {
      selectLocalidad.setAttribute("disabled", "true");
    }
  });
}

// Validar DNI: Solo números
const inputDni = document.getElementById("pedido-dni");
if (inputDni) {
  inputDni.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "");
  });
}

// Envío a WhatsApp
if (formularioPedido) {
  formularioPedido.addEventListener("submit", (e) => {
    e.preventDefault();

    if (carrito.length === 0) {
      alert("Tu carrito está vacío.");
      return;
    }

    const valorCampo = id => document.getElementById(id)?.value || "";
    const nombreCliente = valorCampo("pedido-nombre");
    const apellidosCliente = valorCampo("pedido-apellidos");
    const emailCliente = valorCampo("pedido-email");
    const telefonoCliente = valorCampo("pedido-telefono");
    const dniCliente = valorCampo("pedido-dni");
    const provinciaCliente = valorCampo("pedido-provincia");
    const localidadCliente = valorCampo("pedido-localidad");
    const cpCliente = valorCampo("pedido-cp");
    const direccionCliente = valorCampo("pedido-direccion");
    const notasCliente = valorCampo("pedido-notas");

    let mensaje = `📦 *¡NUEVO PEDIDO - PEAK SUPLEMENTOS!* 📦\n\n`;

    carrito.forEach(item => {
      mensaje += `- ${nombreVisibleProducto(item)} (x${item.cantidad}): $${item.precio * item.cantidad}\n`;
    });

    mensaje += `\n*Total a pagar:* $${totalCarrito.textContent}\n`;
    mensaje += `-----------------------------------\n`;
    mensaje += `👤 *Nombre y Apellido:* ${nombreCliente} ${apellidosCliente}\n`;
    mensaje += `📧 *Correo:* ${emailCliente}\n`;
    mensaje += `📱 *Teléfono:* ${telefonoCliente}\n`;
    mensaje += `🆔 *DNI:* ${dniCliente}\n`;
    mensaje += `🌎 *País:* Argentina\n`;
    mensaje += `📍 *Provincia:* ${provinciaCliente}\n`;
    mensaje += `🏙️ *Localidad:* ${localidadCliente}\n`;
    mensaje += `📮 *Código Postal:* ${cpCliente}\n`;
    mensaje += `🏠 *Dirección:* ${direccionCliente}\n`;
    if (notasCliente.trim() !== "") {
      mensaje += `📝 *Notas:* ${notasCliente}\n`;
    }

    const numeroWhatsApp = "543813946670";
    const urlWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;

    window.open(urlWhatsApp, "_blank");
  });
}