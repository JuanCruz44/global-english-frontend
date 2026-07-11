import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { validarContrasena } from '../utils/validaciones';
import { useConfirm } from '../components/ConfirmProvider';

export default function ProfesorPerfil() {
  const { id } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [profesor, setProfesor] = useState(null);
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({});
  const [exito, setExito] = useState('');
  const [error, setError] = useState('');
  const [reseteando, setReseteando] = useState(false);
  const [nuevaPass, setNuevaPass] = useState('');
  const [errorPass, setErrorPass] = useState('');

  useEffect(() => { cargarDatos(); }, [id]);

  const cargarDatos = async () => {
    const res = await api.get(`/profesores/${id}`);
    setProfesor(res.data);
    setForm(res.data);
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleGuardar = async () => {
    try {
      await api.put(`/profesores/${id}`, form);
      setProfesor({ ...profesor, ...form });
      setEditando(false);
      setExito('Datos actualizados correctamente');
      setTimeout(() => setExito(''), 3000);
    } catch {
      setError('Error al actualizar los datos');
    }
  };

  const handleRestablecerPass = async () => {
    const err = validarContrasena(nuevaPass);
    if (err) { setErrorPass(err); return; }
    try {
      await api.put(`/profesores/${id}/password`, { contrasena: nuevaPass });
      setReseteando(false);
      setNuevaPass('');
      setErrorPass('');
      setExito('Contraseña restablecida correctamente');
      setTimeout(() => setExito(''), 3000);
    } catch (e) {
      setErrorPass(e.response?.data?.error || 'Error al restablecer la contraseña');
    }
  };

  const handleCambiarEstado = async () => {
    const nuevoEstado = profesor.estado === 'activo' ? 'inactivo' : 'activo';
    const ok = await confirm({
      titulo: nuevoEstado === 'inactivo' ? 'Dar de baja profesor' : 'Reactivar profesor',
      mensaje: nuevoEstado === 'inactivo'
        ? 'El profesor pasará a estado inactivo. Podés reactivarlo cuando quieras.'
        : 'El profesor volverá a estar activo.',
      textoConfirmar: nuevoEstado === 'inactivo' ? 'Dar de baja' : 'Reactivar',
      peligro: false
    });
    if (!ok) return;
    try {
      await api.put(`/profesores/${id}`, { estado: nuevoEstado });
      cargarDatos();
    } catch {
      setError('Error al cambiar el estado');
    }
  };

  if (!profesor) return <p className="text-gray-500">Cargando...</p>;

  const cursos = profesor.Cursos || [];

  return (
    <div className="flex flex-col gap-4">
      {exito && <p className="text-green-600 bg-green-50 p-3 rounded">{exito}</p>}
      {error && <p className="text-red-500 bg-red-50 p-3 rounded">{error}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── Columna izquierda: datos del profesor ── */}
        <div className="bg-white shadow rounded p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0 ${profesor.estado === 'activo' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-500'}`}>
              {profesor.nombre[0]}{profesor.apellido[0]}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-blue-800">
                {profesor.nombre} {profesor.apellido}
              </h1>
              <span className={`px-2 py-1 rounded text-xs font-semibold ${profesor.estado === 'activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {profesor.estado}
              </span>
            </div>
          </div>

          {!editando ? (
            <div className="flex flex-col gap-3">
              <p><span className="font-semibold">DNI:</span> {profesor.dni || '—'}</p>
              <p><span className="font-semibold">Email:</span> {profesor.email || '—'}</p>
              <p><span className="font-semibold">Teléfono:</span> {profesor.telefono || '—'}</p>

              <div className="flex gap-3 mt-4">
                <button onClick={() => setEditando(true)}
                  className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900">
                  Editar datos
                </button>
                <button onClick={handleCambiarEstado}
                  className={`px-4 py-2 rounded ${profesor.estado === 'activo' ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}>
                  {profesor.estado === 'activo' ? 'Dar de baja' : 'Reactivar'}
                </button>
                <button onClick={() => navigate(-1)}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">
                  Volver
                </button>
              </div>

              {/* Restablecer contraseña de acceso */}
              <div className="border-t pt-4 mt-2">
                {!reseteando ? (
                  <button onClick={() => { setReseteando(true); setNuevaPass(''); setErrorPass(''); }}
                    className="text-sm text-blue-800 hover:underline">
                    🔑 Restablecer contraseña de acceso
                  </button>
                ) : (
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold">Nueva contraseña para {profesor.nombre}</label>
                    <input type="text" value={nuevaPass}
                      onChange={e => setNuevaPass(e.target.value)}
                      placeholder="Contraseña temporal"
                      className={`w-full border p-2 rounded ${errorPass ? 'border-red-500' : ''}`} />
                    {errorPass && <p className="text-red-500 text-xs">{errorPass}</p>}
                    <p className="text-xs text-gray-400">
                      Anotá esta contraseña y pasásela al profesor. Se recomienda que la cambie después.
                    </p>
                    <div className="flex gap-2">
                      <button onClick={handleRestablecerPass}
                        className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900 text-sm">
                        Guardar nueva contraseña
                      </button>
                      <button onClick={() => { setReseteando(false); setErrorPass(''); }}
                        className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300 text-sm">
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Nombre</label>
                <input name="nombre" defaultValue={profesor.nombre}
                  className="w-full border p-2 rounded" onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Apellido</label>
                <input name="apellido" defaultValue={profesor.apellido}
                  className="w-full border p-2 rounded" onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">DNI</label>
                <input name="dni" defaultValue={profesor.dni}
                  className="w-full border p-2 rounded" onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Email</label>
                <input name="email" defaultValue={profesor.email}
                  className="w-full border p-2 rounded" onChange={handleChange} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Teléfono</label>
                <input name="telefono" defaultValue={profesor.telefono}
                  className="w-full border p-2 rounded" onChange={handleChange} />
              </div>
              <div className="flex gap-3 mt-2">
                <button onClick={handleGuardar}
                  className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900">
                  Guardar
                </button>
                <button onClick={() => setEditando(false)}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Columna derecha: cursos a cargo ── */}
        <div className="bg-white shadow rounded p-6 h-fit">
          <p className="text-xl font-bold text-blue-800 mb-4">Cursos a cargo</p>

          {cursos.length === 0 ? (
            <p className="text-gray-400 text-sm">Este profesor no tiene cursos asignados.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {cursos.map(c => (
                <div key={c.id_curso}
                  onClick={() => navigate(`/cursos/${c.id_curso}`)}
                  className="bg-gray-50 rounded-lg p-4 flex items-center gap-3 cursor-pointer hover:shadow-md">
                  <span className="text-blue-800 text-xl flex-shrink-0">📘</span>
                  <div className="flex-1">
                    <p className="font-medium">{c.nombre}</p>
                    <p className="text-sm text-gray-500">{c.nivel}</p>
                    {c.horario && <p className="text-sm text-gray-400">{c.horario}</p>}
                  </div>
                  <p className="text-sm font-semibold text-blue-800 flex-shrink-0">
                    ${Number(c.cuota_mensual).toLocaleString('es-AR')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}