import { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Profesores() {
  const [pestana, setPestana] = useState('lista');

  return (
    <div>
      <h1 className="text-2xl font-bold text-blue-800 mb-4">Profesores</h1>

      <div className="flex gap-2 mb-6 border-b">
        {[
          { id: 'lista', label: 'Lista de profesores' },
          { id: 'crear', label: 'Crear profesor' }
        ].map(p => (
          <button key={p.id} onClick={() => setPestana(p.id)}
            className={`px-4 py-2 font-semibold border-b-2 transition-colors ${
              pestana === p.id
                ? 'border-blue-800 text-blue-800'
                : 'border-transparent text-gray-500 hover:text-blue-800'
            }`}>
            {p.label}
          </button>
        ))}
      </div>

      {pestana === 'lista' && <ListaProfesores />}
      {pestana === 'crear' && <CrearProfesor onCreado={() => setPestana('lista')} />}
    </div>
  );
}

// ─── PESTAÑA 1: LISTA DE PROFESORES ─────────────────────────────────────────

function ListaProfesores() {
  const navigate = useNavigate();
  const [profesores, setProfesores] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => { cargarProfesores(); }, []);

  const cargarProfesores = async () => {
    const res = await api.get('/profesores');
    setProfesores(res.data);
    setCargando(false);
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

  if (cargando) return <p className="text-gray-400">Cargando...</p>;

  return (
    <div>
      {profesores.length === 0 ? (
        <p className="text-gray-400 text-sm">No hay profesores registrados todavía.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {profesores.map(p => (
            <div key={p.id_profesor}
              className="bg-white shadow rounded-lg px-5 py-4 flex items-center gap-4 cursor-pointer hover:shadow-md"
              onClick={() => navigate(`/profesores/${p.id_profesor}`)}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 ${p.estado === 'activo' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-500'}`}>
                {p.nombre[0]}{p.apellido[0]}
              </div>
              <div className="flex-1">
                <p className="font-medium">{p.nombre} {p.apellido}</p>
                <p className="text-sm text-gray-500">
                  {p.dni && `DNI ${p.dni}`}
                  {p.dni && p.email && ' · '}
                  {p.email}
                </p>
              </div>
              <span className={`px-2 py-1 rounded text-xs font-semibold flex-shrink-0 ${p.estado === 'activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {p.estado}
              </span>
              <div className="flex gap-2 flex-shrink-0">
                {p.estado === 'activo' ? (
                  <button onClick={() => darDeBaja(p.id_profesor)}
                    className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded text-sm hover:bg-yellow-200">
                    Dar de baja
                  </button>
                ) : (
                  <button onClick={() => darDeAlta(p.id_profesor)}
                    className="bg-green-100 text-green-700 px-3 py-1 rounded text-sm hover:bg-green-200">
                    Reactivar
                  </button>
                )}
                <button onClick={() => eliminarProfesor(p.id_profesor)}
                  className="bg-red-100 text-red-700 px-3 py-1 rounded text-sm hover:bg-red-200">
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── PESTAÑA 2: CREAR PROFESOR ───────────────────────────────────────────────

function CrearProfesor({ onCreado }) {
  const [form, setForm] = useState({
    nombre: '', apellido: '', dni: '', email: '', telefono: '', usuario: '', contrasena: ''
  });
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.nombre || !form.apellido || !form.usuario || !form.contrasena) {
      setError('Nombre, apellido, usuario y contraseña son obligatorios');
      return;
    }
    try {
      await api.post('/profesores', form);
      setExito('Profesor creado correctamente. Redirigiendo a la lista...');
      setError('');
      setForm({ nombre: '', apellido: '', dni: '', email: '', telefono: '', usuario: '', contrasena: '' });
      setTimeout(() => {
        setExito('');
        onCreado();
      }, 2000);
    } catch {
      setError('Error al crear el profesor');
    }
  };

  return (
    <div className="max-w-lg bg-white shadow rounded p-6">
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

      <button onClick={handleSubmit}
        className="mt-6 w-full bg-blue-800 text-white py-2 rounded hover:bg-blue-900">
        Crear profesor
      </button>
    </div>
  );
}