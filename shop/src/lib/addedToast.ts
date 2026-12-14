import { useSyncExternalStore } from "react";

// What the "added to cart" notice shows. Whoever adds a product calls announceAdded()
type Added = { id: number; name: string } | null;

let current: Added = null;
const listeners = new Set<() => void>();

export function announceAdded(name: string) {
  current = { id: (current?.id ?? 0) + 1, name };
  listeners.forEach((listener) => listener());
}

export function dismissAdded() {
  current = null;
  listeners.forEach((listener) => listener());
}

export function useAdded(): Added {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => null,
  );
}
