"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCamp } from "@/components/camp-provider";
import { Button } from "@/components/ui/button";
import { Input, Label, TextArea } from "@/components/ui/input";

export default function NewTournamentPage() {
  const { actions } = useCamp();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    event_date: new Date().toISOString().slice(0, 10),
    event_time: "20:00",
    entry_fee: "30",
    max_players: "12",
    prize: "",
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const id = actions.createTournament({
        name: form.name,
        event_date: form.event_date,
        event_time: form.event_time,
        entry_fee: Number(form.entry_fee),
        max_players: Number(form.max_players),
        prize: form.prize || undefined,
      });
      router.push(`/tournaments/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent)]">
          Criação
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-wide md:text-5xl">
          Novo campeonato
        </h1>
        <p className="mt-2 text-white/50">
          Preencha os dados básicos — depois adicione os 12 participantes.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-lg border border-white/10 bg-black/20 p-6"
      >
        <div>
          <Label htmlFor="name">Nome</Label>
          <Input
            id="name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="date">Data</Label>
            <Input
              id="date"
              type="date"
              required
              value={form.event_date}
              onChange={(e) => setForm({ ...form, event_date: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="time">Horário</Label>
            <Input
              id="time"
              type="time"
              required
              value={form.event_time}
              onChange={(e) => setForm({ ...form, event_time: e.target.value })}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="fee">Valor inscrição (R$)</Label>
            <Input
              id="fee"
              type="number"
              min={0}
              step="0.01"
              required
              value={form.entry_fee}
              onChange={(e) => setForm({ ...form, entry_fee: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="max">Máx. jogadores</Label>
            <Input
              id="max"
              type="number"
              min={2}
              required
              value={form.max_players}
              onChange={(e) =>
                setForm({ ...form, max_players: e.target.value })
              }
            />
          </div>
        </div>
        <div>
          <Label htmlFor="prize">Premiação</Label>
          <TextArea
            id="prize"
            value={form.prize}
            onChange={(e) => setForm({ ...form, prize: e.target.value })}
            placeholder="Ex: R$ 300 + troféu"
          />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <Button type="submit" className="w-full" size="lg">
          Criar campeonato
        </Button>
      </form>
    </div>
  );
}
