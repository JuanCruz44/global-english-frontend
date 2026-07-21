import { useEffect, useState } from 'react';
import api from '../services/api';
import { useConfirm } from '../components/ConfirmProvider';

export default function Asistencias() {
  const confirm = useConfirm();
  const [lista, setLista] = useState([]);
  const [cerrada, setCerrada] = useState(false);
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const id_profesor = localStorage.getItem('id_profesor');
  const [cursos, setCursos] = useState([]);
  const [cursoSeleccionado, setCursoSeleccionado] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Rango de fechas permitido: desde hace 2 semanas hasta hoy (sin fechas futuras)
  const hoy = new Date().toISOString().split('T')[0];
  const fechaMinima = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  useEffect(() => {
    api.get('/cursos').then(res => {
      const misCursos = res.data.filter(c => c.id_profesor == id_profesor);
      setCursos(misCursos);
      if (misCursos.length > 0) setCursoSeleccionado(misCursos[0].id_curso);
    });
  }, []);

  useEffect(() => {
    if (cursoSeleccionado && fecha) cargarAsistencia();
  }, [cursoSeleccionado, fecha]);

  const cargarAsistencia = async () => {
    const res = await api.get(`/asistencias/curso/${cursoSeleccionado}/fecha/${fecha}`);
    setLista(res.data.alumnos);
    setCerrada(res.data.cerrada);
    setMensaje('');
  };

  const togglePresente = async (item) => {
    if (cerrada) return;
    await api.post('/asistencias', {
      id_inscripcion: item.id_inscripcion,
      id_curso: cursoSeleccionado,
      fecha,
      presente: !item.presente
    });
    cargarAsistencia();
  };

  const cerrarLista = async () => {
    if (!fecha) { setMensaje('Tenés que seleccionar una fecha para cerrar la lista.'); return; }
    if (fecha > hoy) { setMensaje('No se puede cerrar una lista de una fecha futura.'); return; }
    if (fecha < fechaMinima) { setMensaje('Solo se pueden cerrar listas de las últimas dos semanas.'); return; }
    const ok = await confirm({
      titulo: 'Cerrar lista de asistencia',
      mensaje: 'Una vez cerrada no vas a poder modificar la asistencia de este día. La planilla quedará disponible para secretaría.',
      textoConfirmar: 'Cerrar lista',
      peligro: false
    });
    if (!ok) return;
    try {
      await api.post('/asistencias/cerrar', { id_curso: cursoSeleccionado, fecha });
      setMensaje('Lista cerrada correctamente. Ya está disponible para secretaría.');
      cargarAsistencia();
    } catch {
      setMensaje('Error al cerrar la lista');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-blue-800 mb-4">Asistencias</h1>
      <div className="flex flex-wrap gap-3 mb-4 items-center">
        <select className="border p-2 rounded flex-1 min-w-[140px]"
          value={cursoSeleccionado} onChange={e => setCursoSeleccionado(e.target.value)}>
          {cursos.map(c => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
        </select>
        <input type="date" className="border p-2 rounded flex-1 min-w-[140px]"
          value={fecha} min={fechaMinima} max={hoy}
          onChange={e => { if (e.target.value) setFecha(e.target.value); }} />
        {cerrada && (
          <span className="bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm font-semibold">
            Lista cerrada
          </span>
        )}
      </div>

      {mensaje && <p className="text-sm text-blue-700 mb-3">{mensaje}</p>}

      <table className="w-full bg-white shadow rounded border-collapse">
        <thead className="bg-blue-800 text-white">
          <tr>
            <th className="p-3 text-left">Alumno</th>
            <th className="p-3 text-center">Presente</th>
          </tr>
        </thead>
        <tbody>
          {lista.map(item => (
            <tr key={item.id_inscripcion} className="border-b hover:bg-gray-50">
              <td className="p-3">{item.alumno.nombre} {item.alumno.apellido}</td>
              <td className="p-3 text-center">
                <button onClick={() => togglePresente(item)}
                  disabled={cerrada}
                  className={`px-5 py-2 rounded font-semibold min-w-[100px] ${item.presente ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'} ${cerrada ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  {item.presente ? 'Presente' : 'Ausente'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!cerrada && lista.length > 0 && (
        <button onClick={cerrarLista}
          className="mt-4 w-full sm:w-auto bg-blue-800 text-white px-5 py-2 rounded hover:bg-blue-900">
          Cerrar lista
        </button>
      )}
    </div>
  );
}