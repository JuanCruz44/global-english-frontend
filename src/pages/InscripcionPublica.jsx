import { useState, useEffect } from 'react';
import { validarNombre, validarDni, validarEmail, validarTelefono, validarSeleccion, soloDigitos } from '../utils/validaciones';

export default function InscripcionPublica() {
  const [cursos, setCursos] = useState([]);
  const [form, setForm] = useState({
    nombre: '', apellido: '', dni: '', email: '', telefono: '', id_curso: ''
  });
  const [errores, setErrores] = useState({});
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('http://localhost:3000/cursos/publico/lista')
      .then(res => res.json())
      .then(data => setCursos(data))
      .catch(() => setCursos([]));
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
      await fetch('http://localhost:3000/inscripciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      setExito('¡Inscripción enviada correctamente! La secretaría se contactará con vos.');
      setError('');
      setForm({ nombre: '', apellido: '', dni: '', email: '', telefono: '', id_curso: '' });
      setErrores({});
    } catch {
      setError('Error al enviar la inscripción. Intentá de nuevo.');
    }
  };

  const claseInput = (campo) =>
    `w-full border p-2 rounded ${errores[campo] ? 'border-red-500' : ''}`;

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-10">
      <div className="bg-white shadow rounded p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-blue-800 mb-2 text-center">Global English</h1>
        <p className="text-center text-gray-500 mb-6">Formulario de inscripción</p>

        {exito && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{exito}</p>}
        {error && <p className="text-red-500 bg-red-50 p-3 rounded mb-4">{error}</p>}

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Nombre</label>
            <input name="nombre" value={form.nombre} className={claseInput('nombre')}
              placeholder="Tu nombre" onChange={handleChange} />
            {errores.nombre && <p className="text-red-500 text-xs mt-1">{errores.nombre}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Apellido</label>
            <input name="apellido" value={form.apellido} className={claseInput('apellido')}
              placeholder="Tu apellido" onChange={handleChange} />
            {errores.apellido && <p className="text-red-500 text-xs mt-1">{errores.apellido}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">DNI</label>
            <input name="dni" value={form.dni} inputMode="numeric" className={claseInput('dni')}
              placeholder="Tu DNI" onChange={handleChange} />
            {errores.dni && <p className="text-red-500 text-xs mt-1">{errores.dni}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Email <span className="text-gray-400 font-normal">(opcional)</span></label>
            <input name="email" value={form.email} className={claseInput('email')}
              placeholder="Tu email" onChange={handleChange} />
            {errores.email && <p className="text-red-500 text-xs mt-1">{errores.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Teléfono <span className="text-gray-400 font-normal">(opcional)</span></label>
            <input name="telefono" value={form.telefono} inputMode="numeric" className={claseInput('telefono')}
              placeholder="Tu teléfono" onChange={handleChange} />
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
          Enviar inscripción
        </button>
      </div>
    </div>
  );
}