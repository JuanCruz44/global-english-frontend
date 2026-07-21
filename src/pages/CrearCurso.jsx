import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { validarTexto, validarMonto, validarSeleccion } from '../utils/validaciones';
import { DIAS, formatearHorario } from '../utils/horario';

export default function CrearCurso() {
  const [profesores, setProfesores] = useState([]);
  const [form, setForm] = useState({
    nombre: '', nivel: '', cuota_mensual: '', id_profesor: ''
  });
  const [diasSel, setDiasSel] = useState([]);
  const [hora, setHora] = useState('');
  const [errores, setErrores] = useState({});
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/profesores').then(res => setProfesores(res.data));
  }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleDia = (d) => setDiasSel(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);

  const validar = () => ({
    nombre: validarTexto(form.nombre, 'nombre'),
    nivel: validarTexto(form.nivel, 'nivel'),
    horario: (diasSel.length === 0 || !hora) ? 'Elegí al menos un día y un horario' : null,
    cuota_mensual: validarMonto(form.cuota_mensual, 'cuota mensual'),
    id_profesor: validarSeleccion(form.id_profesor, 'profesor')
  });

  const handleSubmit = async () => {
    const nuevosErrores = validar();
    setErrores(nuevosErrores);
    if (Object.values(nuevosErrores).some(Boolean)) {
      setError('Revisá los campos marcados en rojo');
      return;
    }
    try {
      await api.post('/cursos', { ...form, horario: formatearHorario(diasSel, hora) });
      setExito('Curso creado correctamente');
      setError('');
      setTimeout(() => navigate('/alumnos'), 1500);
    } catch {
      setError('Error al crear el curso');
    }
  };

  const claseInput = (campo) =>
    `w-full border p-2 rounded ${errores[campo] ? 'border-red-500' : ''}`;

  return (
    <div className="max-w-lg mx-auto bg-white shadow rounded p-6">
      <h1 className="text-2xl font-bold text-blue-800 mb-6">Añadir Curso</h1>

      {exito && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{exito}</p>}
      {error && <p className="text-red-500 bg-red-50 p-3 rounded mb-4">{error}</p>}

      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Nombre</label>
          <input name="nombre" className={claseInput('nombre')}
            placeholder="Nombre del curso" onChange={handleChange} />
          {errores.nombre && <p className="text-red-500 text-xs mt-1">{errores.nombre}</p>}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Nivel</label>
          <input name="nivel" className={claseInput('nivel')}
            placeholder="Ej: Básico, Intermedio, Avanzado" onChange={handleChange} />
          {errores.nivel && <p className="text-red-500 text-xs mt-1">{errores.nivel}</p>}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Días de la clase</label>
          <div className="flex flex-wrap gap-2">
            {DIAS.map(d => (
              <button type="button" key={d} onClick={() => toggleDia(d)}
                className={`px-3 py-1.5 rounded text-sm border transition-colors ${diasSel.includes(d) ? 'bg-blue-800 text-white border-blue-800' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}>
                {d}
              </button>
            ))}
          </div>
          <label className="block text-sm font-semibold mb-1 mt-3">Horario</label>
          <input type="time" value={hora} onChange={e => setHora(e.target.value)}
            className={`border p-2 rounded ${errores.horario ? 'border-red-500' : ''}`} />
          {errores.horario && <p className="text-red-500 text-xs mt-1">{errores.horario}</p>}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Cuota mensual</label>
          <input name="cuota_mensual" type="number" min="0" className={claseInput('cuota_mensual')}
            placeholder="Monto en $" onChange={handleChange} />
          {errores.cuota_mensual && <p className="text-red-500 text-xs mt-1">{errores.cuota_mensual}</p>}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Profesor</label>
          <select name="id_profesor" className={claseInput('id_profesor')} onChange={handleChange}>
            <option value="">Seleccioná un profesor</option>
            {profesores.filter(p => p.estado === 'activo').map(p => (
              <option key={p.id_profesor} value={p.id_profesor}>
                {p.nombre} {p.apellido}
              </option>
            ))}
          </select>
          {errores.id_profesor && <p className="text-red-500 text-xs mt-1">{errores.id_profesor}</p>}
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
