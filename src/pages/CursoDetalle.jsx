import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { validarTexto, validarMonto, validarSeleccion } from '../utils/validaciones';
import { DIAS, formatearHorario, parsearHorario } from '../utils/horario';
import { usePaginacion } from '../hooks/usePaginacion';
import Paginacion from '../components/Paginacion';
import { useConfirm } from '../components/ConfirmProvider';
import { useToast } from '../components/ToastProvider';

export default function CursoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [curso, setCurso] = useState(null);
  const [alumnos, setAlumnos] = useState([]);
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({});
  const [diasSel, setDiasSel] = useState([]);
  const [hora, setHora] = useState('');
  const [profesores, setProfesores] = useState([]);
  const [errores, setErrores] = useState({});
  const [filtro, setFiltro] = useState('');
  const confirm = useConfirm();
  const toast = useToast();

  useEffect(() => {
    api.get(`/cursos/${id}`).then(res => {
      setCurso(res.data);
      setForm({
        nombre: res.data.nombre,
        nivel: res.data.nivel,
        cuota_mensual: res.data.cuota_mensual,
        id_profesor: res.data.id_profesor
      });
      const { dias, hora } = parsearHorario(res.data.horario);
      setDiasSel(dias);
      setHora(hora);
    });
    api.get(`/cursos/${id}/alumnos`).then(res => setAlumnos(res.data));
    api.get('/profesores').then(res => setProfesores(res.data));
  }, [id]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleDia = (d) => setDiasSel(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);

  const handleGuardar = async () => {
    const nuevosErrores = {
      nombre: validarTexto(form.nombre, 'nombre'),
      nivel: validarTexto(form.nivel, 'nivel'),
      horario: (diasSel.length === 0 || !hora) ? 'Elegí al menos un día y un horario' : null,
      cuota_mensual: validarMonto(form.cuota_mensual, 'cuota mensual'),
      id_profesor: validarSeleccion(form.id_profesor, 'profesor')
    };
    setErrores(nuevosErrores);
    if (Object.values(nuevosErrores).some(Boolean)) return;
    try {
      await api.put(`/cursos/${id}`, { ...form, horario: formatearHorario(diasSel, hora) });
      const res = await api.get(`/cursos/${id}`);
      setCurso(res.data);
      setEditando(false);
      setErrores({});
    } catch {
      toast.error('Error al actualizar el curso');
    }
  };

  const claseInput = (campo) =>
    `w-full border p-2 rounded ${errores[campo] ? 'border-red-500' : ''}`;

  const handleEliminar = async () => {
    const ok = await confirm({
      titulo: 'Eliminar curso',
      mensaje: 'Se eliminará el curso de forma permanente. Las inscripciones, pagos y asistencias asociadas también se borrarán. Esta acción no se puede deshacer.',
      textoConfirmar: 'Eliminar'
    });
    if (!ok) return;
    try {
      await api.delete(`/cursos/${id}`);
      navigate('/alumnos');
    } catch {
      toast.error('Error al eliminar el curso. Verificá que no tenga alumnos inscriptos.');
    }
  };

  const alumnosFiltrados = alumnos.filter(a => {
    const q = filtro.toLowerCase();
    return `${a.nombre} ${a.apellido}`.toLowerCase().includes(q) || (a.dni || '').includes(q);
  });

  const { pagina, setPagina, totalPaginas, itemsPagina: alumnosPagina } = usePaginacion(alumnosFiltrados, 8);

  const handleFiltro = (valor) => {
    setFiltro(valor);
    setPagina(1);
  };

  const Avatar = ({ nombre, apellido, deuda }) => (
    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 ${deuda > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
      {nombre[0]}{apellido[0]}
    </div>
  );

  const Etiqueta = ({ deuda }) => deuda > 0 ? (
    <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded font-semibold">
      Debe {deuda} {deuda === 1 ? 'cuota' : 'cuotas'}
    </span>
  ) : (
    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded font-semibold">Al día</span>
  );

  return (
    <div className="flex flex-col gap-6">
      <button onClick={() => navigate('/alumnos')}
        className="text-sm text-blue-800 hover:underline w-fit">
        ← Volver a Inicio
      </button>

      <div>
        <h1 className="text-2xl font-bold text-blue-800 mb-2">{curso?.nombre || 'Curso'}</h1>
        {curso && !editando && (
          <div className="bg-white shadow rounded-lg p-4 flex flex-col gap-1">
            <p className="text-gray-700">
              <span className="font-semibold">Profesor a cargo:</span>{' '}
              {curso.Profesor ? `${curso.Profesor.nombre} ${curso.Profesor.apellido}` : 'Sin asignar'}
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">Nivel:</span> {curso.nivel}
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">Horario:</span> {curso.horario}
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">Cuota mensual:</span> ${curso.cuota_mensual}
            </p>
            <div className="flex gap-3 mt-3">
              <button onClick={() => setEditando(true)}
                className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900 text-sm">
                Editar curso
              </button>
              <button onClick={handleEliminar}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 text-sm">
                Eliminar curso
              </button>
            </div>
          </div>
        )}
        {curso && editando && (
          <div className="bg-white shadow rounded-lg p-4 flex flex-col gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Nombre</label>
              <input name="nombre" value={form.nombre} onChange={handleChange}
                className={claseInput('nombre')} />
              {errores.nombre && <p className="text-red-500 text-xs mt-1">{errores.nombre}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Nivel</label>
              <input name="nivel" value={form.nivel} onChange={handleChange}
                className={claseInput('nivel')} />
              {errores.nivel && <p className="text-red-500 text-xs mt-1">{errores.nivel}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Días de la clase</label>
              <div className="flex flex-wrap gap-2">
                {DIAS.map(d => (
                  <button type="button" key={d} onClick={() => toggleDia(d)}
                    className={`px-3 py-1.5 rounded text-sm border transition-colors ${diasSel.includes(d) ? 'bg-blue-800 text-white border-blue-800' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>
                    {d}
                  </button>
                ))}
              </div>
              <label className="block text-sm font-semibold mb-1 mt-3">Horario</label>
              <input type="time" value={hora} onChange={e => setHora(e.target.value)}
                className={`border p-2 rounded ${errores.horario ? 'border-red-500' : ''}`} />
              {errores.horario && <p className="text-red-500 text-xs mt-1">{errores.horario}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Cuota mensual</label>
              <input name="cuota_mensual" type="number" min="0" value={form.cuota_mensual} onChange={handleChange}
                className={claseInput('cuota_mensual')} />
              {errores.cuota_mensual && <p className="text-red-500 text-xs mt-1">{errores.cuota_mensual}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Profesor</label>
              <select name="id_profesor" value={form.id_profesor || ''} onChange={handleChange}
                className={claseInput('id_profesor')}>
                <option value="">Sin asignar</option>
                {profesores.filter(p => p.estado === 'activo').map(p => (
                  <option key={p.id_profesor} value={p.id_profesor}>
                    {p.nombre} {p.apellido}
                  </option>
                ))}
              </select>
              {errores.id_profesor && <p className="text-red-500 text-xs mt-1">{errores.id_profesor}</p>}
            </div>
            <div className="flex gap-3">
              <button onClick={handleGuardar}
                className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900">
                Guardar
              </button>
              <button onClick={() => setEditando(false)}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      <div>
        <p className="text-lg font-semibold mb-3">Alumnos del curso</p>
        {alumnos.length === 0 ? (
          <p className="text-gray-400 text-sm">No hay alumnos inscriptos en este curso.</p>
        ) : (
          <>
            <input className="border p-2 rounded w-80 mb-3" placeholder="Filtrar por alumno o DNI"
              value={filtro} onChange={e => handleFiltro(e.target.value)} />
            <div className="flex flex-col gap-2">
              {alumnosPagina.map(a => (
                <div key={a.id_alumno}
                  onClick={() => navigate(`/alumnos/${a.id_alumno}`)}
                  className="flex items-center gap-3 bg-white shadow rounded-lg p-3 cursor-pointer hover:shadow-md">
                  <Avatar nombre={a.nombre} apellido={a.apellido} deuda={a.cuotas_adeudadas} />
                  <div className="flex-1">
                    <p className="font-medium">{a.nombre} {a.apellido}</p>
                    <p className="text-sm text-gray-500">DNI {a.dni}</p>
                  </div>
                  <Etiqueta deuda={a.cuotas_adeudadas} />
                </div>
              ))}
            </div>
            <Paginacion
              pagina={pagina}
              totalPaginas={totalPaginas}
              onCambiar={setPagina}
              resumen={`${alumnosFiltrados.length} ${alumnosFiltrados.length === 1 ? 'alumno' : 'alumnos'}`}
            />
          </>
        )}
      </div>
    </div>
  );
}