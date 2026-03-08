const API_URL_PRODUCTOS = 'http://localhost:3000/api/productos';

let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
let productosCarritoData = [];

function guardarCarrito() {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

// ============ CARGAR PRODUCTOS DESDE API ============
async function cargarProductosCarrito() {
    const contenedor = document.querySelector('#lista-productos');
    if (!contenedor) return;
    try {
        const response = await fetch(API_URL_PRODUCTOS);
        productosCarritoData = await response.json();

        contenedor.innerHTML = productosCarritoData.map(p => `
            <div class="col-md-4 mb-3">
                <div class="card h-100 shadow-sm">
                    <div class="card-body">
                        <h6 class="card-title font-weight-bold">${p.nombre}</h6>
                        <p class="card-text text-success font-weight-bold">$${parseFloat(p.precio).toFixed(2)}</p>
                        <p class="card-text small text-muted">${p.descripcion || ''}</p>
                        <div class="d-flex align-items-center" style="gap:6px">
                            <input type="number" class="form-control form-control-sm"
                                id="cant-${p.id}" value="1" min="1" style="width:70px">
                            <button class="btn btn-sm btn-primary btn-product"
                                onclick="agregarAlCarrito(${p.id})">
                                + Agregar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (e) {
        console.error('Error al cargar productos:', e);
        const contenedor = document.querySelector('#lista-productos');
        if (contenedor) contenedor.innerHTML = '<p class="text-danger">Error al cargar productos. ¿El servidor está activo?</p>';
    }
}

// ============ CARRITO ============
function agregarAlCarrito(id_producto) {
    const p = productosCarritoData.find(x => x.id === id_producto);
    if (!p) return;
    const cantInput = document.querySelector(`#cant-${id_producto}`);
    const cantidad = parseInt(cantInput?.value) || 1;

    const existente = carrito.find(i => i.id_producto === id_producto);
    if (existente) {
        existente.cantidad += cantidad;
    } else {
        carrito.push({ id_producto, nombre: p.nombre, precio: parseFloat(p.precio), cantidad });
    }
    guardarCarrito();
    renderCarrito();
}

function quitarDelCarrito(index) {
    carrito.splice(index, 1);
    guardarCarrito();
    renderCarrito();
}

function renderCarrito() {
    const tbodyCarrito = document.querySelector('#tabla-carrito tbody');
    const contarCarrito = document.querySelector('.contar-pro');

    const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
    if (contarCarrito) contarCarrito.textContent = totalItems;

    if (!tbodyCarrito) return;

    tbodyCarrito.innerHTML = carrito.length === 0
        ? '<tr><td colspan="6" class="text-center text-muted">Sin productos agregados</td></tr>'
        : carrito.map((item, i) => `
            <tr>
                <td>${i + 1}</td>
                <td>${item.nombre}</td>
                <td>$${item.precio.toFixed(2)}</td>
                <td>${item.cantidad}</td>
                <td>$${(item.precio * item.cantidad).toFixed(2)}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="quitarDelCarrito(${i})">❌</button>
                </td>
            </tr>
        `).join('');

    calcularTotal();
}

function calcularTotal() {
    const descuento = parseFloat(document.querySelector('#descuento')?.value) || 0;
    const aumento   = parseFloat(document.querySelector('#aumento')?.value)   || 0;
    const subtotal  = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    const total     = subtotal - descuento + aumento;
    const span      = document.querySelector('#total-pedido');
    if (span) span.textContent = `$${total.toFixed(2)}`;
}

// ============ INIT ============
cargarProductosCarrito();

document.querySelector('#descuento')?.addEventListener('input', calcularTotal);
document.querySelector('#aumento')?.addEventListener('input', calcularTotal);
