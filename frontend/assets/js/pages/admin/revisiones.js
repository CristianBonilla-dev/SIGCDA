const token = localStorage.getItem('token');
if (!token) window.location.href = '/';

async function cargarSelects() {
    // Cargar vehículos
    const resV = await fetch(API_URL + '/api/vehiculos', {
        headers: { 'Authorization': 'Bearer ' + token }
    });
    const datosV = await resV.json();
    const selectV = document.getElementById('id_vehiculo');
    datosV.vehiculos.forEach(v => {
        selectV.innerHTML += `<option value="${v.id_vehiculo}">${v.placa} — ${v.nombre_propietario}</option>`;
    });

    // Cargar técnicos
    const resT = await fetch(API_URL + '/api/tecnicos', {
        headers: { 'Authorization': 'Bearer ' + token }
    });
    const datosT = await resT.json();
    const selectT = document.getElementById('id_tecnico');
    datosT.tecnicos.forEach(t => {
        selectT.innerHTML += `<option value="${t.id_usuario}">${t.nombre} ${t.apellido}</option>`;
    });
}

async function cargarRevisiones() {
    const tbody = document.getElementById('tabla-revisiones');
    try {
        const res = await fetch(API_URL + '/api/revisiones', {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const datos = await res.json();
        if (!datos.revisiones.length) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4" style="color:#555">No hay revisiones registradas</td></tr>';
            return;
        }
        tbody.innerHTML = datos.revisiones.map(r => {
            const fecha = new Date(r.fecha_revision).toLocaleDateString('es-CO');
            const estado = r.resultado || r.estado;
            const badgeClass = estado === 'aprobado' ? 'badge-aprobado' : estado === 'rechazado' ? 'badge-rechazado' : 'badge-pendiente';
            return `
                <tr>
                    <td class="ps-4"><strong style="color:white">${r.placa}</strong></td>
                    <td>${r.marca || ''} ${r.modelo || ''}</td>
                    <td>${r.nombre_propietario}</td>
                    <td>${r.tecnico_nombre} ${r.tecnico_apellido}</td>
                    <td>${fecha}</td>
                    <td>${r.hora_revision || '-'}</td>
                    <td style="color:#aaa">${r.tipo_revision}</td>
                    <td><span class="${badgeClass}">${estado}</span></td>
                </tr>`;
        }).join('');
    } catch (e) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-danger">Error al cargar</td></tr>';
    }
}

async function programarRevision() {
    const errorMsg = document.getElementById('error-msg');
    const successMsg = document.getElementById('success-msg');
    errorMsg.style.display = 'none';
    successMsg.style.display = 'none';

    const datos = {
        id_vehiculo: document.getElementById('id_vehiculo').value,
        id_tecnico: document.getElementById('id_tecnico').value,
        fecha_revision: document.getElementById('fecha_revision').value,
        hora_revision: document.getElementById('hora_revision').value,
        tipo_revision: document.getElementById('tipo_revision').value,
        observaciones: document.getElementById('observaciones').value
    };

    if (!datos.id_vehiculo || !datos.id_tecnico || !datos.fecha_revision || !datos.tipo_revision) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Por favor completa todos los campos obligatorios';
        return;
    }

    try {
        const res = await fetch(API_URL + '/api/revisiones', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(datos)
        });
        const resultado = await res.json();
        if (resultado.error) {
            errorMsg.style.display = 'block';
            errorMsg.textContent = resultado.mensaje;
            return;
        }
        successMsg.style.display = 'block';
        successMsg.textContent = 'Revisión programada correctamente';
        document.querySelectorAll('.form-control, .form-select').forEach(el => el.value = '');
        cargarRevisiones();
    } catch (e) {
        errorMsg.style.display = 'block';
        errorMsg.textContent = 'Error de conexión con el servidor';
    }
}

function cerrarSesion() {
    localStorage.clear();
    window.location.href = '/';
}

cargarSelects();
cargarRevisiones();
