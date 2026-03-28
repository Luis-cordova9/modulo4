// =============================================================================
// COMPONENTE EVENT FILTERS FORM - Module 4: Event Pass
// =============================================================================
// Formulario de filtros mejorado con interactividad.
//
// ## Client Component
// Lo hemos convertido a 'use client' para permitir:
// 1. Auto-submit al cambiar selectores (UX más fluida)
// 2. Mantener la URL sincronizada sin recargas completas usando useRouter
// 3. Búsqueda con debounce para escribir y filtrar automáticamente
// 4. Visual feedback de filtros activos
//
// ## Progressive Enhancement
// Usamos router.push() para actualizar la URL sin recarga completa.
// Los filtros persisten en la URL para compartir y bookmarking.
// =============================================================================

'use client';

import { Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  EVENT_CATEGORIES,
  CATEGORY_LABELS,
  EVENT_STATUSES,
  STATUS_LABELS,
  type EventCategory,
  type EventStatus,
} from '@/types/event';
import { useRef, useState, useEffect } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { cn } from '@/lib/utils';

interface EventFiltersFormProps {
  currentFilters: {
    search?: string;
    category?: EventCategory;
    status?: string;
    priceMax?: number;
  };
}

/**
 * Construye la URL de filtros a partir de los valores actuales.
 */
function buildFilterUrl(filters: {
  search: string;
  category: string;
  status: string;
  priceMax: string;
}): string {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.category) params.set('category', filters.category);
  if (filters.status) params.set('status', filters.status);
  if (filters.priceMax) params.set('priceMax', filters.priceMax);
  const qs = params.toString();
  return qs ? `/events?${qs}` : '/events';
}

/**
 * Formulario de filtros de eventos (Client Component).
 *
 * ## URL State
 * Cada cambio de filtro actualiza la URL usando router.push(),
 * lo que permite compartir la URL con los filtros aplicados
 * y que al refrescar los filtros persistan.
 */
export function EventFiltersForm({ currentFilters }: EventFiltersFormProps): React.ReactElement {
  const router = useRouter();

  // Estado local controlado para cada filtro
  const [searchTerm, setSearchTerm] = useState(currentFilters.search ?? '');
  const [category, setCategory] = useState(currentFilters.category ?? '');
  const [status, setStatus] = useState(currentFilters.status ?? '');
  const [priceMax, setPriceMax] = useState(currentFilters.priceMax?.toString() ?? '');

  // Valor debounced para la búsqueda (evita requests en cada tecla)
  const debouncedSearch = useDebounce(searchTerm, 500);

  // Ref para evitar navegación en el primer render
  const isFirstRender = useRef(true);

  // Hay algún filtro activo?
  const hasFilters = searchTerm || category || status || priceMax;

  // ===========================================================================
  // EFECTO: navegar cuando cambia el texto de búsqueda (debounced)
  // ===========================================================================
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    router.push(buildFilterUrl({ search: debouncedSearch, category, status, priceMax }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // ===========================================================================
  // HANDLERS para selects — actualizan estado y navegan inmediatamente
  // ===========================================================================
  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setCategory(val);
    router.push(buildFilterUrl({ search: searchTerm, category: val, status, priceMax }));
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setStatus(val);
    router.push(buildFilterUrl({ search: searchTerm, category, status: val, priceMax }));
  };

  const handlePriceMaxChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setPriceMax(val);
    router.push(buildFilterUrl({ search: searchTerm, category, status, priceMax: val }));
  };

  // Limpiar todos los filtros
  const handleClearFilters = () => {
    setSearchTerm('');
    setCategory('');
    setStatus('');
    setPriceMax('');
    router.push('/events');
  };

  return (
    <div className="space-y-4 rounded-lg border bg-card p-4">

      {/* ===================================================================
          FILTROS ACTIVOS — badges visuales de lo que está aplicado
          =================================================================== */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2 border-b pb-3">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Filtros activos:
          </span>

          {searchTerm && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary ring-1 ring-primary/20">
              Búsqueda: &quot;{searchTerm}&quot;
            </span>
          )}
          {category && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary ring-1 ring-primary/20">
              {CATEGORY_LABELS[category as EventCategory]}
            </span>
          )}
          {status && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary ring-1 ring-primary/20">
              {STATUS_LABELS[status as EventStatus]}
            </span>
          )}
          {priceMax && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary ring-1 ring-primary/20">
              Hasta ${priceMax === '0' ? 'Gratis' : `$${priceMax}`}
            </span>
          )}
        </div>
      )}

      {/* ===================================================================
          BÚSQUEDA
          =================================================================== */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="search"
            placeholder="Buscar eventos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={cn(
              'pl-9 transition-colors',
              // Highlight visual cuando hay texto
              searchTerm && 'border-primary ring-1 ring-primary/30'
            )}
          />
        </div>
      </div>

      {/* ===================================================================
          FILTROS DE SELECCIÓN
          =================================================================== */}
      <div className="flex flex-wrap gap-4">

        {/* Categoría */}
        <select
          value={category}
          onChange={handleCategoryChange}
          className={cn(
            'h-10 w-[180px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
            // Active state: borde y fondo de color primario
            category && 'border-primary bg-primary/5 font-semibold text-primary'
          )}
        >
          <option value="">Todas las categorías</option>
          {EVENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>

        {/* Estado */}
        <select
          value={status}
          onChange={handleStatusChange}
          className={cn(
            'h-10 w-[180px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
            status && 'border-primary bg-primary/5 font-semibold text-primary'
          )}
        >
          <option value="">Todos los estados</option>
          {EVENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>

        {/* Precio máximo */}
        <select
          value={priceMax}
          onChange={handlePriceMaxChange}
          className={cn(
            'h-10 w-[180px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
            priceMax && 'border-primary bg-primary/5 font-semibold text-primary'
          )}
        >
          <option value="">Cualquier precio</option>
          <option value="0">Gratis</option>
          <option value="25">Hasta $25</option>
          <option value="50">Hasta $50</option>
          <option value="100">Hasta $100</option>
          <option value="200">Hasta $200</option>
        </select>

        {/* Botón limpiar — solo visible si hay algún filtro activo */}
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            className="gap-2 text-muted-foreground hover:text-foreground"
            onClick={handleClearFilters}
          >
            <X className="h-4 w-4" />
            Limpiar filtros
          </Button>
        )}
      </div>
    </div>
  );
}
