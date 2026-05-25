const contenedorPedidos = document.getElementById('contenedor-pedidos');
const totalPedidos = document.getElementById('total-pedidos');
const totalRecaudado = document.getElementById('total-recaudado');
const ivaIncluido = document.getElementById('iva-incluido');
const btnPendientes = document.getElementById('btn-pendientes');
const btnTodos = document.getElementById('btn-todos');
const btnOrdenar = document.getElementById('btn-ordenar');
const btnIva = document.getElementById('btn-iva');
const buscarCliente = document.getElementById('buscar-cliente');

let pedidos = [];
let mostrarSoloPendientes = false;
let ordenPrecioAscendente = false;
let mostrarIva = false;

async function cargarPedidos() {
  try {
    const respuesta = await fetch('pedidos.json');
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
    pedidos = await respuesta.json();
    renderizarPedidos();
  } catch (error) {
    console.error('Error al cargar:', error);
    mostrarErrorCarga();
  }
}

function mostrarErrorCarga() {
  contenedorPedidos.innerHTML = `
    <div class="texto-error">
      <p><strong> No se pudo cargar el archivo pedidos.json</strong></p>
    </div>
  `;
}

function calcularResumen(lista) {
  const cantidad = lista.length;
  const suma = lista.reduce((acum, pedido) => acum + pedido.precio, 0);
  const totalVisible = mostrarIva ? suma * 1.16 : suma;
  totalPedidos.textContent = cantidad;
  totalRecaudado.textContent = `$${totalVisible.toFixed(2)}`;
  ivaIncluido.textContent = mostrarIva ? 'Sí' : 'No';
}

function crearTarjeta(pedido) {
  const tarjeta = document.createElement('article');
  tarjeta.className = `tarjeta tarjeta--${pedido.estado}`;

  tarjeta.innerHTML = `
    <div class="tarjeta__cabecera">
      <div>
        <p class="tarjeta__cliente">${pedido.cliente}</p>
        <p class="tarjeta__label">${pedido.menu}</p>
      </div>
      <span class="tarjeta__estado">${pedido.estado === 'pagado' ? 'Pagado ✅' : 'Pendiente ⏳'}</span>
    </div>
    <div class="tarjeta__contenido">
      <div class="tarjeta__fila">
        <span class="tarjeta__label">Extras</span>
        <span class="tarjeta__valor">${pedido.extras}</span>
      </div>
      <div class="tarjeta__fila">
        <span class="tarjeta__label tarjeta__precio">Precio</span>
        <span class="tarjeta__valor tarjeta__precio">${formatoPrecio(pedido.precio)}</span>
      </div>
    </div>
  `;

  return tarjeta;
}

function formatoPrecio(valor) {
  return mostrarIva
    ? `$${(valor * 1.16).toFixed(2)} (IVA)`
    : `$${valor.toFixed(2)}`;
}

function aplicarFiltros() {
  let listaFiltrada = [...pedidos];

  if (mostrarSoloPendientes) {
    listaFiltrada = listaFiltrada.filter((pedido) => pedido.estado === 'pendiente');
  }

  const textoBusqueda = buscarCliente.value.trim().toLowerCase();
  if (textoBusqueda) {
    listaFiltrada = listaFiltrada.filter((pedido) =>
      pedido.cliente.toLowerCase().includes(textoBusqueda)
    );
  }

  if (ordenPrecioAscendente) {
    listaFiltrada.sort((a, b) => a.precio - b.precio);
  }

  return listaFiltrada;
}

function renderizarPedidos() {
  const lista = aplicarFiltros();
  contenedorPedidos.innerHTML = '';

  if (lista.length === 0) {
    contenedorPedidos.innerHTML = '<p class="texto-vacio">No hay pedidos que coincidan con la búsqueda.</p>';
  } else {
    lista.forEach((pedido) => contenedorPedidos.appendChild(crearTarjeta(pedido)));
  }

  calcularResumen(lista);
}

btnPendientes.addEventListener('click', () => {
  mostrarSoloPendientes = true;
  renderizarPedidos();
});

btnTodos.addEventListener('click', () => {
  mostrarSoloPendientes = false;
  renderizarPedidos();
});

btnOrdenar.addEventListener('click', () => {
  ordenPrecioAscendente = !ordenPrecioAscendente;
  btnOrdenar.textContent = ordenPrecioAscendente ? 'Precio ascendente' : 'Ordenar por precio';
  renderizarPedidos();
});

btnIva.addEventListener('click', () => {
  mostrarIva = !mostrarIva;
  btnIva.textContent = mostrarIva ? 'Ocultar IVA' : 'Mostrar IVA';
  renderizarPedidos();
});

buscarCliente.addEventListener('input', () => {
  renderizarPedidos();
});

cargarPedidos();
