import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { usePaginacion } from '../hooks/usePaginacion';
import Paginacion from '../components/Paginacion';

export default function PlanillasCurso() {
  const { id_curso } = useParams();
  const navigate = useNavigate();
  const [meses, setMeses] = useState([]);
  const [curso, setCurso] = useState(null);

  useEffect(() => {
    api.get(`/cursos/${id_curso}`).then(res => setCurso(res.data));
    api.get(`/asistencias/planillas/curso/${id_curso}`).then(res => setMeses(res.data));
  }, [id_curso]);

  const { pagina, setPagina, totalPaginas, itemsPagina: mesesPagina } = usePaginacion(meses, 9);

  const formatearMes = (mes) => {
    const [anio, m] = mes.split('-');
    return new Date(anio, m - 1, 1).toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="flex flex-col gap-6">
      <button onClick={() => navigate('/planillas-asistencia')} className="text-sm text-blue-800 hover:underline w-fit">
        ← Volver a Planillas de Asistencia
      </button>

      <h1 className="text-2xl font-bold text-blue-800">
        Planillas de {curso?.nombre || 'Curso'}
      </h1>

      {meses.length === 0 ? (
        <p className="text-gray-400 text-sm">No hay planillas cerradas todavía para este curso.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {mesesPagina.map(m => (
              <div key={m.mes}
                onClick={() => navigate(`/planillas-asistencia/${id_curso}/${m.mes}`)}
                className="bg-white shadow rounded-lg p-4 cursor-pointer hover:shadow-md flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-blue-800 text-xl">🗓️</span>
                  <span className="text-xs text-gray-500">{m.cantidad_planillas} clases</span>
                </div>
                <p className="font-medium capitalize">{formatearMes(m.mes)}</p>
              </div>
            ))}
          </div>
          <Paginacion
            pagina={pagina}
            totalPaginas={totalPaginas}
            onCambiar={setPagina}
            resumen={`${meses.length} ${meses.length === 1 ? 'mes' : 'meses'} con planillas`}
          />
        </>
      )}
    </div>
  );
}