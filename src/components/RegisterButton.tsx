// =============================================================================
// COMPONENTE REGISTER BUTTON - Module 4: Event Pass
// =============================================================================
// Botón para registrarse en un evento con actualización optimista.
//
// ## useOptimistic (React 19)
// Este hook permite actualizar la UI inmediatamente antes de que
// la operación del servidor complete. Si falla, React revierte
// automáticamente al estado anterior.
//
// ## Patrón de Actualización Optimista
// 1. Usuario hace clic
// 2. UI se actualiza inmediatamente (optimistic)
// 3. Server Action se ejecuta
// 4. Si falla, UI se revierte automáticamente + mensaje de error
// 5. Si éxito, se muestra mensaje de confirmación
// =============================================================================

'use client';

import { useOptimistic, useTransition, useState } from 'react';
import { Button } from '@/components/ui/button';
import { registerForEventAction } from '@/actions/eventActions';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RegisterButtonProps {
  eventId: string;
  availableSpots: number;
  isAvailable: boolean;
}

/**
 * Tipo para el mensaje de feedback al usuario.
 */
interface FeedbackMessage {
  type: 'success' | 'error';
  text: string;
}

/**
 * Botón de registro con actualización optimista y feedback al usuario.
 *
 * ## Flujo completo
 * 1. Al hacer clic, `addOptimistic` actualiza spots inmediatamente (-1)
 * 2. `startTransition` inicia la Server Action
 * 3. Mientras pending=true, mostramos spinner y deshabilitamos el botón
 * 4. Si falla, React revierte el estado optimista + mostramos error
 * 5. Si éxito, mostramos mensaje de confirmación verde
 */
export function RegisterButton({
  eventId,
  availableSpots,
  isAvailable,
}: RegisterButtonProps): React.ReactElement {
  /**
   * useTransition permite marcar actualizaciones como no urgentes.
   * isPending indica si hay una transición en progreso.
   */
  const [isPending, startTransition] = useTransition();

  /**
   * Estado para el mensaje de éxito o error tras la acción.
   * null = no hay mensaje (estado inicial o limpio).
   */
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  /**
   * useOptimistic crea un estado optimista.
   *
   * @param initialValue - Valor inicial (plazas disponibles)
   * @param reducer - Función que calcula el nuevo valor optimista
   */
  const [optimisticSpots, addOptimistic] = useOptimistic(
    availableSpots,
    // Reducer: cuando se registra, restamos 1
    (currentSpots: number, _action: 'register') => Math.max(0, currentSpots - 1)
  );

  // Estado derivado
  const showRegistered = optimisticSpots < availableSpots;
  const canRegister = isAvailable && optimisticSpots > 0 && !showRegistered;

  /**
   * Handler del registro.
   */
  async function handleRegister(): Promise<void> {
    // Limpiar mensaje previo antes de intentar
    setFeedback(null);

    // 1. Actualización optimista inmediata
    addOptimistic('register');

    // 2. Ejecutar Server Action en una transición
    startTransition(async () => {
      const result = await registerForEventAction(eventId);

      if (!result.success) {
        // Si falla, mostramos error — el estado optimista se revierte solo
        setFeedback({
          type: 'error',
          text: result.message,
        });
      } else {
        // Si éxito, mostramos confirmación
        setFeedback({
          type: 'success',
          text: result.message ?? '¡Te has registrado correctamente!',
        });
      }
    });
  }

  return (
    <div className="space-y-2">
      {/* ===================================================================
          BOTÓN — cambia de aspecto según el estado
          =================================================================== */}

      {/* Ya registrado (optimístico) */}
      {showRegistered && (
        <Button variant="secondary" disabled className="w-full gap-2">
          <CheckCircle className="h-4 w-4" />
          ¡Registrado!
        </Button>
      )}

      {/* Sin plazas o no disponible */}
      {!showRegistered && !canRegister && (
        <Button variant="secondary" disabled className="w-full">
          {optimisticSpots === 0 ? 'Evento Agotado' : 'No disponible'}
        </Button>
      )}

      {/* Disponible para registrar */}
      {!showRegistered && canRegister && (
        <Button
          onClick={handleRegister}
          disabled={isPending}
          className={cn('w-full gap-2', isPending && 'cursor-wait')}
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Registrando...
            </>
          ) : (
            `Registrarme (${optimisticSpots} plazas)`
          )}
        </Button>
      )}

      {/* ===================================================================
          FEEDBACK — mensaje de éxito o error tras la acción
          =================================================================== */}
      {feedback && (
        <div
          className={cn(
            'flex items-start gap-2 rounded-md border px-3 py-2 text-sm',
            feedback.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-700'
              : 'border-red-200 bg-red-50 text-red-700'
          )}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}
