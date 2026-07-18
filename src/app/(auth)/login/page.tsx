"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!isSupabaseConfigured()) {
        document.cookie = "camp_local_mode=1; path=/; max-age=31536000";
        router.push("/dashboard");
        return;
      }

      const { createBrowserClient } = await import("@/lib/supabase/client");
      const supabase = createBrowserClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) throw authError;
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha no login");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center pitch-bg px-4">
      <div className="pointer-events-none fixed inset-0 pitch-lines opacity-40" />
      <div className="relative z-10 w-full max-w-md rounded-lg border border-white/10 bg-black/30 p-8 backdrop-blur">
        <p className="font-[family-name:var(--font-display)] text-5xl tracking-wide text-[var(--accent)]">
          CAMP
        </p>
        <p className="mt-1 text-sm text-white/50">Tournament Manager · Admin</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          {!isSupabaseConfigured() ? (
            <p className="rounded-md border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-3 py-2 text-sm text-[var(--cream)]">
              Modo local: clique em entrar para usar o app sem Supabase.
            </p>
          ) : (
            <>
              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </>
          )}
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Entrando…" : "Entrar"}
          </Button>
        </form>
      </div>
    </div>
  );
}
