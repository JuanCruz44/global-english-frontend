// Utilidades de validación de formularios
// Cada validador devuelve un mensaje de error (string) o null si el valor es válido.

const SOLO_LETRAS = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/;
const SOLO_NUMEROS = /^\d+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Nombre / apellido: solo letras, espacios, apóstrofes y guiones
export function validarNombre(valor, campo = 'nombre') {
  if (!valor || !valor.trim()) return `El ${campo} es obligatorio`;
  if (valor.trim().length < 2) return `El ${campo} debe tener al menos 2 caracteres`;
  if (!SOLO_LETRAS.test(valor.trim())) return `El ${campo} solo puede contener letras`;
  return null;
}

// DNI: solo números, 7 u 8 dígitos
export function validarDni(valor) {
  if (!valor || !valor.trim()) return 'El DNI es obligatorio';
  if (!SOLO_NUMEROS.test(valor.trim())) return 'El DNI solo puede contener números';
  const largo = valor.trim().length;
  if (largo < 7 || largo > 8) return 'El DNI debe tener 7 u 8 dígitos';
  return null;
}

// Email: formato válido. Por defecto opcional.
export function validarEmail(valor, obligatorio = false) {
  if (!valor || !valor.trim()) return obligatorio ? 'El email es obligatorio' : null;
  if (!EMAIL.test(valor.trim())) return 'El email no tiene un formato válido';
  return null;
}

// Teléfono: solo números, entre 6 y 15 dígitos. Por defecto opcional.
export function validarTelefono(valor, obligatorio = false) {
  if (!valor || !valor.trim()) return obligatorio ? 'El teléfono es obligatorio' : null;
  if (!SOLO_NUMEROS.test(valor.trim())) return 'El teléfono solo puede contener números';
  const largo = valor.trim().length;
  if (largo < 6 || largo > 15) return 'El teléfono debe tener entre 6 y 15 dígitos';
  return null;
}

// Monto: número mayor a 0
export function validarMonto(valor, campo = 'monto') {
  if (valor === '' || valor === null || valor === undefined) return `El ${campo} es obligatorio`;
  const n = Number(valor);
  if (isNaN(n)) return `El ${campo} debe ser un número`;
  if (n <= 0) return `El ${campo} debe ser mayor a 0`;
  return null;
}

// Texto genérico obligatorio (nivel, horario, nombre de curso, etc.)
export function validarTexto(valor, campo) {
  if (!valor || !valor.trim()) return `El campo ${campo} es obligatorio`;
  if (valor.trim().length < 2) return `El campo ${campo} debe tener al menos 2 caracteres`;
  return null;
}

// Selección obligatoria (curso, profesor)
export function validarSeleccion(valor, campo) {
  if (!valor) return `Seleccioná un ${campo}`;
  return null;
}

// Usuario de login
export function validarUsuario(valor) {
  if (!valor || !valor.trim()) return 'El usuario es obligatorio';
  if (valor.trim().length < 4) return 'El usuario debe tener al menos 4 caracteres';
  if (/\s/.test(valor)) return 'El usuario no puede contener espacios';
  return null;
}

// Contraseña de login
export function validarContrasena(valor) {
  if (!valor) return 'La contraseña es obligatoria';
  if (valor.length < 4) return 'La contraseña debe tener al menos 4 caracteres';
  return null;
}

// Deja solo dígitos (para usar en onChange de DNI y teléfono)
export function soloDigitos(valor) {
  return valor.replace(/\D/g, '');
}
