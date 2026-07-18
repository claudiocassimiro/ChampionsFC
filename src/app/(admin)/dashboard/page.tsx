"use client";

import Link from "next/link";
import { Trophy, Users, Medal, Plus, Sparkles } from "lucide-react";
import { useCamp } from "@/components/camp-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  formatCurrency,
  formatDate,
  formatTime,
  TOURNAMENT_STATUS_LABEL,
} from "@/lib/utils";

export default function DashboardPage() {
  const { store, ready, seedDemo } = useCamp();

  if (!ready) {
    return <p className="text-white/50">Carregando…</p>;
  }

  const active = store.tournaments.filter(
    (t) => t.status !== "finished" && t.status !== "draft",
  );
  const upcoming = store.tournaments.filter((t) => t.status === "registration");
  const finished = store.tournaments.filter((t) => t.status === "finished");
  const ranking = [...store.playerStats]
    .sort((a, b) => b.points - a.points)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="animate-rise">
          <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent)]">
            Painel
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-wide md:text-5xl lg:text-6xl">
            Dashboard
          </h1>
          <p className="mt-2 max-w-xl text-white/55">
            Campeonatos, jogadores e ranking em um só lugar — sem planilhas.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 animate-rise-delay sm:w-auto sm:flex-row">
          {store.players.length === 0 && (
            <Button variant="secondary" onClick={seedDemo} className="w-full sm:w-auto">
              <Sparkles className="h-4 w-4" />
              Dados demo
            </Button>
          )}
          <Link href="/tournaments/new" className="w-full sm:w-auto">
            <Button className="w-full">
              <Plus className="h-4 w-4" />
              Novo campeonato
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 animate-rise-delay">
        {[
          {
            label: "Ativos",
            value: active.length,
            icon: Trophy,
          },
          {
            label: "Próximos",
            value: upcoming.length,
            icon: Trophy,
          },
          {
            label: "Encerrados",
            value: finished.length,
            icon: Medal,
          },
          {
            label: "Jogadores",
            value: store.players.length,
            icon: Users,
          },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-lg border border-white/10 bg-black/20 p-5"
          >
            <div className="mb-3 flex items-center justify-between text-white/45">
              <span className="text-xs uppercase tracking-[0.16em]">{label}</span>
              <Icon className="h-4 w-4" />
            </div>
            <p className="font-[family-name:var(--font-display)] text-4xl text-[var(--accent)]">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-white/10 bg-black/20 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-wide">
              Campeonatos
            </h2>
            <Link
              href="/tournaments"
              className="text-sm text-[var(--accent)] hover:underline"
            >
              Ver todos
            </Link>
          </div>
          <div className="space-y-3">
            {store.tournaments.length === 0 && (
              <p className="text-sm text-white/45">
                Nenhum campeonato ainda. Crie o primeiro ou carregue dados demo.
              </p>
            )}
            {store.tournaments.slice(0, 5).map((t) => (
              <Link
                key={t.id}
                href={`/tournaments/${t.id}`}
                className="flex items-center justify-between gap-3 rounded-md border border-white/5 bg-white/[0.03] px-3 py-3 transition hover:border-white/15"
              >
                <div>
                  <p className="font-medium">{t.name}</p>
                  <p className="text-xs text-white/45">
                    {formatDate(t.event_date)} · {formatTime(t.event_time)} ·{" "}
                    {formatCurrency(t.entry_fee)}
                  </p>
                </div>
                <Badge>{TOURNAMENT_STATUS_LABEL[t.status]}</Badge>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-white/10 bg-black/20 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-wide">
              Top Ranking
            </h2>
            <Link
              href="/ranking"
              className="text-sm text-[var(--accent)] hover:underline"
            >
              Completo
            </Link>
          </div>
          <div className="space-y-2">
            {ranking.length === 0 && (
              <p className="text-sm text-white/45">
                Ranking vazio — finalize partidas para pontuar.
              </p>
            )}
            {ranking.map((s, i) => {
              const player = store.players.find((p) => p.id === s.player_id);
              return (
                <div
                  key={s.player_id}
                  className="flex items-center gap-3 rounded-md px-2 py-2"
                >
                  <span className="w-6 font-[family-name:var(--font-display)] text-xl text-white/35">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{player?.name}</p>
                    <p className="text-xs text-white/40">
                      {s.wins}V · {s.titles} títulos · SG{" "}
                      {s.goals_for - s.goals_against}
                    </p>
                  </div>
                  <span className="font-[family-name:var(--font-display)] text-xl text-[var(--accent)]">
                    {s.points}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
