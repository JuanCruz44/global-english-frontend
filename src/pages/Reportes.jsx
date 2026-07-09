import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { usePaginacion } from '../hooks/usePaginacion';
import Paginacion from '../components/Paginacion';

export default function Reportes() {
  const [pestana, setPestana] = useState('resumen');

  return (
    <div>
      <h1 className="text-2xl font-bold text-blue-800 mb-4">Reportes</h1>

      <div className="flex gap-2 mb-6 border-b">
        {[
          { id: 'resumen', label: 'Resumen del mes' },
          { id: 'ingresos', label: 'Ingresos' },
          { id: 'morosos', label: 'Morosos graves' }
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

      {pestana === 'resumen' && <ResumenMes />}
      {pestana === 'ingresos' && <Ingresos />}
      {pestana === 'morosos' && <MorososGraves />}
    </div>
  );
}

// ─── PESTAÑA 1: RESUMEN DEL MES ──────────────────────────────────────────────

function ResumenMes() {
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    api.get('/reportes/resumen-mes').then(res => setDatos(res.data));
  }, []);

  const formatearMes = (mes) => {
    if (!mes) return '';
    const [anio, m] = mes.split('-');
    return new Date(anio, m - 1, 1).toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  if (!datos) return <p className="text-gray-400">Cargando...</p>;

  return (
    <div className="flex flex-col gap-6">
      <p className="text-gray-500 capitalize">Período: <span className="font-semibold text-gray-700">{formatearMes(datos.mes)}</span></p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-lg p-5 text-center">
          <p className="text-3xl font-bold text-blue-800">{datos.total_inscripciones}</p>
          <p className="text-sm text-blue-600 mt-1">Alumnos activos</p>
        </div>
        <div className="bg-green-50 rounded-lg p-5 text-center">
          <p className="text-3xl font-bold text-green-700">{datos.alumnos_pagaron}</p>
          <p className="text-sm text-green-600 mt-1">Pagaron este mes</p>
        </div>
        <div className="bg-red-50 rounded-lg p-5 text-center">
          <p className="text-3xl font-bold text-red-700">{datos.alumnos_sin_pagar}</p>
          <p className="text-sm text-red-600 mt-1">Aún no pagaron</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white shadow rounded-lg p-5">
          <p className="text-sm text-gray-500 mb-1">Total recaudado este mes</p>
          <p className="text-3xl font-bold text-blue-800">
            ${datos.total_recaudado.toLocaleString('es-AR')}
          </p>
        </div>
        <div className="bg-white shadow rounded-lg p-5">
          <p className="text-sm text-gray-500 mb-1">Monto pendiente de cobrar</p>
          <p className="text-3xl font-bold text-red-600">
            ${datos.monto_pendiente.toLocaleString('es-AR')}
          </p>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-5">
        <div className="flex justify-between items-center mb-2">
          <p className="text-sm font-semibold text-gray-700">Porcentaje de cobranza del mes</p>
          <p className={`text-lg font-bold ${datos.porcentaje_cobranza >= 70 ? 'text-green-700' : 'text-red-700'}`}>
            {datos.porcentaje_cobranza}%
          </p>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all ${datos.porcentaje_cobranza >= 70 ? 'bg-green-500' : 'bg-red-500'}`}
            style={{ width: `${datos.porcentaje_cobranza}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">
          {datos.alumnos_pagaron} de {datos.total_inscripciones} alumnos pagaron este mes
        </p>
      </div>
    </div>
  );
}

// ─── PESTAÑA 2: INGRESOS ─────────────────────────────────────────────────────

function Ingresos() {
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    api.get('/reportes/ingresos').then(res => setDatos(res.data));
  }, []);

  const formatearMes = (mes) => {
    const [anio, m] = mes.split('-');
    return new Date(anio, m - 1, 1).toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  if (!datos) return <p className="text-gray-400">Cargando...</p>;

  const maxIngreso = datos.ingresos_mensuales.length > 0
    ? Math.max(...datos.ingresos_mensuales.map(m => m.total))
    : 1;

  const maxCurso = datos.ranking_cursos.length > 0
    ? Math.max(...datos.ranking_cursos.map(c => c.total))
    : 1;

  return (
    <div className="flex flex-col gap-8">

      <div>
        <p className="text-lg font-semibold mb-4">Ingresos por mes</p>
        {datos.ingresos_mensuales.length === 0 ? (
          <p className="text-gray-400 text-sm">No hay pagos registrados todavía.</p>
        ) : (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            {datos.ingresos_mensuales.map((m, i) => (
              <div key={m.mes} className={`flex items-center gap-4 px-5 py-3 ${i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                <p className="w-36 text-sm capitalize text-gray-700 flex-shrink-0">{formatearMes(m.mes)}</p>
                <div className="flex-1">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="h-2 rounded-full bg-blue-500"
                      style={{ width: `${(m.total / maxIngreso) * 100}%` }} />
                  </div>
                </div>
                <p className="text-sm font-semibold text-blue-800 w-28 text-right flex-shrink-0">
                  ${m.total.toLocaleString('es-AR')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="text-lg font-semibold mb-4">Ranking de cursos por ingreso total</p>
        {datos.ranking_cursos.length === 0 ? (
          <p className="text-gray-400 text-sm">No hay datos todavía.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {datos.ranking_cursos.map((c, i) => (
              <div key={c.nombre} className="bg-white shadow rounded-lg px-5 py-4 flex items-center gap-4">
                <span className={`text-2xl font-bold w-8 flex-shrink-0 ${i === 0 ? 'text-yellow-500' : i === 1 ? 'text-gray-400' : 'text-orange-400'}`}>
                  {i + 1}°
                </span>
                <div className="flex-1">
                  <p className="font-medium">{c.nombre}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div className="h-2 rounded-full bg-blue-500"
                      style={{ width: `${(c.total / maxCurso) * 100}%` }} />
                  </div>
                </div>
                <p className="text-sm font-bold text-blue-800 w-28 text-right flex-shrink-0">
                  ${c.total.toLocaleString('es-AR')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

// ─── PESTAÑA 3: MOROSOS GRAVES ───────────────────────────────────────────────

function MorososGraves() {
  const [morosos, setMorosos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [expandido, setExpandido] = useState(null);
  const [filtro, setFiltro] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/reportes/morosos-graves').then(res => {
      setMorosos(res.data);
      setCargando(false);
    });
  }, []);

  const morososFiltrados = morosos.filter(m => {
    const q = filtro.toLowerCase();
    return m.nombre.toLowerCase().includes(q) || m.dni.includes(q) || m.curso.toLowerCase().includes(q);
  });

  const { pagina, setPagina, totalPaginas, itemsPagina: morososPagina } = usePaginacion(morososFiltrados, 8);

  const handleFiltro = (valor) => {
    setFiltro(valor);
    setPagina(1);
    setExpandido(null);
  };

  const formatearMes = (mes) => {
    const [anio, m] = mes.split('-');
    return new Date(anio, m - 1, 1).toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  if (cargando) return <p className="text-gray-400">Cargando...</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-red-50 rounded-lg p-5 text-center">
          <p className="text-3xl font-bold text-red-700">{morosos.length}</p>
          <p className="text-sm text-red-600 mt-1">Alumnos con 3+ cuotas impagas</p>
        </div>
        <div className="bg-red-50 rounded-lg p-5 text-center">
          <p className="text-3xl font-bold text-red-700">
            {morosos.reduce((acc, m) => acc + m.cantidad_cuotas, 0)}
          </p>
          <p className="text-sm text-red-600 mt-1">Cuotas impagas en total</p>
        </div>
        <div className="bg-red-50 rounded-lg p-5 text-center">
          <p className="text-3xl font-bold text-red-700">
            ${morosos.reduce((acc, m) => acc + Number(m.total_deuda), 0).toLocaleString('es-AR')}
          </p>
          <p className="text-sm text-red-600 mt-1">Deuda total acumulada</p>
        </div>
      </div>

      {morosos.length === 0 ? (
        <div className="bg-green-50 rounded-lg p-6 text-center">
          <p className="text-green-700 font-semibold">No hay alumnos con 3 o más cuotas impagas</p>
        </div>
      ) : (
        <>
        <input className="border p-2 rounded w-80" placeholder="Filtrar por alumno, DNI o curso"
          value={filtro} onChange={e => handleFiltro(e.target.value)} />
        <div className="flex flex-col gap-2">
          {morososPagina.map(m => (
            <div key={m.id_alumno} className="bg-white shadow rounded-lg overflow-hidden">
              <div
                className="flex items-center gap-3 px-5 py-4 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandido(expandido === m.id_alumno ? null : m.id_alumno)}>
                <div className="w-10 h-10 rounded-full bg-red-100 text-red-700 flex items-center justify-content-center font-semibold text-sm flex-shrink-0 flex items-center justify-center">
                  {m.nombre.split(' ')[0][0]}{m.nombre.split(' ')[1]?.[0] || ''}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{m.nombre}</p>
                  <p className="text-sm text-gray-500">DNI {m.dni} — {m.curso}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
                    {m.cantidad_cuotas} cuotas
                  </span>
                  <p className="text-sm font-bold text-red-700 mt-1">
                    ${Number(m.total_deuda).toLocaleString('es-AR')}
                  </p>
                </div>
              </div>

              {expandido === m.id_alumno && (
                <div className="border-t bg-red-50 px-5 py-3">
                  <p className="text-sm font-semibold text-red-700 mb-2">Meses adeudados:</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {m.meses_impagos.map(mes => (
                      <span key={mes} className="bg-red-100 text-red-700 px-3 py-1 rounded text-sm">
                        {formatearMes(mes)}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => navigate(`/alumnos/${m.id_alumno}`)}
                    className="text-sm bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900">
                    Ver perfil del alumno
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        <Paginacion
          pagina={pagina}
          totalPaginas={totalPaginas}
          onCambiar={setPagina}
          resumen={`${morososFiltrados.length} ${morososFiltrados.length === 1 ? 'alumno' : 'alumnos'} con 3+ cuotas`}
        />
        </>
      )}
    </div>
  );
}