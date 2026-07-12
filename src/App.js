import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfirmProvider } from './components/ConfirmProvider';
import { ToastProvider } from './components/ToastProvider';
import Login from './pages/Login';
import Inicio from './pages/Inicio';
import AlumnoPerfil from './pages/AlumnoPerfil';
import CursoDetalle from './pages/CursoDetalle';
import Navbar from './components/Navbar';
import Inscripciones from './pages/Inscripciones';
import Pagos from './pages/Pagos';
import Asistencias from './pages/Asistencias';
import Reportes from './pages/Reportes';
import Profesores from './pages/CrearProfesor';
import Inscripcion from './pages/Inscripcion';
import InscripcionPublica from './pages/InscripcionPublica';
import PlanillasAsistencia from './pages/PlanillasAsistencia';
import AsistenciaDetalle from './pages/AsistenciaDetalle';
import HistorialCurso from './pages/HistorialCurso';
import PlanillasCurso from './pages/PlanillasCurso';
import PlanillasMes from './pages/PlanillasMes';
import Comprobante from './pages/Comprobante';
import CrearCurso from './pages/CrearCurso';
import ProfesorPerfil from './pages/ProfesorPerfil';
import AlumnosInactivos from './pages/AlumnosInactivos';

function RutaProtegida({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <ToastProvider>
    <ConfirmProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/inscripcion" element={<InscripcionPublica />} />
        <Route path="/*" element={
          <RutaProtegida>
            <Navbar />
            <div className="p-4 md:p-6 print:p-0">
              <Routes>
                <Route path="/alumnos/inactivos" element={<AlumnosInactivos />} />
                <Route path="/alumnos/:id" element={<AlumnoPerfil />} />
                <Route path="/alumnos" element={<Inicio />} />
                <Route path="/cursos/:id" element={<CursoDetalle />} />
                <Route path="/cursos/nuevo" element={<CrearCurso />} />
                <Route path="/inscripciones" element={<Inscripciones />} />
                <Route path="/pagos" element={<Pagos />} />
                <Route path="/asistencias" element={<Asistencias />} />
                <Route path="/reportes" element={<Reportes />} />
                <Route path="/profesores/nuevo" element={<Profesores />} />
                <Route path="/profesores/:id" element={<ProfesorPerfil />} />
                <Route path="/inscribir" element={<Inscripcion />} />
                <Route path="/planillas-asistencia" element={<PlanillasAsistencia />} />
                <Route path="/asistencias/:id_curso/:fecha" element={<AsistenciaDetalle />} />
                <Route path="/pagos/historial/:id" element={<HistorialCurso />} />
                <Route path="/planillas-asistencia/:id_curso" element={<PlanillasCurso />} />
                <Route path="/planillas-asistencia/:id_curso/:mes" element={<PlanillasMes />} />
                <Route path="/comprobante/:id_pago" element={<Comprobante />} />
              </Routes>
            </div>
          </RutaProtegida>
        } />
      </Routes>
    </BrowserRouter>
    </ConfirmProvider>
    </ToastProvider>
  );
}

export default App;