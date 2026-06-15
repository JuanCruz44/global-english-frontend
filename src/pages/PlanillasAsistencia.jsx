import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function PlanillasAsistencia() {
  const [listas, setListas] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/asistencias/listas').then(res => setListas(res.data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-blue-800 mb-4">Planillas de Asistencia</h1>
      <table className="w-full bg-white shadow rounded border-collapse">
        <thead className="bg-blue-800 text-white">
          <tr>
            <th className="p-3 text-left">Curso</th>
            <th className="p-3 text-left">Fecha</th>
            <th className="p-3 text-left">Cerrada el</th>
            <th className="p-3 text-left">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {listas.map(l => (
            <tr key={l.id_lista} className="border-b hover:bg-gray-50">
              <td className="p-3">{l.Curso?.nombre}</td>
              <td className="p-3">{l.fecha}</td>
              <td className="p-3">{new Date(l.fecha_cierre).toLocaleString()}</td>
              <td className="p-3">
                <button onClick={() => navigate(`/asistencias/${l.id_curso}/${l.fecha}`)}
                  className="bg-blue-100 text-blue-800 px-3 py-1 rounded hover:bg-blue-200">
                  Ver detalle
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}