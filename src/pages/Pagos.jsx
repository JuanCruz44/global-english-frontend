import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Pagos() {
  const [pestana, setPestana] = useState('registrar');

  return (
    <div>
      <h1 className="text-2xl font-bold text-blue-800 mb-4">Pagos</h1>

      {/* Pestañas */}
      <div className="flex gap-2 mb-6 border-b">
        {[
          { id: 'registrar', label: 'Registrar pago' },
          { id: 'historial', label: 'Historial' },
          { id: 'morosidad', label: 'Control de morosidad' }
        ].map(p => (
          <button key={p.id} onClick={() => setPestana(p.id)}
            className={`px-4 py-2 font-semibold border-b-2 transition-colors ${
              pestana === p.id
                ? 'border-blue-800 text-blue-800'
                : 'border-transparent text-gray-500 hover:text-blue-800'
            }`}>
            {p.label}
          </button>
        ))}
      </div>

      {pestana === 'registrar' && <RegistrarPago />}
      {pestana === 'historial' && <HistorialPagos />}
      {pestana === 'morosidad' && <Morosidad />}
    </div>
  );
}

// ─── PESTAÑA 1: REGISTRAR PAGO ───────────────────────────────────────────────

function RegistrarPago() {
  const [busqueda, setBusqueda] = useState('');
  const [sugerencias, setSugerencias] = useState([]);
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState(null);
  const [inscripcion, setInscripcion] = useState(null);
  const [mesSeleccionado, setMesSeleccionado] = useState('');
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');
  const [mesesAdeudados, setMesesAdeudados] = useState([]);

  const formatearMes = (mes) => {
    const [anio, m] = mes.split('-');
    return new Date(anio, m - 1, 1).toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  const buscarAlumnos = async (valor) => {
    setBusqueda(valor);
    setAlumnoSeleccionado(null);
    setInscripcion(null);
    setError('');
    if (!valor.trim()) return setSugerencias([]);
    try {
      const res = await api.get(`/alumnos/buscar?q=${valor}`);
      setSugerencias(res.data);
    } catch { setSugerencias([]); }
  };

  const seleccionarAlumno = async (alumno) => {
    setAlumnoSeleccionado(alumno);
    setBusqueda(`${alumno.nombre} ${alumno.apellido}`);
    setSugerencias([]);
    setInscripcion(null);
    setMesesAdeudados([]);
    setMesSeleccionado('');
    setError('');
    try {
      const res = await api.get(`/inscripciones/alumno/${alumno.id_alumno}`);
      setInscripcion(res.data);
      const resMeses = await api.get(`/pagos/meses-adeudados/${res.data.id_inscripcion}`);
      setMesesAdeudados(resMeses.data);
    } catch (e) {
      setError(e.response?.data?.error || 'Este alumno no está inscripto en ningún curso');
    }
  };

  const handlePago = async () => {
    if (!alumnoSeleccionado || !inscripcion) return setError('Seleccioná un alumno primero');
    if (!mesSeleccionado) return setError('Seleccioná el mes correspondiente al pago');
    try {
      await api.post('/pagos', {
        id_inscripcion: inscripcion.id_inscripcion,
        mes_correspondiente: mesSeleccionado,
        monto: inscripcion.Curso.cuota_mensual,
      });
      setExito(`Pago de $${inscripcion.Curso.cuota_mensual} registrado para ${alumnoSeleccionado.nombre} ${alumnoSeleccionado.apellido} — ${formatearMes(mesSeleccionado)}`);
      setError('');

      // Saca el mes recién pagado de la lista, sin recargar todo
      const mesesRestantes = mesesAdeudados.filter(m => m !== mesSeleccionado);
      setMesesAdeudados(mesesRestantes);
      setMesSeleccionado('');

      if (mesesRestantes.length === 0) {
        setAlumnoSeleccionado(null);
        setInscripcion(null);
        setBusqueda('');
      }

      setTimeout(() => setExito(''), 5000);
    } catch {
      setError('Error al registrar el pago');
    }
  };

  const listo = alumnoSeleccionado && inscripcion && mesSeleccionado && mesesAdeudados.length > 0;

  return (
    <div className="max-w-lg bg-white shadow rounded p-6">
      {exito && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{exito}</p>}
      {error && <p className="text-red-500 bg-red-50 p-3 rounded mb-4">{error}</p>}

      <div className="relative mb-4">
        <label className="block text-sm font-semibold mb-1">Buscar alumno</label>
        <input className="w-full border p-2 rounded" placeholder="Nombre o DNI"
          value={busqueda} onChange={e => buscarAlumnos(e.target.value)} />
        {sugerencias.length > 0 && (
          <ul className="absolute z-10 w-full bg-white border rounded shadow mt-1 max-h-48 overflow-y-auto">
            {sugerencias.map(a => (
              <li key={a.id_alumno} onClick={() => seleccionarAlumno(a)}
                className="p-3 hover:bg-blue-50 cursor-pointer border-b">
                {a.nombre} {a.apellido} — DNI: {a.dni}
              </li>
            ))}
          </ul>
        )}
      </div>

      {alumnoSeleccionado && inscripcion && (
        <>
          <div className="bg-gray-50 border rounded p-4 mb-4 flex flex-col gap-2">
            <p><span className="font-semibold">Alumno:</span> {alumnoSeleccionado.nombre} {alumnoSeleccionado.apellido}</p>
            <p><span className="font-semibold">Curso:</span> {inscripcion.Curso.nombre}</p>
            <p><span className="font-semibold">Monto a cobrar:</span>
              <span className="text-blue-800 font-bold text-lg ml-2">${inscripcion.Curso.cuota_mensual}</span>
            </p>
          </div>
         <div className="mb-6">
            <label className="block text-sm font-semibold mb-1">Mes correspondiente</label>
            {mesesAdeudados.length === 0 ? (
              <p className="text-green-600 bg-green-50 p-3 rounded text-sm">
                Este alumno no tiene cuotas pendientes 🎉
              </p>
            ) : (
              <select className="w-full border p-2 rounded" value={mesSeleccionado}
                onChange={e => setMesSeleccionado(e.target.value)}>
                <option value="">Seleccioná el mes</option>
                {mesesAdeudados.map(m => (
                  <option key={m} value={m}>{formatearMes(m)}</option>
                ))}
              </select>
            )}
          </div>
        </>
      )}

      <button onClick={handlePago} disabled={!listo}
        className={`w-full py-2 rounded text-white font-semibold ${listo ? 'bg-blue-800 hover:bg-blue-900' : 'bg-gray-300 cursor-not-allowed'}`}>
        Registrar pago
      </button>
    </div>
  );
}

// ─── PESTAÑA 2: HISTORIAL ────────────────────────────────────────────────────

function HistorialPagos() {
  const [pagos, setPagos] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api.get('/pagos/historial').then(res => {
      setPagos(res.data);
      setCargando(false);
    });
  }, []);

  const pagosFiltrados = pagos.filter(p => {
    const nombre = `${p.Inscripcion?.Alumno?.nombre} ${p.Inscripcion?.Alumno?.apellido}`.toLowerCase();
    const dni = p.Inscripcion?.Alumno?.dni || '';
    const curso = p.Inscripcion?.Curso?.nombre?.toLowerCase() || '';
    const q = filtro.toLowerCase();
    return nombre.includes(q) || dni.includes(q) || curso.includes(q);
  });

  const formatearFecha = (fecha) => {
    if (!fecha) return '—';
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  };

  const formatearMes = (mes) => {
    if (!mes) return '—';
    const [anio, m] = mes.split('-');
    const fecha = new Date(anio, m - 1, 1);
    return fecha.toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  if (cargando) return <p className="text-gray-500">Cargando historial...</p>;

  return (
    <div>
      <div className="mb-4">
        <input className="border p-2 rounded w-80" placeholder="Filtrar por alumno, DNI o curso"
          value={filtro} onChange={e => setFiltro(e.target.value)} />
      </div>

      <div className="bg-white shadow rounded overflow-hidden">
        <table className="w-full border-collapse">
          <thead className="bg-blue-800 text-white">
            <tr>
              <th className="p-3 text-left">Alumno</th>
              <th className="p-3 text-left">DNI</th>
              <th className="p-3 text-left">Curso</th>
              <th className="p-3 text-left">Mes</th>
              <th className="p-3 text-left">Monto</th>
              <th className="p-3 text-left">Fecha de pago</th>
            </tr>
          </thead>
          <tbody>
            {pagosFiltrados.length === 0 ? (
              <tr><td colSpan={6} className="p-4 text-center text-gray-400">No hay pagos registrados</td></tr>
            ) : pagosFiltrados.map(p => (
              <tr key={p.id_pago} className="border-b hover:bg-gray-50">
                <td className="p-3">{p.Inscripcion?.Alumno?.nombre} {p.Inscripcion?.Alumno?.apellido}</td>
                <td className="p-3">{p.Inscripcion?.Alumno?.dni}</td>
                <td className="p-3">{p.Inscripcion?.Curso?.nombre}</td>
                <td className="p-3">{formatearMes(p.mes_correspondiente)}</td>
                <td className="p-3 font-semibold">${p.monto}</td>
                <td className="p-3">{formatearFecha(p.fecha_pago)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-sm text-gray-400 mt-3">{pagosFiltrados.length} registros</p>
    </div>
  );
}

// ─── PESTAÑA 3: MOROSIDAD ────────────────────────────────────────────────────

function Morosidad() {
  const [deudores, setDeudores] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [expandido, setExpandido] = useState(null);
  const [cargando, setCargando] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/pagos/morosidad').then(res => {
      setDeudores(res.data);
      setCargando(false);
    });
  }, []);

  const deudoresFiltrados = deudores.filter(d => {
    const q = filtro.toLowerCase();
    return d.nombre.toLowerCase().includes(q) || d.dni.includes(q) || d.curso.toLowerCase().includes(q);
  });

  const formatearMes = (mes) => {
    const [anio, m] = mes.split('-');
    const fecha = new Date(anio, m - 1, 1);
    return fecha.toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  const totalDeuda = deudoresFiltrados.reduce((acc, d) => acc + Number(d.total_deuda), 0);

  if (cargando) return <p className="text-gray-500">Calculando morosidad...</p>;

  return (
    <div>
      {/* Resumen */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-red-50 border border-red-200 rounded p-4 text-center">
          <p className="text-3xl font-bold text-red-600">{deudores.length}</p>
          <p className="text-sm text-red-500 mt-1">Alumnos con deuda</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded p-4 text-center">
          <p className="text-3xl font-bold text-yellow-600">
            {deudores.reduce((acc, d) => acc + d.cantidad_cuotas, 0)}
          </p>
          <p className="text-sm text-yellow-500 mt-1">Cuotas impagas en total</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded p-4 text-center">
          <p className="text-3xl font-bold text-blue-800">
            ${deudores.reduce((acc, d) => acc + Number(d.total_deuda), 0).toLocaleString('es-AR')}
          </p>
          <p className="text-sm text-blue-500 mt-1">Deuda total institucional</p>
        </div>
      </div>

      <div className="mb-4">
        <input className="border p-2 rounded w-80" placeholder="Filtrar por alumno, DNI o curso"
          value={filtro} onChange={e => setFiltro(e.target.value)} />
      </div>

      <div className="bg-white shadow rounded overflow-hidden">
        <table className="w-full border-collapse">
          <thead className="bg-blue-800 text-white">
            <tr>
              <th className="p-3 text-left">Alumno</th>
              <th className="p-3 text-left">DNI</th>
              <th className="p-3 text-left">Curso</th>
              <th className="p-3 text-center">Cuotas impagas</th>
              <th className="p-3 text-right">Total deuda</th>
              <th className="p-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {deudoresFiltrados.length === 0 ? (
              <tr><td colSpan={6} className="p-4 text-center text-gray-400">No hay alumnos con deuda</td></tr>
            ) : deudoresFiltrados.map(d => (
              <>
                <tr key={d.id_alumno}
                  className="border-b hover:bg-gray-50 cursor-pointer"
                  onClick={() => setExpandido(expandido === d.id_alumno ? null : d.id_alumno)}>
                  <td className="p-3 font-semibold">{d.nombre}</td>
                  <td className="p-3">{d.dni}</td>
                  <td className="p-3">{d.curso}</td>
                  <td className="p-3 text-center">
                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded font-semibold">
                      {d.cantidad_cuotas}
                    </span>
                  </td>
                  <td className="p-3 text-right font-bold text-red-600">
                    ${Number(d.total_deuda).toLocaleString('es-AR')}
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={e => { e.stopPropagation(); navigate(`/alumnos/${d.id_alumno}`); }}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded text-sm hover:bg-blue-200">
                      Ver perfil
                    </button>
                  </td>
                </tr>
                {/* Detalle de meses impagos */}
                {expandido === d.id_alumno && (
                  <tr key={`detalle-${d.id_alumno}`} className="bg-red-50">
                    <td colSpan={6} className="px-6 py-3">
                      <p className="text-sm font-semibold text-red-700 mb-2">Meses adeudados:</p>
                      <div className="flex flex-wrap gap-2">
                        {d.meses_impagos.map(mes => (
                          <span key={mes} className="bg-red-100 text-red-700 px-3 py-1 rounded text-sm">
                            {formatearMes(mes)}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>

      {deudoresFiltrados.length > 0 && (
        <p className="text-sm text-gray-400 mt-3">
          {deudoresFiltrados.length} alumnos con deuda — Total visible: ${totalDeuda.toLocaleString('es-AR')}
        </p>
      )}
    </div>
  );
}