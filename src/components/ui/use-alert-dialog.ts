"use client";

import { useState, useCallback } from "react";

export function useAlertDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmed, setConfirmed] = useState<boolean | null>(null);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => {
    setIsOpen(false);
    setConfirmed(null);
  }, []);

  const handleYes = useCallback(() => {
    setConfirmed(true);
    setIsOpen(false);
  }, []);
  const handleNo = useCallback(() => {
    setConfirmed(false);
    setIsOpen(false);
  }, []);

  const result = useCallback(() => {
    return new Promise<boolean>((resolve) => {
      ;(window as any).alertResolve = resolve;
      open();
    });
  }, [open]);

  return {
    isOpen,
    open,
    onOpenChange: useCallback(
      (open: boolean) => {
        setIsOpen(open);
        if (!open && (window as any).alertResolve) {
          ;(window as any).alertResolve!(setConfirmed);
          ;(window as any).alertResolve = undefined;
        }
      },
      [open]
    ),
    close,
    confirmed,
    handleYes,
    handleNo,
    result,
  } as const;
}