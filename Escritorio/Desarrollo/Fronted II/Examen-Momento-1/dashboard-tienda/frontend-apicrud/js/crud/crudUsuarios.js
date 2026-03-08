const API_URL_USUARIOS = 'http://localhost:3000/api/usuarios';

let usuariosData = [];
const tbodyUsuarios = document.querySelector('#tabla-usuarios');

// ============ LISTADO (GET) ============
async function cargarUsuarios() {
    if (!tbodyUsuarios) return;
    try {
        const response = await fetch(API_URL_USUARIOS);
        const usuarios = await response.json();
        usuariosData = usuarios;

        tbodyUsuarios.innerHTML = usuarios.map(u => `
            <tr>
                <td>${u.id}</td>
                <td>${u.usuario}</td>
                <td><span class="badge badge-primary">${u.rol}</span></td>
                <td>N/A</td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="editarUsuario(${u.id})">Editar</button>
                    <button class="btn btn-sm btn-danger"  onclick="eliminarUsuario(${u.id})">Eliminar</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error al cargar usuarios:', error);
    }
}

// ============ ELIMINAR (DELETE) ============
async function eliminarUsuario(id) {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return;
    try {
        const response = await fetch(`${API_URL_USUARIOS}/${id}`, { method: 'DELETE' });
        if (response.ok) {
            alert('Usuario eliminado correctamente');
            cargarUsuarios();
        } else {
            alert('Error al eliminar el usuario');
        }
    } catch (error) {
        console.error('Error al eliminar:', error);
    }
}

// ============ EDITAR (PUT) ============
async function editarUsuario(id) {
    const u = usuariosData.find(x => x.id === id);
    if (!u) return;
    const usuario    = prompt('Nombre de usuario:', u.usuario);
    if (usuario === null) return;
    const rol        = prompt('Rol (administrador / vendedor / cajero):', u.rol);
    if (rol === null) return;
    const contrasena = prompt('Nueva contraseña (dejar vacío para no cambiar):') || '';

    const body = { usuario, rol };
    if (contrasena) {
        if (contrasena.length < 6) { alert('La contraseña debe tener mínimo 6 caracteres'); return; }
        body.contrasena = contrasena;
    }

    try {
        const response = await fetch(`${API_URL_USUARIOS}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const data = await response.json();
        if (response.ok) {
            alert('Usuario actualizado con éxito');
            cargarUsuarios();
        } else {
            alert(`Error: ${data.message || 'No se pudo actualizar el usuario'}`);
        }
    } catch (error) {
        console.error('Error al editar usuario:', error);
    }
}

// ============ CREAR (POST) ============
async function crearUsuario(rol, usuario, contrasena) {
    try {
        const response = await fetch(API_URL_USUARIOS, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rol, usuario, contrasena })
        });
        const data = await response.json();
        if (response.ok) {
            alert('Usuario creado con éxito');
            window.location.href = 'listado-usuarios.html';
        } else {
            alert(`Error: ${data.message || 'No se pudo crear el usuario'}`);
        }
    } catch (error) {
        console.error('Error al crear usuario:', error);
    }
}

// ============ INIT ============
cargarUsuarios();

const formUsuario = document.querySelector('#formulario-usuario');
if (formUsuario) {
    formUsuario.addEventListener('submit', (e) => {
        e.preventDefault();
        const rol        = document.querySelector('#rol').value;
        const usuario    = document.querySelector('#usuario').value.trim();
        const contrasena = document.querySelector('#contrasena').value;
        const confirmar  = document.querySelector('#confirmar_contrasena').value;

        if (!rol || rol === 'Seleccionar Rol') { alert('Selecciona un rol'); return; }
        if (!usuario)                          { alert('El nombre de usuario es obligatorio'); return; }
        if (!contrasena)                       { alert('La contraseña es obligatoria'); return; }
        if (contrasena.length < 6)             { alert('La contraseña debe tener mínimo 6 caracteres'); return; }
        if (contrasena !== confirmar)          { alert('Las contraseñas no coinciden'); return; }

        crearUsuario(rol, usuario, contrasena);
    });
}
