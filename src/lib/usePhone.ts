import { useSyncExternalStore } from "react";

// A phone held either way round; tablets and narrow laptop windows stay on the desktop.
const QUERY = "(max-width: 767px), (max-height: 500px) and (pointer: coarse)";

const subscribe = (onChange: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", onChange);
  return () => m.removeEventListener("change", onChange);
};

export function usePhone() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}
