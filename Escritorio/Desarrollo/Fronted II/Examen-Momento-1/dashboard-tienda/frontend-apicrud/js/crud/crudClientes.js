const API_URL = 'http://localhost:3000/api/clientes';

let clientesData = [];
const tbody = document.querySelector('tbody');

// ============ LISTADO (GET) ============
async function cargarClientes() {
    if (!tbody) return;
    try {
        const response = await fetch(API_URL);
        const clientes = await response.json();
        clientesData = clientes;

        tbody.innerHTML = clientes.map(c => `
            <tr>
                <td>${c.id_cliente}</td>
                <td>${c.nombre}</td>
                <td>${c.apellido}</td>
                <td>${c.email}</td>
                <td>${c.celular}</td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="editarCliente(${c.id_cliente})">Editar</button>
                    <button class="btn btn-sm btn-danger"  onclick="eliminarCliente(${c.id_cliente})">Eliminar</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error al cargar clientes:', error);
    }
}

// ============ ELIMINAR (DELETE) ============
async function eliminarCliente(id) {
    if (!confirm('¿Estás seguro de eliminar este cliente?')) return;
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            alert('Cliente eliminado correctamente');
            cargarClientes();
        } else {
            alert('Error al eliminar el cliente');
        }
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
}

// ============ EDITAR (PUT) ============
async function editarCliente(id) {
    const c = clientesData.find(x => x.id_cliente === id);
    if (!c) return;
    const nombre   = prompt('Nombre:', c.nombre);
    if (nombre === null) return;
    const apellido = prompt('Apellido:', c.apellido);
    if (apellido === null) return;
    const email    = prompt('Email:', c.email);
    if (email === null) return;
    const celular  = prompt('Celular:', c.celular);
    if (celular === null) return;
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, apellido, email, celular })
        });
        const data = await response.json();
        if (response.ok) {
            alert('Cliente actualizado con éxito');
            cargarClientes();
        } else {
            alert(`Error: ${data.message || 'No se pudo actualizar el cliente'}`);
        }
    } catch (error) {
        console.error('Error al editar cliente:', error);
    }
}

// ============ CREAR (POST) ============
async function crearCliente(nombre, apellido, email, celular) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, apellido, email, celular })
        });
        const data = await response.json();
        if (response.ok) {
            alert('Cliente creado con éxito');
            window.location.href = 'listado-clientes.html';
        } else {
            alert(`Error: ${data.message || 'No se pudo crear el cliente'}`);
        }
    } catch (error) {
        console.error('Error al crear cliente:', error);
    }
}

// ============ INIT ============
cargarClientes();

const formCliente = document.querySelector('#formulario-cliente');
if (formCliente) {
    formCliente.addEventListener('submit', (e) => {
        e.preventDefault();
        const nombre   = document.querySelector('#nombre-cli').value.trim();
        const apellido = document.querySelector('#apellido-cli').value.trim();
        const email    = document.querySelector('#email-cli').value.trim();
        const celular  = document.querySelector('#celular-cli').value.trim();

        if (!nombre || !apellido || !email || !celular) { alert('Todos los campos son obligatorios'); return; }
        crearCliente(nombre, apellido, email, celular);
    });
}
