# Lab 10 — Event Pass: Filtros y Registro Optimista

## Descripción

Implementación de dos funcionalidades principales en una aplicación de eventos construida con **Next.js 15**, **React 19** y **TypeScript**:

1. **Filtros con URL State** — Los filtros de búsqueda se sincronizan con la URL para persistencia y compartición.
2. **Registro Optimista** — El contador de plazas se actualiza inmediatamente al registrarse, sin esperar respuesta del servidor.

---

## Archivos modificados

| Archivo | Parte |
|---|---|
| `app/events/EventFiltersForm.tsx` | Part 1 |
| `components/RegisterButton.tsx` | Part 2 |

---

## Part 1: Filtros con URL State

### ¿Qué se implementó?

**Archivo:** `app/events/EventFiltersForm.tsx`

Se convirtieron los selects de `defaultValue` (no controlados) a **selects controlados** con `useState`, y se reemplazó `form.requestSubmit()` por `useRouter.push()` para actualizar la URL sin recarga completa.

### Criterios cumplidos

- **URL updates** — Al seleccionar cualquier filtro, la URL cambia inmediatamente. Por ejemplo: `?category=conferencia`, `?status=publicado`, o combinados `?category=taller&priceMax=50`.
- **Filters persist** — Al recargar la página, los filtros se mantienen porque `app/events/page.tsx` lee los `searchParams` del servidor y los pasa al componente.
- **Server filtering** — Los filtros se aplican en el servidor dentro de `getEvents(filters)` en `page.tsx`, no en el cliente.
- **Active state** — Los selects con valor activo muestran borde y texto en color primario (`border-primary bg-primary/5`). Además aparecen chips/badges con los filtros activos.
- **Reset button** — El botón "Limpiar filtros" limpia el estado local y navega a `/events` sin ningún query param.
- **Combined filters** — Se pueden combinar categoría + estado + precio y todos se reflejan en la URL simultáneamente.
- **Empty state** — Cuando no hay eventos con los filtros aplicados, se muestra "No se encontraron eventos con los filtros seleccionados".

### Fragmento clave

```tsx
// Actualiza la URL sin recargar la página
const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
  const val = e.target.value;
  setCategory(val);
  router.push(buildFilterUrl({ search: searchTerm, category: val, status, priceMax }));
};
```

---

## Part 2: Registro Optimista con useOptimistic

### ¿Qué se implementó?

**Archivo:** `components/RegisterButton.tsx`

Se agregó un estado `feedback` con `useState` para mostrar mensajes de éxito o error al usuario después de que la Server Action responde. El estado optimista con `useOptimistic` ya estaba presente y se mantuvo.

### Criterios cumplidos

- **Instant feedback** — Al hacer clic, `addOptimistic('register')` reduce el contador inmediatamente antes de que el servidor responda.
- **useOptimistic used** — Se usa `useOptimistic` de React 19 con un reducer que resta 1 plaza al estado actual.
- **Button disabled** — El botón muestra spinner y queda deshabilitado mientras `isPending` es `true`.
- **Error handling** — Si la Server Action falla, React revierte automáticamente el estado optimista y se muestra un mensaje de error en rojo.
- **Success message** — Si la acción es exitosa, se muestra un mensaje verde con "¡Te has registrado correctamente!".
- **Capacity check** — Cuando `optimisticSpots === 0`, el botón cambia a "Evento Agotado" y se deshabilita.
- **Loading indicator** — Durante el registro se muestra un ícono `Loader2` animado con el texto "Registrando...".

### Fragmento clave

```tsx
startTransition(async () => {
  const result = await registerForEventAction(eventId);

  if (!result.success) {
    // Estado optimista se revierte automáticamente
    setFeedback({ type: 'error', text: result.message });
  } else {
    setFeedback({ type: 'success', text: result.message });
  }
});
```

---

## Tecnologías utilizadas

- **Next.js 15** — App Router, Server Components, Server Actions
- **React 19** — `useOptimistic`, `useTransition`
- **TypeScript** — Tipado estático en toda la aplicación
- **Zod** — Validación de datos en Server Actions
- **Tailwind CSS** — Estilos y diseño responsivo

---

## Cómo correr el proyecto

```bash
npm install
npm run dev
```

Abre [http://localhost:3000/events](http://localhost:3000/events) para ver la lista de eventos con filtros.

## Se uso brave 

## Video 
https://youtu.be/2sXqb3QUBdU