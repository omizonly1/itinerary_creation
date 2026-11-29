"use client";

import { useSyncExternalStore } from "react";

const subscribeNoop = () => () => {};

/**
 * Returns window.location.origin after hydration while staying "" during SSR
 * and initial hydration so client/server attributes match cleanly.
 */
export function useClientOrigin(): string {
  return useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => ""
  );
}

