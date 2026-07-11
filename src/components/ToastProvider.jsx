import { createContext, useContext, useState, useCallback, useMemo, useRef } from 'react';

const ToastContext = createContext(null);

// Provee notificaciones tipo "toast": mensajitos que aparecen arriba a la
// derecha y se van solos a los pocos segundos. No bloquean la página.
// Uso: const toast = useToast();  toast.error('...');  toast.exito('...');
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const quitar = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const mostrar = useCallback((mensaje, tipo) => {
    const id = ++idRef.current;
    setToasts(prev => [...prev, { id, mensaje, tipo }]);
    setTimeout(() => quitar(id), 3500);
  }, [quitar]);

  const toast = useMemo(() => ({
    exito: (m) => mostrar(m, 'exito'),
    error: (m) => mostrar(m, 'error'),
    info: (m) => mostrar(m, 'info')
  }), [mostrar]);

  const estilos = {
    exito: 'bg-green-600',
    error: 'bg-red-600',
    info: 'bg-blue-800'
  };
  const iconos = { exito: '✓', error: '⚠️', info: 'ℹ️' };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2 print:hidden">
        {toasts.map(t => (
          <div key={t.id} onClick={() => quitar(t.id)}
            style={{ animation: 'toast-in 0.2s ease-out' }}
            className={`${estilos[t.tipo]} text-white px-4 py-3 rounded-lg shadow-lg text-sm font-medium cursor-pointer min-w-[240px] max-w-sm flex items-center gap-2`}>
            <span>{iconos[t.tipo]}</span>
            <span className="flex-1">{t.mensaje}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
