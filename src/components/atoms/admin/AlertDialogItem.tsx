import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  loading?: boolean;
  title?: string;
  description?: string;
  darkTheme?: boolean;
}

export default function ConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  loading = false,
  darkTheme = false,
  title = "Are you sure? 🎉",
  description = "This action cannot be undone.",
}: ConfirmDialogProps) {
  // Evita que se cierre durante loading y evita que el primer click “propague” y cierre
  const blockIfLoading = (e: Event) => {
    if (loading) e.preventDefault();
  };

  // Limpieza defensiva: si por alguna razón quedara aria-hidden/inert pegado
  React.useEffect(() => {
    if (open) return;
    const t = setTimeout(() => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      document
        .querySelectorAll("[inert]")
        .forEach((el) => el.removeAttribute("inert"));
      document
        .querySelectorAll('[aria-hidden="true"]')
        .forEach((el) => (el as HTMLElement).removeAttribute("aria-hidden"));
    }, 30);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <Dialog
      open={open}
      // NO permitas que Radix cierre por sí mismo si estás cargando
      onOpenChange={(v) => !loading && onOpenChange(v)}
      // 👇 clave: no-modal para que NO bloquee el resto del árbol
      modal={false}
    >
      <DialogContent
        // Evita cierre por “outside”  y por Escape mientras loading
        onPointerDownOutside={(e) => {
          // si estás cargando, bloquea; si no, también bloquea para que solo se cierre con botones
          e.preventDefault();
        }}
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
        onEscapeKeyDown={blockIfLoading}
        // evita autofocus brusco que a veces dispara comportamientos raros en portales
        onOpenAutoFocus={(e) => e.preventDefault()}
        forceMount
        className={
          `sm:max-w-lg p-4 ` +
          (darkTheme
            ? "bg-gray-800 text-white"
            : "bg-white text-gray-900 shadow")
        }
      >
        <DialogHeader>
          <DialogTitle className={darkTheme ? "text-white" : "text-gray-900"}>
            {title}
          </DialogTitle>
          <DialogDescription
            className={darkTheme ? "text-gray-300" : "text-gray-500"}
          >
            {description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="space-x-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
            className={
              darkTheme
                ? "border-gray-200 text-gray-800 hover:bg-gray-200"
                : undefined
            }
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {loading ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
