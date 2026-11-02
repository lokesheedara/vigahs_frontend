import { useEffect, useRef } from 'react';

import { useCreateIntentStore, type CreateKind } from '@/src/stores/create-intent-store';

/** A request older than this (e.g. made for a page that never consumed it) is dropped. */
export const CREATE_INTENT_TTL_MS = 10_000;

/**
 * Run `onCreate` (typically: open the create dialog) when someone asked to
 * create a `kind` record — from the command palette or the sidebar's quick
 * create menu. The request is consumed either way, so it fires once.
 */
export function useCreateIntent(kind: CreateKind, onCreate: () => void): void {
  const pending = useCreateIntentStore((s) => s.pending);
  const consume = useCreateIntentStore((s) => s.consume);
  const onCreateRef = useRef(onCreate);

  useEffect(() => {
    onCreateRef.current = onCreate;
  });

  useEffect(() => {
    if (pending?.kind !== kind) return;
    consume();
    if (Date.now() - pending.at <= CREATE_INTENT_TTL_MS) onCreateRef.current();
  }, [pending, kind, consume]);
}
