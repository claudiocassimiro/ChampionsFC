"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { useCamp } from "@/components/camp-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  formatCurrency,
  formatDate,
  formatTime,
  TOURNAMENT_STATUS_LABEL,
} from "@/lib/utils";

export default function TournamentsPage() {
  const { store, ready } = useCamp();

  if (!ready) return <p className="text-white/50">Carregando…</p>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent)]">
            Competições
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-wide md:text-5xl">
            Campeonatos
          </h1>
        </div>
        <Link href="/tournaments/new" className="w-full sm:w-auto">
          <Button className="w-full">
            <Plus className="h-4 w-4" />
            Novo campeonato
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {store.tournaments.map((t) => {
          const count = store.participants.filter(
            (p) => p.tournament_id === t.id,
          ).length;
          return (
            <Link
              key={t.id}
              href={`/tournaments/${t.id}`}
              className="rounded-lg border border-white/10 bg-black/20 p-5 transition hover:border-[var(--accent)]/40"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-wide">
                  {t.name}
                </h2>
                <Badge>{TOURNAMENT_STATUS_LABEL[t.status]}</Badge>
              </div>
              <p className="text-sm text-white/55">
                {formatDate(t.event_date)} · {formatTime(t.event_time)}
              </p>
              <p className="mt-1 text-sm text-white/45">
                {count}/{t.max_players} jogadores · {formatCurrency(t.entry_fee)}
                {t.prize ? ` · ${t.prize}` : ""}
              </p>
            </Link>
          );
        })}
        {store.tournaments.length === 0 && (
          <p className="text-white/45 sm:col-span-2">
            Nenhum campeonato criado.
          </p>
        )}
      </div>
    </div>
  );
}
