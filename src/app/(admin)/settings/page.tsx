"use client";

import { useState } from "react";
import { useCamp } from "@/components/camp-provider";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function SettingsPage() {
  const { store, ready, actions, seedDemo } = useCamp();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!ready) return <p className="text-white/50">Carregando…</p>;

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      actions.addBannedTeam(name);
      setName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent)]">
          Sistema
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-wide md:text-5xl">
          Configurações
        </h1>
      </div>

      <section className="rounded-lg border border-white/10 bg-black/20 p-5">
        <h2 className="mb-1 font-[family-name:var(--font-display)] text-2xl">
          Times especiais bloqueados
        </h2>
        <p className="mb-4 text-sm text-white/45">
          RN04 — lista configurável (Soccer Aid, All-Star, Classic XI…).
        </p>
        <ul className="mb-4 space-y-2">
          {store.bannedTeams.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between rounded-md border border-white/5 px-3 py-2"
            >
              <span>{t.name}</span>
              <Button
                size="sm"
                variant="danger"
                type="button"
                onClick={() => actions.removeBannedTeam(t.id)}
              >
                Remover
              </Button>
            </li>
          ))}
        </ul>
        <form onSubmit={onAdd} className="flex gap-2">
          <div className="flex-1">
            <Label className="sr-only">Nome do time</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Novo time bloqueado"
              required
            />
          </div>
          <Button type="submit">Adicionar</Button>
        </form>
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      </section>

      <section className="rounded-lg border border-white/10 bg-black/20 p-5">
        <h2 className="mb-1 font-[family-name:var(--font-display)] text-2xl">
          Dados locais
        </h2>
        <p className="mb-4 text-sm text-white/45">
          Modo local ativo (localStorage). Para produção, configure Supabase —
          veja o README e a migration em{" "}
          <code className="text-[var(--accent)]">supabase/migrations</code>.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" type="button" onClick={seedDemo}>
            Carregar dados demo
          </Button>
          <Button
            variant="danger"
            type="button"
            onClick={() => {
              localStorage.removeItem("camp-tournament-store-v1");
              window.location.reload();
            }}
          >
            Limpar dados locais
          </Button>
        </div>
      </section>
    </div>
  );
}
