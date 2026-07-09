import { useState } from 'react';

// Maneja la paginación de una lista.
// Devuelve la página actual (clampeada), el total de páginas,
// los items de la página y el setter para cambiar de página.
export function usePaginacion(items, porPagina = 8) {
  const [pagina, setPagina] = useState(1);
  const totalPaginas = Math.max(1, Math.ceil(items.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const itemsPagina = items.slice((paginaActual - 1) * porPagina, paginaActual * porPagina);

  return { pagina: paginaActual, setPagina, totalPaginas, itemsPagina };
}
