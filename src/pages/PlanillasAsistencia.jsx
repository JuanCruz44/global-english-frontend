import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function PlanillasAsistencia() {
  const [cursos, setCursos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/asistencias/planillas/cursos').then(res => setCursos(res.data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-blue-800 mb-2">Planillas de Asistencia</h1>
      <p className="text-gray-500 mb-4">Seleccioná un curso para ver sus planillas, organizadas por mes</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {cursos.map(c => (
          <div key={c.id_curso}
            onClick={() => navigate(`/planillas-asistencia/${c.id_curso}`)}
            className="bg-white shadow rounded-lg p-4 cursor-pointer hover:shadow-md flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-blue-800 text-xl">📋</span>
              <span className="text-xs text-gray-500">{c.cantidad_planillas} planillas</span>
            </div>
            <div>
              <p className="font-medium">{c.nombre}</p>
              <p className="text-sm text-gray-500">{c.nivel}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}