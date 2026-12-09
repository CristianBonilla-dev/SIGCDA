const token  = localStorage.getItem('token');
const nombre = localStorage.getItem('nombre');
if (!token) window.location.href = '/';
document.getElementById('nombre-admin').textContent = nombre || 'Administrador';

const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const hoy = new Date();
document.getElementById('mes-actual').textContent = `${meses[hoy.getMonth()]} ${hoy.getFullYear()}`;

async function cargarDashboard() {
    try {
        const res = await fetch(API_URL + '/api/dashboard', {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const datos = await res.json();

        if (datos.error) { window.location.href = '/'; return; }

        document.getElementById('total-usuarios').textContent   = datos.total_usuarios;
        document.getElementById('total-vehiculos').textContent  = datos.total_vehiculos;
        document.getElementById('total-pendientes').textContent = datos.total_pendientes;
        document.getElementById('aprobadas-mes').textContent    = datos.aprobadas_mes;
        document.getElementById('rechazadas-mes').textContent   = datos.rechazadas_mes;

        const tbody = document.getElementById('tabla-recientes');
        if (!datos.revisiones_recientes.length) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No hay revisiones registradas</td></tr>';
            return;
        }

        tbody.innerHTML = datos.revisiones_recientes.map(r => {
            const estado = r.resultado || r.estado;
            const badge = estado === 'aprobado'
                ? `<span class="badge-aprobado">✓ Aprobado</span>`
                : estado === 'rechazado'
                ? `<span class="badge-rechazado">✗ Rechazado</span>`
                : `<span class="badge-pendiente">⏳ Pendiente</span>`;
            return `
                <tr>
                    <td><strong>${r.placa}</strong></td>
                    <td>${r.marca || ''} ${r.modelo || ''}</td>
                    <td>${r.nombre_propietario}</td>
                    <td>${r.tecnico_nombre} ${r.tecnico_apellido}</td>
                    <td>${r.fecha_revision}</td>
                    <td style="color:#888">${r.tipo_revision}</td>
                    <td>${badge}</td>
                </tr>`;
        }).join('');

    } catch(e) {
        console.error(e);
    }
}

function cerrarSesion() {
    localStorage.clear();
    window.location.href = '/';
}

cargarDashboard();
