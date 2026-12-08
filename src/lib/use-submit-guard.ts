"use client";

import { type FormEvent, useEffect, useRef } from "react";

/**
 * Synchronous double-submit guard for forms using useActionState.
 * Blocks rapid double-taps before React disables the submit button on the next render.
 */
export function useSubmitGuard(isPending: boolean, resetKey?: unknown) {
  const lockedRef = useRef(false);

  useEffect(() => {
    if (!isPending) {
      lockedRef.current = false;
    }
  }, [isPending, resetKey]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (isPending || lockedRef.current) {
      event.preventDefault();
      return;
    }
    lockedRef.current = true;
  }

  return onSubmit;
}
