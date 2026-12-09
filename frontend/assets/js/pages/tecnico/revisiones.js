const token = localStorage.getItem('token');
const nombre = localStorage.getItem('nombre');
if (!token) window.location.href = '/';

async function cargarRevisiones() {
    try {
        const res = await fetch(API_URL + '/api/revisiones', {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        const datos = await res.json();
        const revisiones = datos.revisiones || [];

        const pendientes  = revisiones.filter(r => r.estado === 'pendiente');
        const completadas = revisiones.filter(r => r.estado !== 'pendiente');

        document.getElementById('total-asignadas').textContent  = revisiones.length;
        document.getElementById('total-completadas').textContent = completadas.length;
        document.getElementById('total-pendientes').textContent  = pendientes.length;

        // Pendientes
        const listaPend = document.getElementById('lista-pendientes');
        if (!pendientes.length) {
            listaPend.innerHTML = '<div class="empty-state">No tienes revisiones pendientes</div>';
        } else {
            listaPend.innerHTML = pendientes.map(r => {
                const fecha = new Date(r.fecha_revision).toLocaleDateString('es-CO');
                return `
                <div class="rev-card">
                    <div>
                        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
                            <span class="rev-placa">${r.placa}</span>
                            <span class="rev-id">REV-00${r.id_revision}</span>
                        </div>
                        <div class="rev-vehiculo">${r.marca || ''} ${r.modelo || ''}</div>
                        <div class="rev-propietario">Propietario: ${r.nombre_propietario}</div>
                        <div class="rev-meta">
                            <span><i class="bi bi-calendar3"></i>${fecha}</span>
                            <span><i class="bi bi-clock"></i>${r.hora_revision || '--:--'}</span>
                        </div>
                        <div class="rev-tipo">${r.tipo_revision}</div>
                    </div>
                    <button class="btn-inspeccion" onclick="realizarInspeccion(${r.id_revision})">
                        Realizar Inspección <i class="bi bi-arrow-right"></i>
                    </button>
                </div>`;
            }).join('');
        }

        // Completadas
        const tbody = document.getElementById('lista-completadas');
        if (!completadas.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No hay revisiones completadas</td></tr>';
        } else {
            tbody.innerHTML = completadas.map(r => {
                const fecha = new Date(r.fecha_revision).toLocaleDateString('es-CO');
                const badge = r.resultado === 'aprobado'
                    ? `<span class="badge-aprobado">✓ Aprobado</span>`
                    : `<span class="badge-rechazado">✗ Rechazado</span>`;
                return `
                <tr>
                    <td><strong>REV-00${r.id_revision}</strong></td>
                    <td><strong>${r.placa}</strong></td>
                    <td>${r.marca || ''} ${r.modelo || ''}</td>
                    <td>${fecha}</td>
                    <td style="color:#888">${r.tipo_revision}</td>
                    <td>${badge}</td>
                </tr>`;
            }).join('');
        }
    } catch(e) {
        console.error(e);
    }
}

function realizarInspeccion(id_revision) {
    localStorage.setItem('id_revision_activa', id_revision);
    window.location.href = '/pages/tecnico/inspeccion.html';
}

function cerrarSesion() {
    localStorage.clear();
    window.location.href = '/';
}

cargarRevisiones();
