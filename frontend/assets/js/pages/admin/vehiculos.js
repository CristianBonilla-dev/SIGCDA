const token = localStorage.getItem('token');
if (!token) window.location.href = '/';

async function cargarVehiculos() {
    const tbody = document.getElementById('tabla-vehiculos');
    try {
        const res = await fetch(API_URL + '/api/vehiculos', {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const datos = await res.json();
        if (!datos.vehiculos.length) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4" style="color:#555">No hay vehículos registrados</td></tr>';
            return;
        }
        tbody.innerHTML = datos.vehiculos.map(v => `
            <tr>
                <td class="ps-4"><strong style="color:white">${v.placa}</strong></td>
                <td><span class="badge-tipo">${v.tipo_vehiculo}</span></td>
                <td style="color:white">${v.marca || '-'} ${v.modelo || ''} ${v.anio ? '(' + v.anio + ')' : ''}</td>
                <td>${v.nombre_propietario}</td>
                <td>${v.documento_propietario}</td>
                <td>${v.telefono_propietario || '-'}</td>
                <td>
                    <button class="btn-editar" onclick="abrirEditar(${JSON.stringify(v).replace(/"/g, '&quot;')})">
                        <i class="bi bi-pencil"></i> Editar
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center py-4 text-danger">Error al cargar vehículos</td></tr>';
    }
}

async function registrarVehiculo() {
    const errorMsg = document.getElementById('error-msg');
    const successMsg = document.getElementById('success-msg');
    errorMsg.style.display = 'none';
    successMsg.style.display = 'none';

    const datos = {
        placa: document.getElementById('placa').value.trim().toUpperCase(),
        tipo_vehiculo: document.getElementById('tipo_vehiculo').value,
        marca: document.getElementById('marca').value.trim(),
        modelo: document.getElementById('modelo').value.trim(),
        anio: document.getElementById('anio').value || null,
        nombre_propietario: document.getElementById('nombre_propietario').value.trim(),
        documento_propietario: document.getElementById('documento_propietario').value.trim(),
        telefono_propietario: document.getElementById('telefono_propietario').value.trim(),
        email_propietario: document.getElementById('email_propietario').value.trim()
    };

    try {
        const res = await fetch(API_URL + '/api/vehiculos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
            body: JSON.stringify(datos)
        });
        const resultado = await res.json();
        if (resultado.error) {
            errorMsg.style.display = 'block';
            errorMsg.textContent = resultado.mensaje;
            return;
        }
        successMsg.style.display = 'block';
        successMsg.textContent = 'Vehículo registrado correctamente';
        document.querySelectorAll('.form-control, .form-select').forEach(el => el.value = '');
        cargarVehiculos();
    } catch (e) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Error de conexión con el servidor';
    }
}

function abrirEditar(v) {
    document.getElementById('edit-id').value = v.id_vehiculo;
    document.getElementById('edit-tipo').value = v.tipo_vehiculo;
    document.getElementById('edit-marca').value = v.marca || '';
    document.getElementById('edit-modelo').value = v.modelo || '';
    document.getElementById('edit-anio').value = v.anio || '';
    document.getElementById('edit-nombre').value = v.nombre_propietario;
    document.getElementById('edit-documento').value = v.documento_propietario;
    document.getElementById('edit-telefono').value = v.telefono_propietario || '';
    document.getElementById('edit-email').value = v.email_propietario || '';
    new bootstrap.Modal(document.getElementById('modalEditar')).show();
}

async function guardarEdicion() {
    const id = document.getElementById('edit-id').value;
    const datos = {
        tipo_vehiculo: document.getElementById('edit-tipo').value,
        marca: document.getElementById('edit-marca').value,
        modelo: document.getElementById('edit-modelo').value,
        anio: document.getElementById('edit-anio').value || null,
        nombre_propietario: document.getElementById('edit-nombre').value,
        documento_propietario: document.getElementById('edit-documento').value,
        telefono_propietario: document.getElementById('edit-telefono').value,
        email_propietario: document.getElementById('edit-email').value
    };
    try {
        const res = await fetch(`${API_URL}/api/vehiculos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
            body: JSON.stringify(datos)
        });
        const resultado = await res.json();
        if (!resultado.error) {
            bootstrap.Modal.getInstance(document.getElementById('modalEditar')).hide();
            cargarVehiculos();
        }
    } catch (e) {
        console.error(e);
    }
}

function cerrarSesion() {
    localStorage.clear();
    window.location.href = '/';
}

cargarVehiculos();
