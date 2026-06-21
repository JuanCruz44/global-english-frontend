import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Comprobante() {
  const { id_pago } = useParams();
  const navigate = useNavigate();
  const [pago, setPago] = useState(null);

  useEffect(() => {
    api.get(`/pagos/comprobante/${id_pago}`).then(res => setPago(res.data));
  }, [id_pago]);

  const formatearMes = (mes) => {
    const [anio, m] = mes.split('-');
    return new Date(anio, m - 1, 1).toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  const formatearFecha = (fecha) => {
    const d = new Date(fecha);
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  if (!pago) return <p className="text-gray-500">Cargando comprobante...</p>;

  const alumno = pago.Inscripcion?.Alumno;
  const curso = pago.Inscripcion?.Curso;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between print:hidden">
        <button onClick={() => navigate(-1)} className="text-sm text-blue-800 hover:underline">
          ← Volver
        </button>
        <button onClick={() => window.print()}
          className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900">
          Imprimir / Descargar PDF
        </button>
      </div>

      <div className="bg-white shadow rounded p-8 max-w-md mx-auto print:shadow-none print:max-w-full" id="comprobante">
        <div className="text-center border-b pb-4 mb-4">
          <p className="text-2xl font-bold text-blue-800">Global English</p>
          <p className="text-sm text-gray-500">Comprobante de pago</p>
        </div>

        <div className="flex justify-between text-sm text-gray-500 mb-4">
          <span>Comprobante N° {String(pago.id_pago).padStart(6, '0')}</span>
          <span>{formatearFecha(pago.fecha_pago)}</span>
        </div>

        <div className="flex flex-col gap-3 mb-6">
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">Alumno</span>
            <span className="font-semibold">{alumno?.nombre} {alumno?.apellido}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">DNI</span>
            <span className="font-semibold">{alumno?.dni}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">Curso</span>
            <span className="font-semibold">{curso?.nombre} — {curso?.nivel}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-gray-500">Mes correspondiente</span>
            <span className="font-semibold capitalize">{formatearMes(pago.mes_correspondiente)}</span>
          </div>
          {pago.pagado_por && (
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">Pagado por</span>
              <span className="font-semibold">{pago.pagado_por}</span>
            </div>
          )}
        </div>

        <div className="bg-blue-50 rounded-lg p-4 text-center mb-6">
          <p className="text-sm text-blue-600 mb-1">Monto abonado</p>
          <p className="text-3xl font-bold text-blue-800">
            ${Number(pago.monto).toLocaleString('es-AR')}
          </p>
        </div>

        <p className="text-xs text-gray-400 text-center">
          Este comprobante certifica el pago de la cuota mensual correspondiente al curso indicado.
        </p>
      </div>
    </div>
  );
}