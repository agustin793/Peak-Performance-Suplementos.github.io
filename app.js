const contadorCarrito = document.getElementById("contador-carrito");
const carritoContenido = document.getElementById("carrito-contenido");
const totalCarritoElemento = document.getElementById("total-carrito");

let carrito = [];

function actualizarCarrito() {
  carritoContenido.innerHTML = "";
  let total = 0;

  if (carrito.length === 0) {
    carritoContenido.innerHTML = `
      <p class="text-secondary">Tu carrito está vacío.</p>
    `;
  }

  carrito.forEach((producto, index) => {
    total += producto.precio;
    carritoContenido.innerHTML += `
      <div class="d-flex align-items-center justify-content-between border-bottom pb-3 mb-3">
        <div class="d-flex align-items-center">
          <img src="${producto.imagen}" width="60" class="rounded me-3">
          <div>
            <h6 class="mb-0 fw-bold text-white">${producto.nombre}</h6>
            <small class="text-secondary">$${producto.precio.toLocaleString("es-AR")}</small>
          </div>
        </div>
        <button class="btn btn-sm btn-danger btn-eliminar" data-index="${index}">X</button>
      </div>
    `;
  });

  if (totalCarritoElemento) {
    totalCarritoElemento.textContent = total.toLocaleString("es-AR");
  }
  if (contadorCarrito) {
    contadorCarrito.textContent = carrito.length;
  }

  const botonesEliminar = document.querySelectorAll(".btn-eliminar");
  botonesEliminar.forEach(boton => {
    boton.addEventListener("click", () => {
      const index = boton.dataset.index;
      carrito.splice(index, 1);
      actualizarCarrito();
    });
  });
}

// ESCUCHA DE CLICKS EN BOTONES DE AGREGAR (CON DELEGACIÓN PARA MANEJAR MODALES DINÁMICOS)
document.addEventListener("click", (e) => {
  if (e.target && e.target.classList.contains("btn-carrito")) {
    const boton = e.target;
    const producto = {
      nombre: boton.dataset.nombre,
      precio: Number(boton.dataset.precio),
      imagen: boton.dataset.imagen
    };
    carrito.push(producto);
    actualizarCarrito();
  }
});

// LÓGICA PARA ASIGNAR LOS FILTROS DEL CATÁLOGO
document.addEventListener('DOMContentLoaded', () => {
  const botonesFiltro = document.querySelectorAll(".btn-filtro");
  const tituloCatalogo = document.getElementById("tituloCatalogo");

  botonesFiltro.forEach(boton => {
    boton.addEventListener("click", () => {
      const filtroSeleccionado = boton.dataset.filtro;
      if (tituloCatalogo) {
        tituloCatalogo.textContent = `Filtrado por: ${filtroSeleccionado}`;
      }
    });
  });

  // CONTROLADOR DEL FORMULARIO Y ENVÍO A WHATSAPP
  const formularioPedido = document.getElementById('formulario-pedido');
  if (formularioPedido) {
    formularioPedido.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!carrito || carrito.length === 0) {
        alert("⚠️ El carrito está vacío. ¡Agregá algún suplemento!");
        return;
      }

      const nombre = document.getElementById('pedido-nombre').value;
      const direccion = document.getElementById('pedido-direccion').value;
      const totalText = totalCarritoElemento ? totalCarritoElemento.textContent : "0";

      let listaProductos = "";
      const conteoProductos = {};
      carrito.forEach(p => {
        conteoProductos[p.nombre] = (conteoProductos[p.nombre] || 0) + 1;
      });

      for (const [nombreProd, cantidad] of Object.entries(conteoProductos)) {
        listaProductos += `• ${cantidad}x ${nombreProd}\n`;
      }

      let mensajeFinal = `¡Hola Peak Performance! 🔥\n`;
      mensajeFinal += `Quiero realizar el siguiente pedido:\n\n`;
      mensajeFinal += `${listaProductos}\n`;
      mensajeFinal += `💰 *Total del Pedido:* $${totalText}\n\n`;
      mensajeFinal += `*DATOS DE ENTREGA:*\n`;
      mensajeFinal += `👤 *Cliente:* ${nombre}\n`;
      mensajeFinal += `📍 *Dirección:* ${direccion}\n\n`;
      mensajeFinal += `¿Tienen stock disponible? 💪`;

      const urlFinal = `https://wa.me/543813946670?text=${encodeURIComponent(mensajeFinal)}`;
      window.open(urlFinal, '_blank');
    });
  }
});