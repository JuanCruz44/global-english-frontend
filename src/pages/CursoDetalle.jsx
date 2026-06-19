import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function CursoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [curso, setCurso] = useState(null);
  const [alumnos, setAlumnos] = useState([]);

  useEffect(() => {
    api.get(`/cursos/${id}`).then(res => setCurso(res.data));
    api.get(`/cursos/${id}/alumnos`).then(res => setAlumnos(res.data));
  }, [id]);

  const Avatar = ({ nombre, apellido, deuda }) => (
    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 ${deuda > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
      {nombre[0]}{apellido[0]}
    </div>
  );

  const Etiqueta = ({ deuda }) => deuda > 0 ? (
    <span className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded font-semibold">
      Debe {deuda} {deuda === 1 ? 'cuota' : 'cuotas'}
    </span>
  ) : (
    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded font-semibold">Al día</span>
  );

  return (
    <div className="flex flex-col gap-6">
      <button onClick={() => navigate('/alumnos')}
        className="text-sm text-blue-800 hover:underline w-fit">
        ← Volver a Inicio
      </button>

      <div>
        <h1 className="text-2xl font-bold text-blue-800 mb-2">{curso?.nombre || 'Curso'}</h1>
        {curso && (
          <div className="bg-white shadow rounded-lg p-4 flex flex-col gap-1">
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
      </div>

      <div>
        <p className="text-lg font-semibold mb-3">Alumnos del curso</p>
        {alumnos.length === 0 ? (
          <p className="text-gray-400 text-sm">No hay alumnos inscriptos en este curso.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {alumnos.map(a => (
              <div key={a.id_alumno}
                onClick={() => navigate(`/alumnos/${a.id_alumno}`)}
                className="flex items-center gap-3 bg-white shadow rounded-lg p-3 cursor-pointer hover:shadow-md">
                <Avatar nombre={a.nombre} apellido={a.apellido} deuda={a.cuotas_adeudadas} />
                <div className="flex-1">
                  <p className="font-medium">{a.nombre} {a.apellido}</p>
                  <p className="text-sm text-gray-500">DNI {a.dni}</p>
                </div>
                <Etiqueta deuda={a.cuotas_adeudadas} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}