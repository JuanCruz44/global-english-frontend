import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const rol = localStorage.getItem('rol');
  const usuario = localStorage.getItem('usuario');
  const hoy = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const cerrarSesion = () => {
    localStorage.clear();
    navigate('/login');
  };

  const linkClass = (path) => {
    const activo = location.pathname.startsWith(path);
    return activo
      ? 'bg-white text-blue-800 px-3 py-1 rounded font-semibold'
      : 'hover:underline';
  };

  return (
    <nav className="bg-blue-800 text-white px-6 py-4 flex justify-between items-center print:hidden">
      <Link  to="/alumnos" className="font-bold text-lg">Global English</Link>
      <div className="flex gap-4 items-center">
        {rol === 'secretaria' && <>
          <Link to="/alumnos" className={linkClass('/alumnos')}>Inicio</Link>
          <Link to="/pagos" className={linkClass('/pagos')}>Pagos</Link>
          <Link to="/planillas-asistencia" className={linkClass('/planillas-asistencia')}>Planillas de Asistencia</Link>
          <Link to="/reportes" className={linkClass('/reportes')}>Reportes</Link>
          <Link to="/profesores/nuevo" className={linkClass('/profesores')}>Profesores</Link>
          <Link to="/inscribir" className={linkClass('/inscribir')}>Inscribir Alumno</Link>
        </>}
        {rol === 'profesor' && <>
          <Link to="/asistencias" className={linkClass('/asistencias')}>Asistencias</Link>
        </>}
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right text-sm">
          <p className="font-semibold capitalize">{usuario}</p>
          <p className="text-blue-200 text-xs capitalize">{hoy}</p>
        </div>
        <button onClick={cerrarSesion} className="bg-red-500 px-3 py-1 rounded hover:bg-red-600">
          Cerrar sesión
        </button>
      </div>
    </nav>
  );
}
