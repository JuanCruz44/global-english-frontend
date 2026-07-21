// Utilidades para manejar el horario de un curso como días + hora,
// pero guardándolo como un único texto (ej: "Lunes y Miércoles 18:00").

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const sinAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Arma el texto del horario a partir de los días seleccionados y la hora.
export function formatearHorario(dias, hora) {
  if (!dias || dias.length === 0 || !hora) return '';
  const orden = DIAS.filter(d => dias.includes(d)); // respeta el orden de la semana
  const etiqueta = orden.length === 1
    ? orden[0]
    : orden.slice(0, -1).join(', ') + ' y ' + orden[orden.length - 1];
  return `${etiqueta} ${hora}`;
}

// Interpreta un texto de horario existente y devuelve los días y la hora.
export function parsearHorario(str) {
  if (!str) return { dias: [], hora: '' };
  const dias = DIAS.filter(d => sinAcentos(str).includes(sinAcentos(d)));
  const m = str.match(/(\d{1,2}:\d{2})/);
  return { dias, hora: m ? m[1] : '' };
}
