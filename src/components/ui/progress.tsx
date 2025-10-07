"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

type ProgressProps = React.ComponentProps<typeof ProgressPrimitive.Root> & {
  /** Valor actual. Si pasas max, se convierte a % automáticamente */
  value?: number;
  /** Máximo para calcular porcentaje (por defecto 100) */
  max?: number;
  /** Clase extra para la barra */
  barClassName?: string;
  /** Clase extra para la pista */
  trackClassName?: string;
  /** Color de la barra (hex/rgb/css) */
  color?: string;
  /** Color de la pista (hex/rgb/css) */
  trackColor?: string;
  /** Duración de la animación al cambiar (ms). Por defecto 3000ms (3s) */
};

function Progress({
  className,
  value = 0,
  max = 100,
  barClassName,
  trackClassName,
  color,
  trackColor,

  ...props
}: ProgressProps) {
  const percent = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(
        // Amarillo por defecto para la pista
        "relative h-2 w-full overflow-hidden rounded-full bg-yellow-100",
        trackClassName,
        className
      )}
      style={
        trackColor
          ? { ...(props.style || {}), backgroundColor: trackColor }
          : props.style
      }
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        // Amarillo por defecto para la barra
        className={cn(
          "h-full w-full flex-1 transition-all bg-yellow-400",
          barClassName
        )}
        style={{
          transform: `translateX(-${100 - percent}%)`,

          ...(color ? { backgroundColor: color } : null),
        }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
