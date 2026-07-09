import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { usePaginacion } from '../hooks/usePaginacion';
import Paginacion from '../components/Paginacion';

export default function HistorialCurso() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [curso, setCurso] = useState(null);
  const [alumnos, setAlumnos] = useState([]);
  const [filtro, setFiltro] = useState('');

  useEffect(() => {
    api.get(`/cursos/${id}`).then(res => setCurso(res.data));
    api.get(`/pagos/historial/${id}`).then(res => setAlumnos(res.data));
  }, [id]);

  const alumnosFiltrados = alumnos.filter(a => {
    const q = filtro.toLowerCase();
    return `${a.nombre} ${a.apellido}`.toLowerCase().includes(q) || (a.dni || '').includes(q);
  });

  const { pagina, setPagina, totalPaginas, itemsPagina: alumnosPagina } = usePaginacion(alumnosFiltrados, 8);

  const handleFiltro = (valor) => {
    setFiltro(valor);
    setPagina(1);
  };

  const Avatar = ({ nombre, apellido, alDia }) => (
    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 ${alDia ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
      {nombre[0]}{apellido[0]}
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <button onClick={() => navigate('/pagos')} className="text-sm text-blue-800 hover:underline w-fit">
        ← Volver a Pagos
      </button>

      <h1 className="text-2xl font-bold text-blue-800">
        Historial de pagos — {curso?.nombre || 'Curso'}
      </h1>

      {alumnos.length === 0 ? (
        <p className="text-gray-400 text-sm">No hay alumnos inscriptos en este curso.</p>
      ) : (
        <>
          <input className="border p-2 rounded w-80" placeholder="Filtrar por alumno o DNI"
            value={filtro} onChange={e => handleFiltro(e.target.value)} />

          <div className="flex flex-col gap-2">
            {alumnosPagina.map(a => (
              <div key={a.id_alumno}
                onClick={() => navigate(`/alumnos/${a.id_alumno}`)}
                className="flex items-center gap-3 bg-white shadow rounded-lg p-3 cursor-pointer hover:shadow-md">
                <Avatar nombre={a.nombre} apellido={a.apellido} alDia={a.al_dia} />
                <div className="flex-1">
                  <p className="font-medium">{a.nombre} {a.apellido}</p>
                  <p className="text-sm text-gray-500">
                    {a.cuotas_pagadas} {a.cuotas_pagadas === 1 ? 'cuota pagada' : 'cuotas pagadas'}
                  </p>
                </div>
                {a.al_dia ? (
                  <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded font-semibold">Al día</span>
                ) : (
                  <span className="bg-red-100 text-red-700 text-xs px-3 py-1 rounded font-semibold">
                    Debe {a.cuotas_adeudadas} {a.cuotas_adeudadas === 1 ? 'cuota' : 'cuotas'}
                  </span>
                )}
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
  );
}