import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { usePaginacion } from '../hooks/usePaginacion';
import Paginacion from '../components/Paginacion';

export default function AlumnosInactivos() {
  const navigate = useNavigate();
  const [alumnos, setAlumnos] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api.get('/alumnos/inactivos').then(res => {
      setAlumnos(res.data);
      setCargando(false);
    });
  }, []);

  const filtrados = alumnos.filter(a => {
    const q = filtro.toLowerCase();
    return `${a.nombre} ${a.apellido}`.toLowerCase().includes(q) || (a.dni || '').includes(q);
  });

  const { pagina, setPagina, totalPaginas, itemsPagina } = usePaginacion(filtrados, 8);

  const handleFiltro = (v) => { setFiltro(v); setPagina(1); };

  const formatearFecha = (fecha) => {
    if (!fecha) return '';
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  };

  if (cargando) return <p className="text-gray-500">Cargando...</p>;

  return (
    <div className="flex flex-col gap-4">
      <button onClick={() => navigate('/alumnos')} className="text-sm text-blue-800 hover:underline w-fit">
        ← Volver a Inicio
      </button>
      <h1 className="text-2xl font-bold text-blue-800">Alumnos inactivos</h1>

      {alumnos.length === 0 ? (
        <p className="text-gray-400 text-sm">No hay alumnos inactivos.</p>
      ) : (
        <>
          <input className="border p-2 rounded w-full sm:w-80" placeholder="Filtrar por alumno o DNI"
            value={filtro} onChange={e => handleFiltro(e.target.value)} />

          <div className="flex flex-col gap-2">
            {itemsPagina.map(a => (
              <div key={a.id_alumno} onClick={() => navigate(`/alumnos/${a.id_alumno}`)}
                className="flex items-center gap-3 bg-white shadow rounded-lg p-3 cursor-pointer hover:shadow-md">
                <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                  {a.nombre[0]}{a.apellido[0]}
                </div>
                <div className="flex-1">
                  <p className="font-medium">{a.nombre} {a.apellido}</p>
                  <p className="text-sm text-gray-500">DNI {a.dni} — {a.curso}</p>
                  {a.motivo_baja && <p className="text-sm text-red-600 mt-0.5">Motivo: {a.motivo_baja}</p>}
                  {a.fecha_baja && <p className="text-xs text-gray-400 mt-0.5">Baja: {formatearFecha(a.fecha_baja)}</p>}
                </div>
                <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded font-semibold flex-shrink-0">inactivo</span>
              </div>
            ))}
          </div>

          <Paginacion pagina={pagina} totalPaginas={totalPaginas} onCambiar={setPagina}
            resumen={`${filtrados.length} ${filtrados.length === 1 ? 'alumno inactivo' : 'alumnos inactivos'}`} />
        </>
      )}
    </div>
  );
}
