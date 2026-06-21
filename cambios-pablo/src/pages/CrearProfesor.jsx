import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function CrearProfesor() {
  const [form, setForm] = useState({ nombre: '', apellido: '', dni: '', email: '', telefono: '', usuario: '', contrasena: '' });
  const [profesores, setProfesores] = useState([]);
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => { cargarProfesores(); }, []);

  const cargarProfesores = async () => {
    const res = await api.get('/profesores');
    setProfesores(res.data);
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.nombre || !form.apellido || !form.usuario || !form.contrasena) {
      setError('Todos los campos son obligatorios');
      return;
    }
    try {
      await api.post('/profesores', form);
      setExito('Profesor creado correctamente');
      setError('');
      setForm({ nombre: '', apellido: '', dni: '', email: '', telefono: '', usuario: '', contrasena: '' });
      cargarProfesores();
      setTimeout(() => setExito(''), 3000);
    } catch {
      setError('Error al crear el profesor');
    }
  };

  const darDeBaja = async (id) => {
    if (!window.confirm('¿Poner a este profesor como inactivo?')) return;
    try {
      await api.put(`/profesores/${id}`, { estado: 'inactivo' });
      cargarProfesores();
    } catch {
      alert('Error al dar de baja al profesor');
    }
  };

  const darDeAlta = async (id) => {
    try {
      await api.put(`/profesores/${id}`, { estado: 'activo' });
      cargarProfesores();
    } catch {
      alert('Error al reactivar al profesor');
    }
  };

  const eliminarProfesor = async (id) => {
    if (!window.confirm('¿Eliminar a este profesor del sistema? Esta acción no se puede deshacer.')) return;
    try {
      await api.delete(`/profesores/${id}`);
      cargarProfesores();
    } catch {
      alert('Error al eliminar el profesor');
    }
  };

  return (
    <div>
      <div className="max-w-lg mx-auto bg-white shadow rounded p-6 mb-8">
        <h1 className="text-2xl font-bold text-blue-800 mb-6">Crear Profesor</h1>

        {exito && <p className="text-green-600 bg-green-50 p-3 rounded mb-4">{exito}</p>}
        {error && <p className="text-red-500 bg-red-50 p-3 rounded mb-4">{error}</p>}

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Nombre</label>
            <input name="nombre" value={form.nombre} className="w-full border p-2 rounded"
              placeholder="Nombre" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Apellido</label>
            <input name="apellido" value={form.apellido} className="w-full border p-2 rounded"
              placeholder="Apellido" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">DNI</label>
            <input name="dni" value={form.dni} className="w-full border p-2 rounded"
              placeholder="DNI" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Email</label>
            <input name="email" value={form.email} className="w-full border p-2 rounded"
              placeholder="Email" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Teléfono</label>
            <input name="telefono" value={form.telefono} className="w-full border p-2 rounded"
              placeholder="Teléfono" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Usuario</label>
            <input name="usuario" value={form.usuario} className="w-full border p-2 rounded"
              placeholder="Usuario para el login" onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Contraseña</label>
            <input name="contrasena" type="password" value={form.contrasena} className="w-full border p-2 rounded"
              placeholder="Contraseña" onChange={handleChange} />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={handleSubmit}
            className="bg-blue-800 text-white px-6 py-2 rounded hover:bg-blue-900">
            Crear profesor
          </button>
          <button onClick={() => navigate(-1)}
            className="bg-gray-200 text-gray-700 px-6 py-2 rounded hover:bg-gray-300">
            Volver
          </button>
        </div>
      </div>

      <h2 className="text-xl font-bold text-blue-800 mb-4">Profesores cargados</h2>
      <table className="w-full border-collapse bg-white shadow rounded">
        <thead className="bg-blue-800 text-white">
          <tr>
            <th className="p-3 text-left">Nombre</th>
            <th className="p-3 text-left">DNI</th>
            <th className="p-3 text-left">Estado</th>
            <th className="p-3 text-left">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {profesores.map(p => (
            <tr key={p.id_profesor} className="border-b hover:bg-gray-50">
              <td className="p-3">{p.nombre} {p.apellido}</td>
              <td className="p-3">{p.dni}</td>
              <td className="p-3">
                <span className={`px-2 py-1 rounded text-sm ${p.estado === 'activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {p.estado}
                </span>
              </td>
              <td className="p-3 flex gap-2">
                {p.estado === 'activo' ? (
                  <button onClick={() => darDeBaja(p.id_profesor)}
                    className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded hover:bg-yellow-200">
                    Dar de baja
                  </button>
                ) : (
                  <button onClick={() => darDeAlta(p.id_profesor)}
                    className="bg-green-100 text-green-700 px-3 py-1 rounded hover:bg-green-200">
                    Reactivar
                  </button>
                )}
                <button onClick={() => eliminarProfesor(p.id_profesor)}
                  className="bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200">
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
