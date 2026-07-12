import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Inicio() {
  const [resumen, setResumen] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [resultados, setResultados] = useState([]);
  const [cursos, setCursos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard/resumen').then(res => setResumen(res.data));
    api.get('/cursos').then(res => setCursos(res.data));
  }, []);

  const buscar = async (valor) => {
    setBusqueda(valor);
    if (!valor.trim()) return setResultados([]);
    const res = await api.get(`/alumnos/buscar?q=${valor}`);
    setResultados(res.data);
  };

  const Avatar = ({ nombre, apellido, deuda }) => (
    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 ${deuda > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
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
    <div className="flex flex-col gap-8">

      {resumen && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-gray-100 rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">Alumnos activos</p>
            <p className="text-2xl font-semibold">{resumen.alumnos_activos}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-sm text-green-600 mb-1">Al día con pagos</p>
            <p className="text-2xl font-semibold text-green-700">{resumen.al_dia}</p>
          </div>
          <div className="bg-red-50 rounded-lg p-4">
            <p className="text-sm text-red-600 mb-1">Con deuda</p>
            <p className="text-2xl font-semibold text-red-700">{resumen.con_deuda}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-blue-600 mb-1">Cursos activos</p>
            <p className="text-2xl font-semibold text-blue-800">{resumen.cursos_activos}</p>
          </div>
        </div>
      )}

      <div>
        <p className="text-sm text-gray-500 mb-2">Buscar cualquier alumno de la institución</p>
        <input
          className="w-full border p-2 rounded"
          placeholder="Nombre o DNI..."
          value={busqueda}
          onChange={e => buscar(e.target.value)}
        />

        {resultados.length > 0 && (
          <div className="flex flex-col gap-2 mt-3">
            {resultados.map(a => (
              <div key={a.id_alumno}
                onClick={() => navigate(`/alumnos/${a.id_alumno}`)}
                className="flex items-center gap-3 bg-white shadow rounded-lg p-3 cursor-pointer hover:shadow-md">
                <Avatar nombre={a.nombre} apellido={a.apellido} deuda={a.cuotas_adeudadas} />
                <div className="flex-1">
                  <p className="font-medium">{a.nombre} {a.apellido}</p>
                  <p className="text-sm text-gray-500">DNI {a.dni} — {a.curso}</p>
                </div>
                <Etiqueta deuda={a.cuotas_adeudadas} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t pt-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-lg font-semibold mb-1">Cursos</p>
            <p className="text-sm text-gray-500">Seleccioná un curso para ver sus alumnos</p>
          </div>
          <button onClick={() => navigate('/cursos/nuevo')}
            className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900 text-sm">
            + Nuevo curso
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {cursos.map(c => (
            <div key={c.id_curso}
              onClick={() => navigate(`/cursos/${c.id_curso}`)}
              className="bg-white shadow rounded-lg p-4 cursor-pointer hover:shadow-md flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-blue-800 text-xl">📘</span>
                <span className="text-xs text-gray-500">{c.cantidad_alumnos} alumnos</span>
              </div>
              <div>
                <p className="font-medium">{c.nombre}</p>
                <p className="text-sm text-gray-500">{c.nivel}</p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className={`w-2 h-2 rounded-full ${c.alumnos_con_deuda > 0 ? 'bg-red-500' : 'bg-green-500'}`}></span>
                <span className={`text-xs ${c.alumnos_con_deuda > 0 ? 'text-red-600' : 'text-gray-500'}`}>
                  {c.alumnos_con_deuda > 0 ? `${c.alumnos_con_deuda} con deuda` : 'Todos al día'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t pt-6">
        <div
          onClick={() => navigate('/alumnos/inactivos')}
          className="bg-white shadow rounded-lg p-4 flex items-center gap-3 cursor-pointer hover:shadow-md">
          <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center flex-shrink-0">
            <span className="text-xl">👥</span>
          </div>
          <div className="flex-1">
            <p className="font-medium">Alumnos inactivos</p>
            <p className="text-sm text-gray-500">Ver los alumnos dados de baja y sus motivos</p>
          </div>
          <span className="text-blue-800 text-sm font-medium">Ver →</span>
        </div>
      </div>
    </div>
  );
}