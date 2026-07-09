// Controles de paginación reutilizables.
// `resumen` es un texto opcional a la izquierda (ej: "13 alumnos — Total: $...").
export default function Paginacion({ pagina, totalPaginas, onCambiar, resumen }) {
  if (totalPaginas <= 1 && !resumen) return null;

  const btn = (habilitado) =>
    `px-3 py-1 rounded text-sm ${habilitado
      ? 'bg-blue-100 text-blue-800 hover:bg-blue-200'
      : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`;

  return (
    <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
      <p className="text-sm text-gray-400">{resumen}</p>
      {totalPaginas > 1 && (
        <div className="flex items-center gap-2">
          <button
            onClick={() => onCambiar(Math.max(1, pagina - 1))}
            disabled={pagina === 1}
            className={btn(pagina !== 1)}>
            ← Anterior
          </button>
          <span className="text-sm text-gray-600">Página {pagina} de {totalPaginas}</span>
          <button
            onClick={() => onCambiar(Math.min(totalPaginas, pagina + 1))}
            disabled={pagina === totalPaginas}
            className={btn(pagina !== totalPaginas)}>
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}
