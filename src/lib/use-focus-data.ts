import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

/**
 * Re-runs `load` every time the screen gains focus; `loaded` flips after the
 * first result. Pass a stable function (module-level or useCallback-wrapped),
 * otherwise it re-fires on every render.
 */
export function useFocusData<T>(load: () => Promise<T>): { data: T | null; loaded: boolean } {
  const [data, setData] = useState<T | null>(null);
  const [loaded, setLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      void load().then((result) => {
        if (!alive) return;
        setData(result);
        setLoaded(true);
      });
      return () => {
        alive = false;
      };
    }, [load])
  );

  return { data, loaded };
}
