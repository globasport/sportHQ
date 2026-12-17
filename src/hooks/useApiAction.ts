"use client";
import { useCallback, useState } from "react";

// Shared busy/error handling for every admin form and button.
// run() returns the Response on success, or null (and sets `error`) on failure.
export function useApiAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = useCallback(async (request: () => Promise<Response>) => {
    setBusy(true);
    setError("");
    try {
      const res = await request();
      if (!res.ok) {
        setError((await res.json().catch(() => ({}))).error ?? "Something went wrong");
        return null;
      }
      return res;
    } catch {
      setError("Network error. Please try again.");
      return null;
    } finally {
      setBusy(false);
    }
  }, []);

  return { busy, error, setError, run };
}
