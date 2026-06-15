import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';

export default function CursoDetalle() {
  const { id } = useParams();
  const [curso, setCurso] = useState(null);
  const [alumnos, setAlumnos] = useState([]);

  useEffect(() => {
    api.get(`/cursos/${id}`).then(res => setCurso(res.data));
    api.get(`/cursos/${id}/alumnos`).then(res => setAlumnos(res.data));
  }, [id]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-blue-800 mb-2">
        Alumnos del {curso?.nombre || 'curso'}
      </h1>

      {curso && (
        <div className="bg-white shadow rounded p-4 mb-6">
          <p className="text-gray-700">
            <span className="font-semibold">Profesor a cargo:</span>{' '}
            {curso.Profesor ? `${curso.Profesor.nombre} ${curso.Profesor.apellido}` : 'Sin asignar'}
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">Nivel:</span> {curso.nivel}
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">Horario:</span> {curso.horario}
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">Cuota mensual:</span> ${curso.cuota_mensual}
          </p>
        </div>
      )}

      <table className="w-full bg-white shadow rounded border-collapse">
        <thead className="bg-blue-800 text-white">
          <tr>
            <th className="p-3 text-left">Nombre</th>
            <th className="p-3 text-left">DNI</th>
            <th className="p-3 text-left">Estado</th>
          </tr>
        </thead>
        <tbody>
          {alumnos.map(a => (
            <tr key={a.id_alumno} className="border-b hover:bg-gray-50">
              <td className="p-3">{a.nombre} {a.apellido}</td>
              <td className="p-3">{a.dni}</td>
              <td className="p-3">{a.estado}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}