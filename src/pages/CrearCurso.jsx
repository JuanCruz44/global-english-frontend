import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function CrearCurso() {
  const [profesores, setProfesores] = useState([]);
  const [form, setForm] = useState({
    nombre: '', nivel: '', horario: '', cuota_mensual: '', id_profesor: ''
  });
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/profesores').then(res => setProfesores(res.data));
  }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.nombre || !form.nivel || !form.horario || !form.cuota_mensual || !form.id_profesor) {
      setError('Todos los campos son obligatorios');
      return;
    }
    try {
      await api.post('/cursos', form);
      setExito('Curso creado correctamente');
      setError('');
      setTimeout(() => navigate('/alumnos'), 1500);
    } catch {
      setError('Error al crear el curso');
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white shadow rounded p-6">
      <h1 className="text-2xl font-bold text-blue-800 mb-6">Añadir Curso</h1>

      {exito && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{exito}</p>}
      {error && <p className="text-red-500 bg-red-50 p-3 rounded mb-4">{error}</p>}

      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Nombre</label>
          <input name="nombre" className="w-full border p-2 rounded"
            placeholder="Nombre del curso" onChange={handleChange} />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Nivel</label>
          <input name="nivel" className="w-full border p-2 rounded"
            placeholder="Ej: Básico, Intermedio, Avanzado" onChange={handleChange} />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Horario</label>
          <input name="horario" className="w-full border p-2 rounded"
            placeholder="Ej: Lunes y Miércoles 18:00hs" onChange={handleChange} />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Cuota mensual</label>
          <input name="cuota_mensual" type="number" className="w-full border p-2 rounded"
            placeholder="Monto en $" onChange={handleChange} />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Profesor</label>
          <select name="id_profesor" className="w-full border p-2 rounded" onChange={handleChange}>
            <option value="">Seleccioná un profesor</option>
            {profesores.map(p => (
              <option key={p.id_profesor} value={p.id_profesor}>
                {p.nombre} {p.apellido}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button onClick={handleSubmit}
          className="bg-blue-800 text-white px-6 py-2 rounded hover:bg-blue-900">
          Crear curso
        </button>
        <button onClick={() => navigate(-1)}
          className="bg-gray-200 text-gray-700 px-6 py-2 rounded hover:bg-gray-300">
          Cancelar
        </button>
      </div>
    </div>
  );
}
