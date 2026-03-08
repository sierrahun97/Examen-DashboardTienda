const btnCrear = document.querySelector('#btn-crear-pro');
const tbody = document.querySelector('tbody');

const API_URL = 'http://localhost:3000/api/productos';
let productosData = [];

// ============ LISTADO (GET) ============
async function cargarProductos() {
    if (!tbody) return;
    try {
        const response = await fetch(API_URL);
        const productos = await response.json();
        productosData = productos;

        tbody.innerHTML = productos.map(p => `
            <tr>
                <td>${p.id}</td>
                <td>${p.nombre}</td>
                <td>${p.descripcion}</td>
                <td>$${p.precio}</td>
                <td>${p.stock}</td>
                <td><img src="${p.imagen}" width="50" onerror="this.src='img/undraw_profile.svg'"></td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="editarProducto(${p.id})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarProducto(${p.id})">Eliminar</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error al cargar productos:', error);
    }
}

// ============ ELIMINAR (DELETE) ============
async function eliminarProducto(id) {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return;
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            alert('Producto eliminado correctamente');
            cargarProductos();
        } else {
            alert('Error al eliminar el producto');
        }
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
}

// ============ EDITAR (PUT) ============
async function editarProducto(id) {
    const p = productosData.find(x => x.id === id);
    if (!p) return;
    const nombre      = prompt('Nombre del producto:', p.nombre);
    if (nombre === null) return;
    const precio      = parseFloat(prompt('Precio:', p.precio));
    if (isNaN(precio)) { alert('Precio inválido'); return; }
    const stock       = parseInt(prompt('Stock:', p.stock));
    if (isNaN(stock))  { alert('Stock inválido'); return; }
    const descripcion = prompt('Descripción:', p.descripcion);
    if (descripcion === null) return;
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, precio, stock, descripcion })
        });
        const data = await response.json();
        if (response.ok) {
            alert('Producto actualizado con éxito');
            cargarProductos();
        } else {
            alert(`Error: ${data.message || 'No se pudo actualizar el producto'}`);
        }
    } catch (error) {
        console.error('Error al actualizar producto:', error);
    }
}

// ============ CREAR (POST) ============
async function crearProducto(nombre, precio, stock, descripcion, imagen) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, precio, stock, descripcion, imagen })
        });
        const data = await response.json();
        if (response.ok) {
            alert('Producto creado con éxito');
            window.location.href = 'listado-pro.html';
        } else {
            alert(`Error: ${data.message || 'No se pudo crear el producto'}`);
        }
    } catch (error) {
        console.error('Error al crear producto:', error);
    }
}

// ============ INIT ============
cargarProductos();

if (btnCrear) {
    btnCrear.addEventListener('click', () => {
        const nombre      = document.querySelector('#productos-select').value;
        const precio      = parseFloat(document.querySelector('#precio-pro').value);
        const stock       = parseInt(document.querySelector('#stock-pro').value);
        const descripcion = document.querySelector('#descripcion-pro').value;
        const imagen      = document.querySelector('#imagen-pro')?.src || '';

        if (!nombre || nombre === 'Seleccionar un producto') { alert('Selecciona un producto'); return; }
        if (!precio)    { alert('Ingresa el precio'); return; }
        if (isNaN(stock)) { alert('Ingresa el stock'); return; }

        crearProducto(nombre, precio, stock, descripcion, imagen);
    });
}
