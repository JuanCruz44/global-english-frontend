import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useConfirm } from '../components/ConfirmProvider';
import { useToast } from '../components/ToastProvider';

export default function Comprobante() {
  const { id_pago } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const toast = useToast();
  const [pagos, setPagos] = useState(null);
  const [editandoPagadoPor, setEditandoPagadoPor] = useState(false);
  const [pagadoPor, setPagadoPor] = useState('');

  // El parámetro puede ser un solo id ("5") o varios ("5,6,7")
  const ids = id_pago.split(',');

  useEffect(() => {
    Promise.all(ids.map(id => api.get(`/pagos/comprobante/${id}`)))
      .then(respuestas => {
        const datos = respuestas.map(r => r.data);
        setPagos(datos);
        setPagadoPor(datos[0].pagado_por || '');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id_pago]);

  const formatearMes = (mes) => {
    const [anio, m] = mes.split('-');
    return new Date(anio, m - 1, 1).toLocaleString('es-AR', { month: 'long', year: 'numeric' });
  };

  const formatearFecha = (fecha) => {
    const d = new Date(fecha);
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const handleGuardarPagadoPor = async () => {
    try {
      await Promise.all(ids.map(id => api.put(`/pagos/${id}/pagado-por`, { pagado_por: pagadoPor })));
      setPagos(pagos.map(p => ({ ...p, pagado_por: pagadoPor })));
      setEditandoPagadoPor(false);
    } catch {
      toast.error('Error al actualizar');
    }
  };

  const handleEliminarPago = async () => {
    const mensaje = ids.length > 1
      ? `Se eliminarán estos ${ids.length} pagos. Los meses volverán a figurar como adeudados hasta que se registre un nuevo pago.`
      : 'Se eliminará este pago. El mes volverá a figurar como adeudado hasta que se registre un nuevo pago.';
    const ok = await confirm({
      titulo: ids.length > 1 ? 'Eliminar pagos' : 'Eliminar pago',
      mensaje,
      textoConfirmar: 'Eliminar'
    });
    if (!ok) return;
    try {
      await Promise.all(ids.map(id => api.delete(`/pagos/${id}`)));
      navigate(-1);
    } catch {
      toast.error('Error al eliminar el pago');
    }
  };

  if (!pagos) return <p className="text-gray-500">Cargando comprobante...</p>;

  const primero = pagos[0];
  const alumno = primero.Inscripcion?.Alumno;
  const curso = primero.Inscripcion?.Curso;
  const total = pagos.reduce((acc, p) => acc + Number(p.monto), 0);
  const esMultiple = pagos.length > 1;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between print:hidden">
        <button onClick={() => navigate(-1)} className="text-sm text-blue-800 hover:underline">
          ← Volver
        </button>
        <div className="flex gap-2">
          <button onClick={handleEliminarPago}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
            {esMultiple ? 'Eliminar pagos' : 'Eliminar pago'}
          </button>
          <button onClick={() => window.print()}
            className="bg-blue-800 text-white px-4 py-2 rounded hover:bg-blue-900">
            Imprimir / Descargar PDF
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded p-8 max-w-md mx-auto print:shadow-none print:max-w-full" id="comprobante">
        <div className="text-center border-b pb-4 mb-4">
          <p className="text-2xl font-bold text-blue-800">Global English</p>
          <p className="text-sm text-gray-500">Comprobante de pago</p>
        </div>

        <div className="flex justify-between text-sm text-gray-500 mb-4">
          <span>Comprobante N° {String(primero.id_pago).padStart(6, '0')}</span>
          <span>{formatearFecha(primero.fecha_pago)}</span>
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

          {/* Meses abonados */}
          {esMultiple ? (
            <div className="border-b pb-2">
              <p className="text-gray-500 mb-2">Meses abonados ({pagos.length})</p>
              <div className="flex flex-col gap-1">
                {pagos.map(p => (
                  <div key={p.id_pago} className="flex justify-between text-sm">
                    <span className="capitalize">{formatearMes(p.mes_correspondiente)}</span>
                    <span className="font-semibold">${Number(p.monto).toLocaleString('es-AR')}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex justify-between border-b pb-2">
              <span className="text-gray-500">Mes correspondiente</span>
              <span className="font-semibold capitalize">{formatearMes(primero.mes_correspondiente)}</span>
            </div>
          )}

          <div className="flex justify-between items-center border-b pb-2">
            <span className="text-gray-500">Pagado por</span>
            {editandoPagadoPor ? (
              <div className="flex gap-2 items-center print:hidden">
                <input value={pagadoPor} onChange={e => setPagadoPor(e.target.value)}
                  className="border p-1 rounded text-sm w-32" placeholder="Nombre" />
                <button onClick={handleGuardarPagadoPor}
                  className="text-green-600 text-sm font-semibold hover:underline">Guardar</button>
                <button onClick={() => { setEditandoPagadoPor(false); setPagadoPor(primero.pagado_por || ''); }}
                  className="text-gray-400 text-sm hover:underline">Cancelar</button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="font-semibold">{primero.pagado_por || '—'}</span>
                <button onClick={() => setEditandoPagadoPor(true)}
                  className="text-blue-600 text-xs hover:underline print:hidden">Editar</button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-blue-50 rounded-lg p-4 text-center mb-6">
          <p className="text-sm text-blue-600 mb-1">
            {esMultiple ? `Total abonado (${pagos.length} cuotas)` : 'Monto abonado'}
          </p>
          <p className="text-3xl font-bold text-blue-800">
            ${total.toLocaleString('es-AR')}
          </p>
        </div>

        <p className="text-xs text-gray-400 text-center">
          Este comprobante certifica el pago de {esMultiple ? 'las cuotas mensuales indicadas' : 'la cuota mensual correspondiente'} al curso indicado.
        </p>
      </div>
    </div>
  );
}
