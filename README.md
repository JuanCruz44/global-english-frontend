# Global English — Frontend

Interfaz web del sistema de gestión del instituto de inglés **Global English**. Desde acá la secretaría administra alumnos, cursos, pagos, asistencias y reportes, y los profesores toman lista.

> **Backend del proyecto:** https://github.com/JuanCruz44/global-english-backend

## Tecnologías

- **React 19** + **React Router 7**
- **Tailwind CSS 3** (estilos)
- **Axios** (peticiones al backend)

## Requisitos

- Node.js LTS (18 o superior)
- El **backend** corriendo (ver su repositorio)

## Instalación

```bash
git clone https://github.com/JuanCruz44/global-english-frontend.git
cd global-english-frontend
npm install
npm start
```

Como el backend usa el puerto 3000, aceptá usar otro puerto (**3001**) cuando lo pregunte. El sistema se abre en `http://localhost:3001`.

## Importante

El frontend necesita que el **backend esté corriendo** en `http://localhost:3000`.
Repositorio del backend: https://github.com/JuanCruz44/global-english-backend

## Estructura del proyecto

```
src/
├── pages/          Pantallas (login, inicio, alumnos, cursos, pagos, asistencias, reportes, ...)
├── components/     Componentes reutilizables (navbar, paginación, avisos, confirmaciones)
├── services/api.js Configuración de las peticiones al backend
├── hooks/          Lógica reutilizable (paginación)
└── App.js          Rutas de la aplicación
```

## Usuarios de prueba

- **`secretaria`** — acceso completo.
- **Profesores** (por ejemplo `laura`) — solo asistencias.

Contraseña inicial de prueba: `1234`.

---

Proyecto desarrollado para la **Práctica Profesionalizante II — 2026**.
