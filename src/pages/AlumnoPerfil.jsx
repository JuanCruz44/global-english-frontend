import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function AlumnoPerfil() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [alumno, setAlumno] = useState(null);
  const [inscripcion, setInscripcion] = useState(null);
  const [cursos, setCursos] = useState([]);
  const [editando, setEditando] = useState(false);
  const [cambiandoCurso, setCambiandoCurso] = useState(false);
  const [nuevoCurso, setNuevoCurso] = useState('');
  const [form, setForm] = useState({});
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    cargarDatos();
    api.get('/cursos').then(res => setCursos(res.data));
  }, [id]);

  const cargarDatos = async () => {
    const resAlumno = await api.get(`/alumnos/${id}`);
    setAlumno(resAlumno.data);
    setForm(resAlumno.data);
    try {
      const resInscripcion = await api.get(`/inscripciones/alumno/${id}`);
      setInscripcion(resInscripcion.data);
      setNuevoCurso(resInscripcion.data.id_curso);
    } catch {
      setInscripcion(null);
    }
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleGuardar = async () => {
    try {
      await api.put(`/alumnos/${id}`, form);
      setAlumno(form);
      setEditando(false);
      setExito('Alumno actualizado correctamente');
      setTimeout(() => setExito(''), 3000);
    } catch {
      setError('Error al actualizar el alumno');
    }
  };

  const handleCambiarCurso = async () => {
    if (!nuevoCurso || nuevoCurso == inscripcion?.id_curso) {
      setError('Seleccioná un curso distinto al actual');
      return;
    }
    try {
      await api.put('/inscripciones/cambiar-curso', {
        id_alumno: id,
        id_curso_nuevo: nuevoCurso
      });
      setExito('Curso actualizado correctamente');
      setCambiandoCurso(false);
      setError('');
      cargarDatos();
      setTimeout(() => setExito(''), 3000);
    } catch {
      setError('Error al cambiar de curso');
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return '—';
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  };

  if (!alumno) return <p className="text-gray-500">Cargando...</p>;

  return (
    <div className="bg-white shadow rounded p-6 max-w-lg">
      <h1 className="text-2xl font-bold text-blue-800 mb-4">
        {alumno.nombre} {alumno.apellido}
      </h1>

      {exito && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{exito}</p>}
      {error && <p className="text-red-500 bg-red-50 p-3 rounded mb-4">{error}</p>}

      {!editando ? (
        <div className="flex flex-col gap-3">
          <p><span className="font-semibold">DNI:</span> {alumno.dni}</p>
          <p><span className="font-semibold">Email:</span> {alumno.email || '—'}</p>
          <p><span className="font-semibold">Teléfono:</span> {alumno.telefono || '—'}</p>
          <p>
            <span className="font-semibold">Fecha de inscripción:</span>{' '}
            {formatearFecha(alumno.fecha_inscripcion)}
          </p>
          <p>
            <span className="font-semibold">Estado: </span>
            <span className={`px-2 py-1 rounded text-sm ${alumno.estado === 'activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {alumno.estado}
            </span>
          </p>

          {/* Curso actual */}
          <div className="border-t pt-3 mt-1">
            {inscripcion ? (
              <>
                <p>
                  <span className="font-semibold">Curso actual:</span>{' '}
                  {inscripcion.Curso?.nombre} — {inscripcion.Curso?.nivel}
                </p>
                <p>
                  <span className="font-semibold">Cuota mensual:</span>{' '}
                  ${inscripcion.Curso?.cuota_mensual}
                </p>
                <p>
                  <span className="font-semibold">Fecha de inscripción al curso:</span>{' '}
                  {formatearFecha(inscripcion.fecha_inscripcion)}
                </p>

                {/* Cambio de curso */}
                {cambiandoCurso ? (
                  <div className="mt-3 flex flex-col gap-2">
                    <label className="text-sm font-semibold">Seleccioná el nuevo curso</label>
                    <select className="border p-2 rounded"
                      value={nuevoCurso}
                      onChange={e => setNuevoCurso(e.target.value)}>
                      {cursos.map(c => (
                        <option key={c.id_curso} value={c.id_curso}>
                          {c.nombre} — {c.nivel}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <button onClick={handleCambiarCurso}
                        className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900">
                        Confirmar cambio
                      </button>
                      <button onClick={() => { setCambiandoCurso(false); setError(''); }}
                        className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setCambiandoCurso(true)}
                    className="mt-3 bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 text-sm">
                    Cambiar de curso
                  </button>
                )}
              </>
            ) : (
              <p className="text-gray-500 text-sm">Este alumno no está inscripto en ningún curso.</p>
            )}
          </div>

          <div className="flex gap-3 mt-4">
            <button onClick={() => setEditando(true)}
              className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900">
              Editar datos
            </button>
            <button onClick={() => navigate(-1)}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">
              Volver
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Nombre</label>
            <input name="nombre" defaultValue={alumno.nombre}
              className="w-full border p-2 rounded" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Apellido</label>
            <input name="apellido" defaultValue={alumno.apellido}
              className="w-full border p-2 rounded" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">DNI</label>
            <input name="dni" defaultValue={alumno.dni}
              className="w-full border p-2 rounded" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Email</label>
            <input name="email" defaultValue={alumno.email}
              className="w-full border p-2 rounded" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Teléfono</label>
            <input name="telefono" defaultValue={alumno.telefono}
              className="w-full border p-2 rounded" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Estado</label>
            <select name="estado" defaultValue={alumno.estado}
              className="w-full border p-2 rounded" onChange={handleChange}>
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </div>
          <div className="flex gap-3 mt-2">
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
  );
}