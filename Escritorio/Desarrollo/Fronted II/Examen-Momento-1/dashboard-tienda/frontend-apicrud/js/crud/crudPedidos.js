const API_URL_PEDIDOS  = 'http://localhost:3000/api/pedidos';
const API_URL_CLIENTES = 'http://localhost:3000/api/clientes';
// carrito[] y API_URL_PRODUCTOS definidos en carrito.js

let pedidosData = [];

// ============ LISTADO (GET) ============
const tbodyPedidos = document.querySelector('#tabla-pedidos');

async function cargarPedidos() {
    if (!tbodyPedidos) return;
    try {
        const response = await fetch(API_URL_PEDIDOS);
        const pedidos = await response.json();
        pedidosData = pedidos;

        tbodyPedidos.innerHTML = pedidos.map(p => `
            <tr>
                <td>${p.id}</td>
                <td>${p.nombre} ${p.apellido}</td>
                <td>${p.email}</td>
                <td>${new Date(p.fecha).toLocaleDateString('es-CO')}</td>
                <td>${p.total != null ? '$' + parseFloat(p.total).toFixed(2) : 'N/A'}</td>
                <td>
                    <select class="form-control form-control-sm" onchange="cambiarEstado(${p.id}, this.value)">
                        <option value="pendiente"   ${p.estado === 'pendiente'   ? 'selected' : ''}>Pendiente</option>
                        <option value="en proceso"  ${p.estado === 'en proceso'  ? 'selected' : ''}>En proceso</option>
                        <option value="entregado"   ${p.estado === 'entregado'   ? 'selected' : ''}>Entregado</option>
                        <option value="cancelado"   ${p.estado === 'cancelado'   ? 'selected' : ''}>Cancelado</option>
                    </select>
                </td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="eliminarPedido(${p.id})">Eliminar</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error al cargar pedidos:', error);
    }
}

// ============ ELIMINAR (DELETE) ============
async function eliminarPedido(id) {
    if (!confirm('¿Estás seguro de eliminar este pedido?')) return;
    try {
        const response = await fetch(`${API_URL_PEDIDOS}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            alert('Pedido eliminado correctamente');
            cargarPedidos();
        } else {
            alert('Error al eliminar el pedido');
        }
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
}

// ============ CAMBIAR ESTADO (PATCH) ============
async function cambiarEstado(id, estado) {
    try {
        const response = await fetch(`${API_URL_PEDIDOS}/${id}/estado`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado })
        });
        if (!response.ok) {
            alert('Error al cambiar el estado del pedido');
            cargarPedidos();
        }
    } catch (error) {
        console.error('Error al cambiar estado:', error);
    }
}

// ============ POBLAR SELECT DE CLIENTES ============
async function cargarClientesEnSelect() {
    const select = document.querySelector('#id_cliente');
    if (!select) return;
    try {
        const response = await fetch(API_URL_CLIENTES);
        const clientes = await response.json();
        select.innerHTML = '<option value="">Seleccionar Cliente</option>' +
            clientes.map(c =>
                `<option value="${c.id_cliente}">${c.nombre} ${c.apellido} — ${c.email}</option>`
            ).join('');
    } catch (error) {
        console.error('Error al cargar clientes:', error);
    }
}

// ============ CREAR (POST) ============
async function crearPedido(id_cliente, metodo_pago, descuento, aumento) {
    if (carrito.length === 0) { alert('Agrega al menos un producto al pedido'); return; }
    try {
        const response = await fetch(API_URL_PEDIDOS, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id_cliente,
                metodo_pago,
                descuento,
                aumento,
                productos: carrito.map(i => ({
                    id_producto: i.id_producto,
                    precio: i.precio,
                    cantidad: i.cantidad
                }))
            })
        });
        const data = await response.json();
        if (response.ok) {
            alert('Pedido creado con éxito');
            carrito.length = 0;
            localStorage.removeItem('carrito');
            window.location.href = 'listado-pedidos.html';
        } else {
            alert(`Error: ${data.message || 'No se pudo crear el pedido'}`);
        }
    } catch (error) {
        console.error('Error al crear pedido:', error);
    }
}

// ============ INIT ============
cargarPedidos();
cargarClientesEnSelect();

const formPedido = document.querySelector('#formulario-pedido');
if (formPedido) {
    formPedido.addEventListener('submit', (e) => {
        e.preventDefault();
        const id_cliente  = document.querySelector('#id_cliente').value;
        const metodo_pago = document.querySelector('#metodo_pago').value;
        const descuento   = parseFloat(document.querySelector('#descuento').value) || 0;
        const aumento     = parseFloat(document.querySelector('#aumento').value)   || 0;

        if (!id_cliente)  { alert('Selecciona un cliente'); return; }
        if (!metodo_pago || metodo_pago.startsWith('Seleccionar')) { alert('Selecciona un método de pago'); return; }

        crearPedido(id_cliente, metodo_pago, descuento, aumento);
    });
}
