import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { usePaginacion } from '../hooks/usePaginacion';
import Paginacion from '../components/Paginacion';

export default function AsistenciaDetalle() {
  const { id_curso, fecha } = useParams();
  const navigate = useNavigate();
  const [lista, setLista] = useState([]);

  useEffect(() => {
    api.get(`/asistencias/curso/${id_curso}/fecha/${fecha}`).then(res => setLista(res.data.alumnos));
  }, [id_curso, fecha]);

  const { pagina, setPagina, totalPaginas, itemsPagina: listaPagina } = usePaginacion(lista, 10);

  const mes = fecha.slice(0, 7);

  return (
    <div>
      <button onClick={() => navigate(`/planillas-asistencia/${id_curso}/${mes}`)}
        className="text-sm text-blue-800 hover:underline mb-4 inline-block">
        ← Volver al mes
      </button>

      <h1 className="text-2xl font-bold text-blue-800 mb-4">Asistencia del {fecha}</h1>
      <div className="overflow-x-auto">
        <table className="w-full bg-white shadow rounded border-collapse">
          <thead className="bg-blue-800 text-white">
            <tr>
              <th className="p-3 text-left">Alumno</th>
              <th className="p-3 text-center">Presente</th>
            </tr>
          </thead>
          <tbody>
            {listaPagina.map(item => (
              <tr key={item.id_inscripcion} className="border-b hover:bg-gray-50">
                <td className="p-3">{item.alumno.nombre} {item.alumno.apellido}</td>
                <td className="p-3 text-center">
                  <span className={`px-4 py-1 rounded font-semibold ${item.presente ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {item.presente ? 'Presente' : 'Ausente'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Paginacion
        pagina={pagina}
        totalPaginas={totalPaginas}
        onCambiar={setPagina}
        resumen={`${lista.length} ${lista.length === 1 ? 'alumno' : 'alumnos'}`}
      />
    </div>
  );
}