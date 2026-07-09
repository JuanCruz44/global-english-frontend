import { useState, useEffect } from 'react';
import api from '../services/api';
import { validarNombre, validarDni, validarEmail, validarTelefono, validarSeleccion, soloDigitos } from '../utils/validaciones';

export default function Inscripcion() {
  const [cursos, setCursos] = useState([]);
  const [form, setForm] = useState({
    nombre: '', apellido: '', dni: '', email: '', telefono: '', id_curso: ''
  });
  const [errores, setErrores] = useState({});
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/cursos').then(res => setCursos(res.data));
  }, []);

  const handleChange = e => {
    let { name, value } = e.target;
    if (name === 'dni' || name === 'telefono') value = soloDigitos(value);
    setForm({ ...form, [name]: value });
  };

  const validar = () => ({
    nombre: validarNombre(form.nombre, 'nombre'),
    apellido: validarNombre(form.apellido, 'apellido'),
    dni: validarDni(form.dni),
    email: validarEmail(form.email),
    telefono: validarTelefono(form.telefono),
    id_curso: validarSeleccion(form.id_curso, 'curso')
  });

  const handleSubmit = async () => {
    const nuevosErrores = validar();
    setErrores(nuevosErrores);
    if (Object.values(nuevosErrores).some(Boolean)) {
      setError('Revisá los campos marcados en rojo');
      return;
    }
    try {
      await api.post('/inscripciones/nueva', form);
      setExito('Alumno inscripto correctamente');
      setError('');
      setForm({ nombre: '', apellido: '', dni: '', email: '', telefono: '', id_curso: '' });
      setErrores({});
      setTimeout(() => setExito(''), 3000);
    } catch {
      setError('Error al inscribir al alumno');
    }
  };

  const claseInput = (campo) =>
    `w-full border p-2 rounded ${errores[campo] ? 'border-red-500' : ''}`;

  return (
    <div className="max-w-lg mx-auto bg-white shadow rounded p-6">
      <h1 className="text-2xl font-bold text-blue-800 mb-6">Inscribir Alumno</h1>

      {exito && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{exito}</p>}
      {error && <p className="text-red-500 bg-red-50 p-3 rounded mb-4">{error}</p>}

      <div className="flex flex-col gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Nombre</label>
          <input name="nombre" value={form.nombre} className={claseInput('nombre')}
            placeholder="Nombre" onChange={handleChange} />
          {errores.nombre && <p className="text-red-500 text-xs mt-1">{errores.nombre}</p>}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Apellido</label>
          <input name="apellido" value={form.apellido} className={claseInput('apellido')}
            placeholder="Apellido" onChange={handleChange} />
          {errores.apellido && <p className="text-red-500 text-xs mt-1">{errores.apellido}</p>}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">DNI</label>
          <input name="dni" value={form.dni} inputMode="numeric" className={claseInput('dni')}
            placeholder="DNI" onChange={handleChange} />
          {errores.dni && <p className="text-red-500 text-xs mt-1">{errores.dni}</p>}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Email <span className="text-gray-400 font-normal">(opcional)</span></label>
          <input name="email" value={form.email} className={claseInput('email')}
            placeholder="Email" onChange={handleChange} />
          {errores.email && <p className="text-red-500 text-xs mt-1">{errores.email}</p>}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Teléfono <span className="text-gray-400 font-normal">(opcional)</span></label>
          <input name="telefono" value={form.telefono} inputMode="numeric" className={claseInput('telefono')}
            placeholder="Teléfono" onChange={handleChange} />
          {errores.telefono && <p className="text-red-500 text-xs mt-1">{errores.telefono}</p>}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Curso</label>
          <select name="id_curso" value={form.id_curso} className={claseInput('id_curso')}
            onChange={handleChange}>
            <option value="">Seleccioná un curso</option>
            {cursos.map(c => (
              <option key={c.id_curso} value={c.id_curso}>
                {c.nombre} — {c.nivel} — {c.horario}
              </option>
            ))}
          </select>
          {errores.id_curso && <p className="text-red-500 text-xs mt-1">{errores.id_curso}</p>}
        </div>
      </div>

      <button onClick={handleSubmit}
        className="mt-6 w-full bg-blue-800 text-white py-2 rounded hover:bg-blue-900">
        Inscribir
      </button>
    </div>
  );
}