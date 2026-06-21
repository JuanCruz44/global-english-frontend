import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function PlanillasMes() {
  const { id_curso, mes } = useParams();
  const navigate = useNavigate();
  const [planillas, setPlanillas] = useState([]);
  const [curso, setCurso] = useState(null);

  useEffect(() => {
    api.get(`/cursos/${id_curso}`).then(res => setCurso(res.data));
    api.get(`/asistencias/planillas/curso/${id_curso}/mes/${mes}`).then(res => setPlanillas(res.data));
  }, [id_curso, mes]);

  const formatearMes = (mes) => {
    const [anio, m] = mes.split('-');
    return new Date(anio, m - 1, 1).toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  const formatearFecha = (fecha) => {
    const [anio, m, d] = fecha.split('-');
    return new Date(anio, m - 1, d).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
  };

  return (
    <div className="flex flex-col gap-6">
      <button onClick={() => navigate(`/planillas-asistencia/${id_curso}`)} className="text-sm text-blue-800 hover:underline w-fit">
        ← Volver a {curso?.nombre}
      </button>

      <h1 className="text-2xl font-bold text-blue-800 capitalize">
        {curso?.nombre} — {formatearMes(mes)}
      </h1>

      <div className="flex flex-col gap-2">
        {planillas.map(p => (
          <div key={p.id_lista}
            onClick={() => navigate(`/asistencias/${id_curso}/${p.fecha}`)}
            className="bg-white shadow rounded-lg p-4 cursor-pointer hover:shadow-md flex items-center justify-between">
            <p className="font-medium capitalize">{formatearFecha(p.fecha)}</p>
            <span className="text-blue-800 text-sm">Ver detalle →</span>
          </div>
        ))}
      </div>
    </div>
  );
}