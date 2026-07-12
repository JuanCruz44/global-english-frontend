import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { validarNombre, validarDni, validarEmail, validarTelefono, soloDigitos } from '../utils/validaciones';
import { useConfirm } from '../components/ConfirmProvider';

export default function AlumnoPerfil() {
  const { id } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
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
  const [mesesPagoSel, setMesesPagoSel] = useState([]);
  const [erroresEdit, setErroresEdit] = useState({});
  const [dandoBaja, setDandoBaja] = useState(false);
  const [motivoBaja, setMotivoBaja] = useState('');

  useEffect(() => {
    cargarDatos();
    api.get('/cursos').then(res => setCursos(res.data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const handleChange = e => {
    let { name, value } = e.target;
    if (name === 'dni' || name === 'telefono') value = soloDigitos(value);
    setForm({ ...form, [name]: value });
  };

  const handleGuardar = async () => {
    const nuevosErrores = {
      nombre: validarNombre(form.nombre, 'nombre'),
      apellido: validarNombre(form.apellido, 'apellido'),
      dni: validarDni(form.dni),
      email: validarEmail(form.email),
      telefono: validarTelefono(form.telefono)
    };
    setErroresEdit(nuevosErrores);
    if (Object.values(nuevosErrores).some(Boolean)) {
      setError('Revisá los campos marcados en rojo');
      return;
    }
    try {
      await api.put(`/alumnos/${id}`, form);
      setAlumno(form);
      setEditando(false);
      setError('');
      setErroresEdit({});
      setExito('Alumno actualizado correctamente');
      setTimeout(() => setExito(''), 3000);
    } catch {
      setError('Error al actualizar el alumno');
    }
  };

  const handleCambiarCurso = async () => {
    if (!nuevoCurso || String(nuevoCurso) === String(inscripcion?.id_curso)) {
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

  const handleEliminar = async () => {
    const ok = await confirm({
      titulo: 'Eliminar alumno',
      mensaje: 'Se eliminará al alumno de forma permanente, junto con sus inscripciones, pagos y asistencias. Esta acción no se puede deshacer.',
      textoConfirmar: 'Eliminar'
    });
    if (!ok) return;
    try {
      await api.delete(`/alumnos/${id}/permanente`);
      navigate('/alumnos');
    } catch {
      setError('Error al eliminar el alumno. Verificá que no tenga inscripciones asociadas.');
    }
  };

  const handleDarBaja = async () => {
    if (!motivoBaja.trim()) {
      setError('Escribí el motivo de la baja');
      return;
    }
    try {
      await api.put(`/alumnos/${id}/baja`, { motivo_baja: motivoBaja.trim() });
      setDandoBaja(false);
      setMotivoBaja('');
      setError('');
      cargarDatos();
      setExito('Alumno dado de baja correctamente');
      setTimeout(() => setExito(''), 3000);
    } catch {
      setError('Error al dar de baja al alumno');
    }
  };

  const handleReactivar = async () => {
    const ok = await confirm({
      titulo: 'Reactivar alumno',
      mensaje: 'El alumno volverá a estado activo y aparecerá de nuevo en la lista de su curso.',
      textoConfirmar: 'Reactivar',
      peligro: false
    });
    if (!ok) return;
    try {
      await api.put(`/alumnos/${id}/reactivar`);
      cargarDatos();
      setExito('Alumno reactivado correctamente');
      setTimeout(() => setExito(''), 3000);
    } catch {
      setError('Error al reactivar al alumno');
    }
  };

  const toggleMesPago = (mes) => {
    setMesesPagoSel(prev =>
      prev.includes(mes) ? prev.filter(m => m !== mes) : [...prev, mes]
    );
  };

  // Agrupa los pagos que se registraron juntos (misma fecha y quien pagó)
  const agruparPagos = (pagos) => {
    const grupos = [];
    const indicePorClave = {};
    pagos.forEach(p => {
      const clave = `${p.fecha_pago}|${p.pagado_por || ''}`;
      if (indicePorClave[clave] === undefined) {
        indicePorClave[clave] = grupos.length;
        grupos.push({ ids: [], meses: [] });
      }
      const g = grupos[indicePorClave[clave]];
      g.ids.push(p.id_pago);
      g.meses.push(p.mes);
    });
    return grupos;
  };

  const irARegistrarPago = (meses) => {
    navigate('/pagos', {
      state: {
        preset: {
          id_alumno: alumno.id_alumno,
          nombre: alumno.nombre,
          apellido: alumno.apellido,
          meses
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
      <button onClick={() => navigate(-1)} className="text-sm text-blue-800 hover:underline w-fit">
        ← Volver
      </button>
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

              {alumno.estado === 'inactivo' && (
                <div className="bg-red-50 border border-red-200 rounded p-3">
                  <p className="text-sm font-semibold text-red-700 mb-1">Motivo de la baja</p>
                  <p className="text-sm text-gray-700">{alumno.motivo_baja || 'Sin motivo especificado'}</p>
                  {alumno.fecha_baja && (
                    <p className="text-xs text-gray-500 mt-2">Fecha de baja: {formatearFecha(alumno.fecha_baja)}</p>
                  )}
                </div>
              )}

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

              <div className="flex flex-wrap gap-3 mt-4">
                <button onClick={() => setEditando(true)}
                  className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900">
                  Editar datos
                </button>
                {alumno.estado === 'activo' ? (
                  <button onClick={() => { setDandoBaja(true); setMotivoBaja(''); setError(''); }}
                    className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600">
                    Dar de baja
                  </button>
                ) : (
                  <button onClick={handleReactivar}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                    Reactivar
                  </button>
                )}
                <button onClick={handleEliminar}
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
                  Eliminar alumno
                </button>
              </div>

              {dandoBaja && (
                <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded p-3 flex flex-col gap-2">
                  <label className="text-sm font-semibold">Motivo de la baja</label>
                  <textarea value={motivoBaja} onChange={e => setMotivoBaja(e.target.value)}
                    placeholder="Ej: dejó de venir a clases, se graduó, deuda impaga..."
                    className="border p-2 rounded text-sm" rows={2} />
                  <div className="flex gap-2">
                    <button onClick={handleDarBaja}
                      className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 text-sm">
                      Confirmar baja
                    </button>
                    <button onClick={() => { setDandoBaja(false); setError(''); }}
                      className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300 text-sm">
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Nombre</label>
                <input name="nombre" value={form.nombre || ''}
                  className={`w-full border p-2 rounded ${erroresEdit.nombre ? 'border-red-500' : ''}`} onChange={handleChange} />
                {erroresEdit.nombre && <p className="text-red-500 text-xs mt-1">{erroresEdit.nombre}</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Apellido</label>
                <input name="apellido" value={form.apellido || ''}
                  className={`w-full border p-2 rounded ${erroresEdit.apellido ? 'border-red-500' : ''}`} onChange={handleChange} />
                {erroresEdit.apellido && <p className="text-red-500 text-xs mt-1">{erroresEdit.apellido}</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">DNI</label>
                <input name="dni" value={form.dni || ''} inputMode="numeric"
                  className={`w-full border p-2 rounded ${erroresEdit.dni ? 'border-red-500' : ''}`} onChange={handleChange} />
                {erroresEdit.dni && <p className="text-red-500 text-xs mt-1">{erroresEdit.dni}</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Email <span className="text-gray-400 font-normal">(opcional)</span></label>
                <input name="email" value={form.email || ''}
                  className={`w-full border p-2 rounded ${erroresEdit.email ? 'border-red-500' : ''}`} onChange={handleChange} />
                {erroresEdit.email && <p className="text-red-500 text-xs mt-1">{erroresEdit.email}</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Teléfono <span className="text-gray-400 font-normal">(opcional)</span></label>
                <input name="telefono" value={form.telefono || ''} inputMode="numeric"
                  className={`w-full border p-2 rounded ${erroresEdit.telefono ? 'border-red-500' : ''}`} onChange={handleChange} />
                {erroresEdit.telefono && <p className="text-red-500 text-xs mt-1">{erroresEdit.telefono}</p>}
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
              <div className={`grid ${alumno.estado === 'activo' ? 'grid-cols-2' : 'grid-cols-1'} gap-3 mb-4`}>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <p className="text-3xl font-bold text-green-700">{resumenPagos.cuotas_pagadas}</p>
                  <p className="text-sm text-green-600 mt-1">Cuotas pagadas</p>
                </div>
                {alumno.estado === 'activo' && (
                  <div className={`rounded-lg p-4 text-center ${resumenPagos.al_dia ? 'bg-gray-50' : 'bg-red-50'}`}>
                    <p className={`text-3xl font-bold ${resumenPagos.al_dia ? 'text-gray-500' : 'text-red-700'}`}>
                      {resumenPagos.cuotas_adeudadas}
                    </p>
                    <p className={`text-sm mt-1 ${resumenPagos.al_dia ? 'text-gray-500' : 'text-red-600'}`}>Cuotas adeudadas</p>
                  </div>
                )}
              </div>

              {alumno.estado !== 'activo' ? (
                <p className="bg-gray-100 text-gray-600 px-4 py-3 rounded-lg text-sm text-center">
                  Alumno inactivo — no se registran nuevas deudas.
                </p>
              ) : resumenPagos.al_dia ? (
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
                    Meses adeudados <span className="text-gray-400 font-normal">(seleccioná los que quieras cobrar)</span>
                  </p>
                  <div className="flex flex-col gap-1 mb-3">
                    {resumenPagos.meses_adeudados.map(mes => (
                      <label key={mes}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 cursor-pointer">
                        <input type="checkbox"
                          checked={mesesPagoSel.includes(mes)}
                          onChange={() => toggleMesPago(mes)} />
                        <span className="text-red-700 text-sm font-medium capitalize flex-1">{formatearMes(mes)}</span>
                        <span className="text-red-600 text-sm">${Number(resumenPagos.cuota_mensual).toLocaleString('es-AR')}</span>
                      </label>
                    ))}
                  </div>
                  <button
                    onClick={() => irARegistrarPago(mesesPagoSel)}
                    disabled={mesesPagoSel.length === 0}
                    className={`w-full py-2 rounded font-semibold mb-6 text-white ${mesesPagoSel.length > 0 ? 'bg-blue-800 hover:bg-blue-900' : 'bg-gray-300 cursor-not-allowed'}`}>
                    {mesesPagoSel.length === 0
                      ? 'Registrar pago'
                      : `Registrar pago de ${mesesPagoSel.length} ${mesesPagoSel.length === 1 ? 'cuota' : 'cuotas'} — $${(mesesPagoSel.length * Number(resumenPagos.cuota_mensual)).toLocaleString('es-AR')}`}
                  </button>
                </>
              )}

              {resumenPagos.pagos_realizados?.length > 0 && (
                <div className="border-t pt-4">
                  <p className="text-sm font-semibold mb-2 text-gray-600">
                    Historial de meses pagados <span className="text-gray-400 font-normal">(click para ver comprobante)</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {agruparPagos(resumenPagos.pagos_realizados).map(g => (
                      <button key={g.ids.join('-')}
                        title={g.meses.map(formatearMes).join(', ')}
                        onClick={() => navigate(`/comprobante/${g.ids.join(',')}`)}
                        className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm hover:bg-green-600 hover:text-white transition-colors capitalize">
                        {g.meses.length === 1
                          ? formatearMes(g.meses[0])
                          : `${formatearMes(g.meses[0])} + ${g.meses.length - 1} más`}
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