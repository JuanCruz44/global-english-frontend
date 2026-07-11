import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { usePaginacion } from '../hooks/usePaginacion';
import Paginacion from '../components/Paginacion';

export default function Pagos() {
  const location = useLocation();
  const navigate = useNavigate();
  const [pestana, setPestana] = useState('registrar');
  const preset = location.state?.preset || null;

  useEffect(() => {
    if (preset) {
      setPestana('registrar');
      // Limpia el state para que un refresh no vuelva a precargar
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-blue-800 mb-4">Pagos</h1>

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

      {pestana === 'registrar' && <RegistrarPago preset={preset} />}
      {pestana === 'historial' && <HistorialPagos />}
      {pestana === 'morosidad' && <Morosidad />}
    </div>
  );
}

// ─── PESTAÑA 1: REGISTRAR PAGO ───────────────────────────────────────────────

function RegistrarPago({ preset }) {
  const [busqueda, setBusqueda] = useState('');
  const [sugerencias, setSugerencias] = useState([]);
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState(null);
  const [inscripcion, setInscripcion] = useState(null);
  const [mesesSeleccionados, setMesesSeleccionados] = useState([]);
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');
  const [mesesAdeudados, setMesesAdeudados] = useState([]);
  const [pagadoPor, setPagadoPor] = useState('');
  const navigate = useNavigate();

  const formatearMes = (mes) => {
    const [anio, m] = mes.split('-');
    return new Date(anio, m - 1, 1).toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  const toggleMes = (mes) => {
    setMesesSeleccionados(prev =>
      prev.includes(mes) ? prev.filter(m => m !== mes) : [...prev, mes]
    );
  };

  const toggleTodos = () => {
    setMesesSeleccionados(prev =>
      prev.length === mesesAdeudados.length ? [] : [...mesesAdeudados]
    );
  };

  const seleccionarAlumno = async (alumno) => {
    setAlumnoSeleccionado(alumno);
    setBusqueda(`${alumno.nombre} ${alumno.apellido}`);
    setSugerencias([]);
    setInscripcion(null);
    setMesesAdeudados([]);
    setMesesSeleccionados([]);
    setError('');
    try {
      const res = await api.get(`/inscripciones/alumno/${alumno.id_alumno}`);
      setInscripcion(res.data);
      const resMeses = await api.get(`/pagos/meses-adeudados/${res.data.id_inscripcion}`);
      setMesesAdeudados(resMeses.data);
      return resMeses.data;
    } catch (e) {
      setError(e.response?.data?.error || 'Este alumno no está inscripto en ningún curso');
      return [];
    }
  };

  // Si viene un preset (desde el perfil del alumno), precargar todo automáticamente
  useEffect(() => {
    if (preset) {
      seleccionarAlumno({ id_alumno: preset.id_alumno, nombre: preset.nombre, apellido: preset.apellido })
        .then((meses) => {
          const presetMeses = preset.meses || (preset.mes ? [preset.mes] : []);
          setMesesSeleccionados(presetMeses.filter(m => meses.includes(m)));
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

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

  const handlePago = async () => {
    if (!alumnoSeleccionado || !inscripcion) return setError('Seleccioná un alumno primero');
    if (mesesSeleccionados.length === 0) return setError('Seleccioná al menos un mes a pagar');
    try {
      // Se registran en el mismo orden cronológico que figuran adeudados
      const mesesOrdenados = mesesAdeudados.filter(m => mesesSeleccionados.includes(m));
      const res = await api.post('/pagos/lote', {
        id_inscripcion: inscripcion.id_inscripcion,
        meses: mesesOrdenados,
        monto: inscripcion.Curso.cuota_mensual,
        pagado_por: pagadoPor || null
      });
      navigate(`/comprobante/${res.data.ids.join(',')}`);
    } catch {
      setError('Error al registrar el pago');
    }
  };

  const cuota = Number(inscripcion?.Curso.cuota_mensual || 0);
  const totalACobrar = mesesSeleccionados.length * cuota;
  const listo = alumnoSeleccionado && inscripcion && mesesSeleccionados.length > 0;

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
            <p><span className="font-semibold">Cuota mensual:</span>
              <span className="text-gray-700 ml-2">${cuota.toLocaleString('es-AR')}</span>
            </p>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-1">¿Quién realiza el pago? <span className="text-gray-400 font-normal">(opcional)</span></label>
            <input
              className="w-full border p-2 rounded"
              placeholder="Nombre de quien abona la cuota"
              value={pagadoPor}
              onChange={e => setPagadoPor(e.target.value)}
            />
          </div>
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-semibold">Meses a pagar</label>
              {mesesAdeudados.length > 1 && (
                <button type="button" onClick={toggleTodos}
                  className="text-xs text-blue-700 hover:underline">
                  {mesesSeleccionados.length === mesesAdeudados.length ? 'Deseleccionar todos' : 'Seleccionar todos'}
                </button>
              )}
            </div>
            {mesesAdeudados.length === 0 ? (
              <p className="text-green-600 bg-green-50 p-3 rounded text-sm">
                Este alumno no tiene cuotas pendientes 🎉
              </p>
            ) : (
              <div className="flex flex-col gap-1 border rounded p-2 max-h-60 overflow-y-auto">
                {mesesAdeudados.map(m => (
                  <label key={m}
                    className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-blue-50 cursor-pointer">
                    <input type="checkbox"
                      checked={mesesSeleccionados.includes(m)}
                      onChange={() => toggleMes(m)} />
                    <span className="capitalize flex-1">{formatearMes(m)}</span>
                    <span className="text-sm text-gray-500">${cuota.toLocaleString('es-AR')}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {mesesSeleccionados.length > 0 && (
            <div className="bg-blue-50 rounded-lg p-4 mb-4 flex justify-between items-center">
              <span className="text-blue-700 text-sm">
                Total a cobrar ({mesesSeleccionados.length} {mesesSeleccionados.length === 1 ? 'cuota' : 'cuotas'})
              </span>
              <span className="text-blue-800 font-bold text-2xl">${totalACobrar.toLocaleString('es-AR')}</span>
            </div>
          )}
        </>
      )}

      <button onClick={handlePago} disabled={!listo}
        className={`w-full py-2 rounded text-white font-semibold ${listo ? 'bg-blue-800 hover:bg-blue-900' : 'bg-gray-300 cursor-not-allowed'}`}>
        {mesesSeleccionados.length > 1 ? `Registrar pago de ${mesesSeleccionados.length} cuotas` : 'Registrar pago'}
      </button>
    </div>
  );
}

// ─── PESTAÑA 2: HISTORIAL ────────────────────────────────────────────────────

function HistorialPagos() {
  const [cursos, setCursos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/cursos').then(res => setCursos(res.data));
  }, []);

  return (
    <div>
      <p className="text-gray-500 mb-4">Seleccioná un curso para ver el historial de pagos de sus alumnos</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {cursos.map(c => (
          <div key={c.id_curso}
            onClick={() => navigate(`/pagos/historial/${c.id_curso}`)}
            className="bg-white shadow rounded-lg p-4 cursor-pointer hover:shadow-md flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-blue-800 text-xl">📘</span>
              <span className="text-xs text-gray-500">{c.cantidad_alumnos} alumnos</span>
            </div>
            <div>
              <p className="font-medium">{c.nombre}</p>
              <p className="text-sm text-gray-500">{c.nivel}</p>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className={`w-2 h-2 rounded-full ${c.alumnos_con_deuda > 0 ? 'bg-red-500' : 'bg-green-500'}`}></span>
              <span className={`text-xs ${c.alumnos_con_deuda > 0 ? 'text-red-600' : 'text-gray-500'}`}>
                {c.alumnos_con_deuda > 0 ? `${c.alumnos_con_deuda} con deuda` : 'Todos al día'}
              </span>
            </div>
          </div>
        ))}
      </div>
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

  const { pagina, setPagina, totalPaginas, itemsPagina: deudoresPagina } = usePaginacion(deudoresFiltrados, 8);

  // Vuelve a la primera página cada vez que cambia el filtro
  const handleFiltro = (valor) => {
    setFiltro(valor);
    setPagina(1);
    setExpandido(null);
  };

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
          value={filtro} onChange={e => handleFiltro(e.target.value)} />
      </div>

      <div className="bg-white shadow rounded overflow-x-auto">
        <table className="w-full border-collapse text-sm min-w-[640px]">
          <thead className="bg-blue-800 text-white">
            <tr>
              <th className="px-3 py-2 text-left">Alumno</th>
              <th className="px-3 py-2 text-left">DNI</th>
              <th className="px-3 py-2 text-left">Curso</th>
              <th className="px-3 py-2 text-center">Cuotas</th>
              <th className="px-3 py-2 text-right">Total deuda</th>
              <th className="px-3 py-2 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {deudoresFiltrados.length === 0 ? (
              <tr><td colSpan={6} className="p-4 text-center text-gray-400">No hay alumnos con deuda</td></tr>
            ) : deudoresPagina.map(d => (
              <>
                <tr key={d.id_alumno}
                  className="border-b hover:bg-gray-50 cursor-pointer"
                  onClick={() => setExpandido(expandido === d.id_alumno ? null : d.id_alumno)}>
                  <td className="px-3 py-2 font-semibold">{d.nombre}</td>
                  <td className="px-3 py-2 text-gray-600">{d.dni}</td>
                  <td className="px-3 py-2 text-gray-600">{d.curso}</td>
                  <td className="px-3 py-2 text-center">
                    <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded font-semibold">
                      {d.cantidad_cuotas}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-bold text-red-600">
                    ${Number(d.total_deuda).toLocaleString('es-AR')}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <button
                      onClick={e => { e.stopPropagation(); navigate(`/alumnos/${d.id_alumno}`); }}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded text-xs hover:bg-blue-200">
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
        <Paginacion
          pagina={pagina}
          totalPaginas={totalPaginas}
          onCambiar={setPagina}
          resumen={`${deudoresFiltrados.length} alumnos con deuda — Total: $${totalDeuda.toLocaleString('es-AR')}`}
        />
      )}
    </div>
  );
}