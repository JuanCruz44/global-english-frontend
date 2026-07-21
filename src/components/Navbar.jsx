import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const rol = localStorage.getItem('rol');
  const usuario = localStorage.getItem('usuario');
  const hoy = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const [abierto, setAbierto] = useState(false);

  // Cierra el menú mobile al navegar a otra sección
  useEffect(() => { setAbierto(false); }, [location.pathname]);

  const cerrarSesion = () => {
    localStorage.clear();
    navigate('/login');
  };

  const links = rol === 'secretaria'
    ? [
        { to: '/alumnos', match: '/alumnos', label: 'Inicio' },
        { to: '/pagos', match: '/pagos', label: 'Pagos' },
        { to: '/planillas-asistencia', match: '/planillas-asistencia', label: 'Planillas de Asistencia' },
        { to: '/reportes', match: '/reportes', label: 'Reportes' },
        { to: '/profesores/nuevo', match: '/profesores', label: 'Profesores' },
        { to: '/inscribir', match: '/inscribir', label: 'Inscribir Alumno' }
      ]
    : rol === 'profesor'
    ? [{ to: '/asistencias', match: '/asistencias', label: 'Asistencias' }]
    : [];

  const esActivo = (match) => location.pathname.startsWith(match);

  const linkClassDesktop = (match) =>
    esActivo(match)
      ? 'bg-white text-blue-800 px-3 py-1 rounded font-semibold'
      : 'hover:underline';

  const linkClassMobile = (match) =>
    `block px-3 py-2 rounded ${esActivo(match) ? 'bg-white text-blue-800 font-semibold' : 'hover:bg-blue-700'}`;

  return (
    <nav className="bg-blue-800 text-white print:hidden">
      <div className="px-4 md:px-6 py-4 flex justify-between items-center gap-4">
        <Link to={rol === 'profesor' ? '/asistencias' : '/alumnos'} className="font-bold text-lg flex-shrink-0">Global English</Link>

        {/* Links de escritorio */}
        <div className="hidden md:flex gap-4 items-center flex-wrap">
          {links.map(l => (
            <Link key={l.to} to={l.to} className={linkClassDesktop(l.match)}>{l.label}</Link>
          ))}
        </div>

        {/* Usuario + cerrar sesión (escritorio) */}
        <div className="hidden md:flex items-center gap-4 flex-shrink-0">
          <div className="text-right text-sm">
            <p className="font-semibold capitalize">{usuario}</p>
            <p className="text-blue-200 text-xs capitalize">{hoy}</p>
          </div>
          <button onClick={cerrarSesion} className="bg-red-500 px-3 py-1 rounded hover:bg-red-600">
            Cerrar sesión
          </button>
        </div>

        {/* Botón hamburguesa (mobile) */}
        <button className="md:hidden text-2xl leading-none px-2" onClick={() => setAbierto(!abierto)}
          aria-label="Abrir menú">
          {abierto ? '✕' : '☰'}
        </button>
      </div>

      {/* Menú desplegable (mobile) */}
      {abierto && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-1 border-t border-blue-700">
          <p className="text-blue-200 text-xs py-2 capitalize">{usuario} — {hoy}</p>
          {links.map(l => (
            <Link key={l.to} to={l.to} className={linkClassMobile(l.match)}>{l.label}</Link>
          ))}
          <button onClick={cerrarSesion}
            className="bg-red-500 px-3 py-2 rounded hover:bg-red-600 mt-2 text-left">
            Cerrar sesión
          </button>
        </div>
      )}
    </nav>
  );
}
