import { createContext, useContext, useState, useCallback, useRef } from 'react';

const ConfirmContext = createContext(null);

// Provee una función confirm() que muestra un modal propio y devuelve
// una promesa que resuelve en true (confirmar) o false (cancelar).
// Reemplaza a window.confirm con un cambio mínimo: `await confirm(...)`.
export function ConfirmProvider({ children }) {
  const [estado, setEstado] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback((opciones) => {
    const opts = typeof opciones === 'string' ? { mensaje: opciones } : opciones;
    setEstado({
      titulo: opts.titulo || 'Confirmar acción',
      mensaje: opts.mensaje || '',
      textoConfirmar: opts.textoConfirmar || 'Confirmar',
      textoCancelar: opts.textoCancelar || 'Cancelar',
      peligro: opts.peligro !== false
    });
    return new Promise((resolve) => { resolver.current = resolve; });
  }, []);

  const responder = (valor) => {
    setEstado(null);
    if (resolver.current) { resolver.current(valor); resolver.current = null; }
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {estado && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={() => responder(false)}>
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl"
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-lg ${estado.peligro ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-800'}`}>
                {estado.peligro ? '⚠️' : '❓'}
              </div>
              <p className="text-lg font-semibold text-blue-900">{estado.titulo}</p>
            </div>
            <p className="text-gray-600 text-sm mb-5">{estado.mensaje}</p>
            <div className="flex gap-3">
              <button onClick={() => responder(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded hover:bg-gray-300 font-semibold">
                {estado.textoCancelar}
              </button>
              <button onClick={() => responder(true)}
                className={`flex-1 text-white py-2 rounded font-semibold ${estado.peligro ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-800 hover:bg-blue-900'}`}>
                {estado.textoConfirmar}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmContext);
}
