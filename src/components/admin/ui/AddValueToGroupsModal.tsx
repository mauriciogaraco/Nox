// src/components/admin/modals/AddValueToGroupsModal.tsx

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
import { Loader2, Search } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radix-group";
import { Label } from "@/components/ui/label";

import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";

type Group = { id: string; name: string };

export type ConflictStrategy = "skip" | "overwrite";
export type MatchBy = "name" | "productRefId";
interface AddValueToGroupsModalProps {
  open: boolean;
  onClose: () => void;
  groups: Group[];
  isSubmitting?: boolean;

  // Inicializadores (opcionales)
  initialSelectedIds?: string[];
  defaultOnConflict?: ConflictStrategy; // "skip" | "overwrite"
  defaultMatchBy?: MatchBy; // "name" | "productRefId"

  // Acción al confirmar
  onConfirm: (payload: {
    targetGroupIds: string[];
    onConflict: ConflictStrategy;
    matchBy: MatchBy;
  }) => void;
}

export default function AddValueToGroupsModal({
  open,
  onClose,
  groups,
  defaultMatchBy,
  initialSelectedIds,
  defaultOnConflict,
  onConfirm,
  isSubmitting,
}: AddValueToGroupsModalProps) {
  // Evita que se cierre durante loading y evita que el primer click “propague” y cierre
  const blockIfLoading = (e: Event) => {
    if (isSubmitting) e.preventDefault();
  };
  const safeInitialSelected = initialSelectedIds ?? [];
  const safeConflict = defaultOnConflict ?? "skip";
  const safeMatchBy = defaultMatchBy ?? "name";

  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<string[]>(safeInitialSelected);
  const [onConflict, setOnConflict] =
    React.useState<ConflictStrategy>(safeConflict);
  const [matchBy, setMatchBy] = React.useState<MatchBy>(safeMatchBy);

  // Reset state al abrir/cerrar
  React.useEffect(() => {
    if (!open) return;
    setQuery("");
    setSelected(initialSelectedIds ?? []);
    setOnConflict(defaultOnConflict ?? "skip");
    setMatchBy(defaultMatchBy ?? "name");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const filtered = React.useMemo(() => {
    const safeGroups = groups ?? [];
    const q = query.trim().toLowerCase();
    const list = safeGroups;
    if (!q) return list;
    return list.filter((g) => g.name.toLowerCase().includes(q));
  }, [groups, query]);

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((g) => selected.includes(g.id));

  const someFilteredSelected =
    filtered.length > 0 &&
    filtered.some((g) => selected.includes(g.id)) &&
    !allFilteredSelected;

  const toggleOne = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAllFiltered = () => {
    if (allFilteredSelected) {
      // des-selecciona TODOS los filtrados
      setSelected((prev) =>
        prev.filter((id) => !filtered.some((g) => g.id === id))
      );
    } else {
      // selecciona TODOS los filtrados
      const ids = filtered.map((g) => g.id);
      setSelected((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const handleConfirm = () => {
    if (selected.length === 0 || isSubmitting) return;
    onConfirm({
      targetGroupIds: selected,
      onConflict,
      matchBy,
    });
  };

  React.useEffect(() => {
    if (open) return;
    const t = setTimeout(() => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      document
        .querySelectorAll("[inert]")
        .forEach((el) => el.removeAttribute("inert"));
      document.querySelectorAll('[aria-hidden="true"]').forEach((el) => {
        (el as HTMLElement).removeAttribute("aria-hidden");
      });
    }, 30);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <Dialog
      open={open}
      // ✅ Solo cierra cuando next === false
      onOpenChange={(next) => {
        if (isSubmitting) return;
        if (!next) onClose();
      }}
      modal={false}
    >
      <DialogContent
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={blockIfLoading}
        onOpenAutoFocus={(e) => e.preventDefault()}
        forceMount
        className={`sm:max-w-lg p-4 ` + "bg-[#0b1222] text-white"}
      >
        <DialogHeader>
          <DialogTitle className="text-white">Add to other groups</DialogTitle>
          <DialogDescription className="text-slate-300">
            Select the groups where you want to add/propagate this option value.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 justify-between">
          <div className="md:col-span-1">
            <label className="block text-sm mb-1 text-slate-300">
              On conflict
            </label>
            <RadioGroup
              value={onConflict}
              onValueChange={(v) => setOnConflict(v as ConflictStrategy)}
              disabled={isSubmitting}
              className="grid grid-cols-1 gap-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem
                  id="conflict-skip"
                  value="skip"
                  className="
    relative
    border-slate-400
    data-[state=checked]:border-sapphire-500
    w-4 h-4 rounded-full
    flex items-center justify-center
    before:content-['']
    before:w-2 before:h-2
    before:rounded-full
    before:bg-transparent
    data-[state=checked]:before:bg-sapphire-400
  "
                />
                <Label htmlFor="conflict-skip" className="text-slate-200">
                  Skip
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem
                  id="conflict-overwrite"
                  value="overwrite"
                  className="
    relative
    border-slate-400
    data-[state=checked]:border-sapphire-500
    w-4 h-4 rounded-full
    flex items-center justify-center
    before:content-['']
    before:w-2 before:h-2
    before:rounded-full
    before:bg-transparent
    data-[state=checked]:before:bg-sapphire-400
  "
                />

                <Label htmlFor="conflict-overwrite" className="text-slate-200">
                  Overwrite
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="md:col-span-1">
            <label className="block text-sm mb-1 text-slate-300">
              Match by
            </label>
            <RadioGroup
              value={matchBy}
              onValueChange={(v) => setMatchBy(v as MatchBy)}
              disabled={isSubmitting}
              className="grid grid-cols-1 gap-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem
                  id="match-name"
                  value="name"
                  className="
    relative
    border-slate-400
    data-[state=checked]:border-sapphire-500
    w-4 h-4 rounded-full
    flex items-center justify-center
    before:content-['']
    before:w-2 before:h-2
    before:rounded-full
    before:bg-transparent
    data-[state=checked]:before:bg-sapphire-400
  "
                />
                <Label htmlFor="match-name" className="text-slate-200">
                  Name (case-insensitive)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem
                  id="match-ref"
                  value="productRefId"
                  className="
    relative
    border-slate-400
    data-[state=checked]:border-sapphire-500
    w-4 h-4 rounded-full
    flex items-center justify-center
    before:content-['']
    before:w-2 before:h-2
    before:rounded-full
    before:bg-transparent
    data-[state=checked]:before:bg-sapphire-400
  "
                />
                <Label htmlFor="match-ref" className="text-slate-200">
                  Product reference
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        <div className="mt-3">
          <div className="md:col-span-1">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search groups…"
                className="pl-8 bg-[#0b1222] border-slate-700 text-white placeholder:text-slate-400"
              />
            </div>
          </div>
          <div className="flex items-center mt-2 justify-between mb-2">
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <Checkbox
                checked={allFilteredSelected}
                onCheckedChange={toggleAllFiltered}
                className="border-slate-600 data-[state=checked]:bg-sapphire-700 data-[state=checked]:border-sapphire-600"
                aria-checked={
                  someFilteredSelected ? "mixed" : allFilteredSelected
                }
              />
              <span>
                Select all {filtered.length > 0 ? `(${filtered.length})` : ""}
                {someFilteredSelected && " (partial)"}
              </span>
            </label>
            <div className="text-xs text-slate-400">
              {selected.length} selected
            </div>
          </div>

          <div className="border border-slate-800 rounded-lg">
            <ScrollArea className="h-64">
              <ul className="divide-y divide-slate-800">
                {filtered.length === 0 && (
                  <li className="p-4 text-slate-400 text-sm">
                    No groups found.
                  </li>
                )}
                {filtered.map((g) => {
                  const checked = selected.includes(g.id);
                  return (
                    <li
                      key={g.id}
                      className="flex items-center justify-between p-3 hover:bg-sapphire-900"
                    >
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleOne(g.id)}
                          disabled={isSubmitting}
                          className="border-slate-600 data-[state=checked]:bg-sapphire-700 data-[state=checked]:border-sapphire-600"
                        />
                        <span className="text-sm">{g.name}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </ScrollArea>
          </div>
        </div>

        <DialogFooter className="mt-4">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="border-slate-600 text-slate-800 hover:text-slate-950 hover:bg-slate-200 "
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isSubmitting || selected.length === 0}
            className="bg-sapphire-600 hover:bg-sapphire-500 text-white"
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSubmitting ? "Applying…" : "Apply to groups"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
