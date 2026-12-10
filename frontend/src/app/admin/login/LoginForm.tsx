"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError("E-poçt və ya parol yanlışdır.");
      setLoading(false);
      return;
    }
    // Full navigation so the refreshed session cookie is picked up by middleware.
    router.push("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit}>
      {error && <div className="adm__error">{error}</div>}
      <div className="adm__field">
        <label htmlFor="email">E-poçt</label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="adm__field">
        <label htmlFor="password">Parol</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <button className="adm__btn adm__btn--primary" type="submit" disabled={loading}>
        {loading ? "Daxil olunur…" : "Daxil ol"}
      </button>
    </form>
  );
}
