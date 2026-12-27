"use client";

import { useEffect, useState } from "react";

/**
 * Whether a student is signed in. Starts false (matching the server HTML) and updates once the browser confirms a
 * session, so hydration never mismatches. Without Supabase settings (unit tests) it simply stays false.
 */
export function useSignedIn(): boolean {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    void (async () => {
      try {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active) return;
        setSignedIn(Boolean(user));
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          if (active) setSignedIn(Boolean(session?.user));
        });
        unsubscribe = () => data.subscription.unsubscribe();
        if (!active) unsubscribe();
      } catch {
        // Keep the signed-out links.
      }
    })();
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  return signedIn;
}
