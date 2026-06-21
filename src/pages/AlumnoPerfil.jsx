import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function AlumnoPerfil() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [alumno, setAlumno] = useState(null);
  const [inscripcion, setInscripcion] = useState(null);
  const [resumenPagos, setResumenPagos] = useState(null);
  const [estadisticasAsistencia, setEstadisticasAsistencia] = useState(null);
  const [cursos, setCursos] = useState([]);
  const [editando, setEditando] = useState(false);
  const [cambiandoCurso, setCambiandoCurso] = useState(false);
  const [nuevoCurso, setNuevoCurso] = useState('');
  const [asistenciaMensual, setAsistenciaMensual] = useState([]);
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

      try {
        const resPagos = await api.get(`/pagos/resumen/${resInscripcion.data.id_inscripcion}`);
        setResumenPagos(resPagos.data);
      } catch {
        setResumenPagos(null);
      }

      try {
        const resAsistencia = await api.get(`/asistencias/resumen/${resInscripcion.data.id_inscripcion}`);
        setEstadisticasAsistencia(resAsistencia.data);
      } catch {
        setEstadisticasAsistencia(null);
      }
      try {
        const resMensual = await api.get(`/asistencias/resumen-mensual/${resInscripcion.data.id_inscripcion}`);
        setAsistenciaMensual(resMensual.data);
      } catch {
        setAsistenciaMensual([]);
      }
    } catch {
      setInscripcion(null);
      setResumenPagos(null);
      setEstadisticasAsistencia(null);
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
    } catch (e) {
      setError(e.response?.data?.error || 'Error al cambiar de curso');
    }
  };

  const irARegistrarPago = (mes) => {
    navigate('/pagos', {
      state: {
        preset: {
          id_alumno: alumno.id_alumno,
          nombre: alumno.nombre,
          apellido: alumno.apellido,
          mes
        }
      }
    });
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return '—';
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  };

  const formatearMes = (mes) => {
    const [anio, m] = mes.split('-');
    return new Date(anio, m - 1, 1).toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  const formatearFechaCorta = (fecha) => {
    if (!fecha) return 'Nunca asistió';
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  };

  if (!alumno) return <p className="text-gray-500">Cargando...</p>;

  return (
    <div className="flex flex-col gap-4">
      {exito && <p className="text-green-600 bg-green-50 p-3 rounded">{exito}</p>}
      {error && <p className="text-red-500 bg-red-50 p-3 rounded">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── Columna izquierda: datos personales y curso ── */}
        <div className="bg-white shadow rounded p-6">
          <h1 className="text-2xl font-bold text-blue-800 mb-4">
            {alumno.nombre} {alumno.apellido}
          </h1>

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

        {/* ── Columna derecha: estado de pagos + asistencia ── */}
        <div className="bg-white shadow rounded p-6 h-fit">
          <p className="text-xl font-bold text-blue-800 mb-4">Estado de pagos</p>

          {!resumenPagos ? (
            <p className="text-gray-400 text-sm">
              {inscripcion ? 'Cargando información de pagos...' : 'Sin curso asignado, no hay información de pagos.'}
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-green-700">{resumenPagos.cuotas_pagadas}</p>
                  <p className="text-sm text-green-600 mt-1">Cuotas pagadas</p>
                </div>
                <div className={`rounded-lg p-4 text-center ${resumenPagos.al_dia ? 'bg-gray-50' : 'bg-red-50'}`}>
                  <p className={`text-3xl font-bold ${resumenPagos.al_dia ? 'text-gray-500' : 'text-red-700'}`}>
                    {resumenPagos.cuotas_adeudadas}
                  </p>
                  <p className={`text-sm mt-1 ${resumenPagos.al_dia ? 'text-gray-500' : 'text-red-600'}`}>Cuotas adeudadas</p>
                </div>
              </div>

              {resumenPagos.al_dia ? (
                <p className="bg-green-100 text-green-700 px-4 py-3 rounded-lg font-semibold text-center">
                  ✓ Al día con sus pagos
                </p>
              ) : (
                <>
                  <div className="bg-red-50 rounded-lg p-4 mb-4">
                    <p className="text-sm text-red-600 mb-1">Deuda total</p>
                    <p className="text-2xl font-bold text-red-700">
                      ${Number(resumenPagos.total_deuda).toLocaleString('es-AR')}
                    </p>
                  </div>

                  <p className="text-sm font-semibold mb-2">
                    Meses adeudados <span className="text-gray-400 font-normal">(click para registrar el pago)</span>
                  </p>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {resumenPagos.meses_adeudados.map(mes => (
                      <button key={mes}
                        onClick={() => irARegistrarPago(mes)}
                        className="bg-red-100 text-red-700 px-3 py-1.5 rounded-full text-sm font-medium hover:bg-red-600 hover:text-white transition-colors">
                        {formatearMes(mes)}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {resumenPagos.pagos_realizados?.length > 0 && (
                <div className="border-t pt-4">
                  <p className="text-sm font-semibold mb-2 text-gray-600">
                    Historial de meses pagados <span className="text-gray-400 font-normal">(click para ver comprobante)</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {resumenPagos.pagos_realizados.map(p => (
                      <button key={p.id_pago}
                        onClick={() => navigate(`/comprobante/${p.id_pago}`)}
                        className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm hover:bg-green-600 hover:text-white transition-colors">
                        {formatearMes(p.mes)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Asistencia al curso */}
          {estadisticasAsistencia && (
            <div className="border-t pt-4 mt-4">
              <p className="font-semibold mb-3">Asistencia al curso</p>

              {estadisticasAsistencia.clases_dictadas === 0 ? (
                <p className="text-gray-400 text-sm">Todavía no se cerró ninguna planilla de asistencia para este curso.</p>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div className="bg-blue-50 rounded-lg p-3 text-center">
                      <p className="text-xl font-bold text-blue-800">{estadisticasAsistencia.clases_dictadas}</p>
                      <p className="text-xs text-blue-600">Clases dictadas</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3 text-center">
                      <p className="text-xl font-bold text-green-700">{estadisticasAsistencia.clases_asistidas}</p>
                      <p className="text-xs text-green-600">Asistió</p>
                    </div>
                    <div className="bg-red-50 rounded-lg p-3 text-center">
                      <p className="text-xl font-bold text-red-700">{estadisticasAsistencia.clases_ausentes}</p>
                      <p className="text-xs text-red-600">Faltó</p>
                    </div>
                  </div>

                  <div className="mb-2">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">Porcentaje de asistencia</span>
                      <span className={`font-bold ${estadisticasAsistencia.porcentaje_asistencia >= 70 ? 'text-green-700' : 'text-red-700'}`}>
                        {estadisticasAsistencia.porcentaje_asistencia}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${estadisticasAsistencia.porcentaje_asistencia >= 70 ? 'bg-green-500' : 'bg-red-500'}`}
                        style={{ width: `${estadisticasAsistencia.porcentaje_asistencia}%` }}
                      ></div>
                    </div>
                  </div>

                  <p className="text-sm text-gray-500 mt-2">
                    Última clase a la que asistió: <span className="font-medium text-gray-700">{formatearFechaCorta(estadisticasAsistencia.ultima_asistencia)}</span>
                  </p>

                  {!resumenPagos?.al_dia && estadisticasAsistencia.porcentaje_asistencia < 50 && (
                    <p className="bg-yellow-50 text-yellow-700 text-sm px-3 py-2 rounded mt-3 font-medium">
                      ⚠ Este alumno debe cuotas y tiene baja asistencia. Podría evaluarse una baja.
                    </p>
                  )}
                </>
              )}
            </div>
          )}
          {asistenciaMensual.length > 0 && (
            <div className="border-t pt-4 mt-4">
              <p className="font-semibold mb-3">Asistencia por mes</p>
              <div className="flex flex-col gap-2">
                {asistenciaMensual.slice().reverse().map(m => {
                  const [anio, mm] = m.mes.split('-');
                  const etiqueta = new Date(anio, mm - 1, 1).toLocaleString('es-AR', { month: 'long', year: 'numeric' });
                  return (
                    <div key={m.mes} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-2">
                      <p className="text-sm capitalize">{etiqueta}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">{m.clases_asistidas}/{m.clases_dictadas} clases</span>
                        <span className={`text-xs px-2 py-1 rounded-full font-semibold ${m.porcentaje_asistencia >= 70 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {m.porcentaje_asistencia}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}