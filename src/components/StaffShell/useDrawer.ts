import { useEffect, useRef, useState, type KeyboardEvent } from "react";

/** Menu lateral que vira gaveta no celular: foco entra ao abrir, Esc fecha e o Tab fica dentro dele. */
export function useDrawer() {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  // Move focus into the drawer when it opens and back to the menu button when it closes.
  useEffect(() => {
    if (open) {
      drawerRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    }
  }, [open]);

  function close() {
    setOpen(false);
    menuButtonRef.current?.focus();
  }

  // Esc closes; Tab stays inside the open drawer.
  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (!open) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = drawerRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), select:not([disabled])");
    if (!focusable || focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return { open, setOpen, close, onKeyDown, menuButtonRef, drawerRef };
}
