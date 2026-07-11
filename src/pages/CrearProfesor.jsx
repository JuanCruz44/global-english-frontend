import { useState, useEffect } from 'react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { validarNombre, validarDni, validarEmail, validarTelefono, validarUsuario, validarContrasena, soloDigitos } from '../utils/validaciones';
import { usePaginacion } from '../hooks/usePaginacion';
import Paginacion from '../components/Paginacion';
import { useConfirm } from '../components/ConfirmProvider';
import { useToast } from '../components/ToastProvider';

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
  const confirm = useConfirm();
  const toast = useToast();
  const [profesores, setProfesores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState('');

  useEffect(() => { cargarProfesores(); }, []);

  const cargarProfesores = async () => {
    const res = await api.get('/profesores');
    setProfesores(res.data);
    setCargando(false);
  };

  const profesoresFiltrados = profesores.filter(p => {
    const q = filtro.toLowerCase();
    return `${p.nombre} ${p.apellido}`.toLowerCase().includes(q) || (p.dni || '').includes(q) || (p.email || '').toLowerCase().includes(q);
  });

  const { pagina, setPagina, totalPaginas, itemsPagina: profesoresPagina } = usePaginacion(profesoresFiltrados, 8);

  const handleFiltro = (valor) => {
    setFiltro(valor);
    setPagina(1);
  };

  const darDeBaja = async (id) => {
    const ok = await confirm({
      titulo: 'Dar de baja profesor',
      mensaje: 'El profesor pasará a estado inactivo. Podés reactivarlo cuando quieras.',
      textoConfirmar: 'Dar de baja',
      peligro: false
    });
    if (!ok) return;
    try {
      await api.put(`/profesores/${id}`, { estado: 'inactivo' });
      cargarProfesores();
      toast.exito('Profesor dado de baja');
    } catch {
      toast.error('Error al dar de baja al profesor');
    }
  };

  const darDeAlta = async (id) => {
    try {
      await api.put(`/profesores/${id}`, { estado: 'activo' });
      cargarProfesores();
      toast.exito('Profesor reactivado');
    } catch {
      toast.error('Error al reactivar al profesor');
    }
  };

  const eliminarProfesor = async (id) => {
    const ok = await confirm({
      titulo: 'Eliminar profesor',
      mensaje: 'Se eliminará al profesor del sistema junto con su cuenta de acceso. Los cursos que tenía a cargo quedarán sin profesor asignado. Esta acción no se puede deshacer.',
      textoConfirmar: 'Eliminar'
    });
    if (!ok) return;
    try {
      await api.delete(`/profesores/${id}`);
      cargarProfesores();
      toast.exito('Profesor eliminado');
    } catch {
      toast.error('Error al eliminar el profesor');
    }
  };

  if (cargando) return <p className="text-gray-400">Cargando...</p>;

  return (
    <div>
      {profesores.length === 0 ? (
        <p className="text-gray-400 text-sm">No hay profesores registrados todavía.</p>
      ) : (
        <>
        <input className="border p-2 rounded w-80 mb-3" placeholder="Filtrar por nombre, DNI o email"
          value={filtro} onChange={e => handleFiltro(e.target.value)} />
        <div className="flex flex-col gap-2">
          {profesoresPagina.map(p => (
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
                  <button onClick={(e) => { e.stopPropagation(); darDeBaja(p.id_profesor); }}
                    className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded text-sm hover:bg-yellow-200">
                    Dar de baja
                  </button>
                ) : (
                  <button onClick={(e) => { e.stopPropagation(); darDeAlta(p.id_profesor); }}
                    className="bg-green-100 text-green-700 px-3 py-1 rounded text-sm hover:bg-green-200">
                    Reactivar
                  </button>
                )}
                <button onClick={(e) => { e.stopPropagation(); eliminarProfesor(p.id_profesor); }}
                  className="bg-red-100 text-red-700 px-3 py-1 rounded text-sm hover:bg-red-200">
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
        <Paginacion
          pagina={pagina}
          totalPaginas={totalPaginas}
          onCambiar={setPagina}
          resumen={`${profesoresFiltrados.length} ${profesoresFiltrados.length === 1 ? 'profesor' : 'profesores'}`}
        />
        </>
      )}
    </div>
  );
}

// ─── PESTAÑA 2: CREAR PROFESOR ───────────────────────────────────────────────

function CrearProfesor({ onCreado }) {
  const [form, setForm] = useState({
    nombre: '', apellido: '', dni: '', email: '', telefono: '', usuario: '', contrasena: ''
  });
  const [errores, setErrores] = useState({});
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');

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
    usuario: validarUsuario(form.usuario),
    contrasena: validarContrasena(form.contrasena)
  });

  const handleSubmit = async () => {
    const nuevosErrores = validar();
    setErrores(nuevosErrores);
    if (Object.values(nuevosErrores).some(Boolean)) {
      setError('Revisá los campos marcados en rojo');
      return;
    }
    try {
      await api.post('/profesores', form);
      setExito('Profesor creado correctamente. Redirigiendo a la lista...');
      setError('');
      setForm({ nombre: '', apellido: '', dni: '', email: '', telefono: '', usuario: '', contrasena: '' });
      setErrores({});
      setTimeout(() => {
        setExito('');
        onCreado();
      }, 2000);
    } catch {
      setError('Error al crear el profesor');
    }
  };

  const claseInput = (campo) =>
    `w-full border p-2 rounded ${errores[campo] ? 'border-red-500' : ''}`;

  return (
    <div className="max-w-lg mx-auto bg-white shadow rounded p-6">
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
          <label className="block text-sm font-semibold mb-1">Usuario</label>
          <input name="usuario" value={form.usuario} className={claseInput('usuario')}
            placeholder="Usuario para el login" onChange={handleChange} />
          {errores.usuario && <p className="text-red-500 text-xs mt-1">{errores.usuario}</p>}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Contraseña</label>
          <input name="contrasena" type="password" value={form.contrasena} className={claseInput('contrasena')}
            placeholder="Contraseña" onChange={handleChange} />
          {errores.contrasena && <p className="text-red-500 text-xs mt-1">{errores.contrasena}</p>}
        </div>
      </div>

      <button onClick={handleSubmit}
        className="mt-6 w-full bg-blue-800 text-white py-2 rounded hover:bg-blue-900">
        Crear profesor
      </button>
    </div>
  );
}