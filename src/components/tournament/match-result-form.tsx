"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Match, TournamentParticipant } from "@/types/tournament";
import { useCamp } from "@/components/camp-provider";

function SideLabel({
  participant,
  align = "left",
}: {
  participant?: TournamentParticipant;
  align?: "left" | "right";
}) {
  const playerName = participant?.player?.name ?? "—";
  const teamName = participant?.team_name ?? "—";

  return (
    <div className={align === "right" ? "text-right" : undefined}>
      <p className="truncate text-sm font-semibold sm:text-base">{playerName}</p>
      <p className="truncate text-xs text-white/45">{teamName}</p>
    </div>
  );
}

function parseOptionalInt(value: string): number | null {
  if (value.trim() === "") return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) return null;
  return n;
}

export function MatchResultForm({
  match,
  participants,
}: {
  match: Match;
  participants: TournamentParticipant[];
}) {
  const { actions } = useCamp();
  const [homeGoals, setHomeGoals] = useState("");
  const [awayGoals, setAwayGoals] = useState("");
  const [homePens, setHomePens] = useState("");
  const [awayPens, setAwayPens] = useState("");
  const [error, setError] = useState<string | null>(null);

  const home = participants.find((p) => p.id === match.home_participant_id);
  const away = participants.find((p) => p.id === match.away_participant_id);

  const needsPenaltiesOnTie =
    match.stage === "group_round_1" ||
    match.stage === "group_quarter" ||
    match.stage === "group_final" ||
    (match.stage === "grand_final" && match.leg === 3);

  if (match.status === "completed") {
    return (
      <div className="flex items-center justify-between gap-2 rounded-md border border-white/10 bg-black/20 px-3 py-3 sm:gap-3 sm:px-4">
        <div className="min-w-0 flex-1">
          <SideLabel participant={home} />
        </div>
        <div className="shrink-0 font-[family-name:var(--font-display)] text-2xl tracking-wider text-[var(--accent)] sm:text-3xl">
          {match.home_goals}–{match.away_goals}
          {match.decided_by_penalties && (
            <span className="ml-1 text-sm text-white/50 sm:ml-2 sm:text-base">
              ({match.home_penalties}–{match.away_penalties} pen)
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <SideLabel participant={away} align="right" />
        </div>
      </div>
    );
  }

  const tied =
    homeGoals !== "" &&
    awayGoals !== "" &&
    Number(homeGoals) === Number(awayGoals);

  const showPens = tied && needsPenaltiesOnTie;

  function onSave() {
    setError(null);

    const hg = Number(homeGoals);
    const ag = Number(awayGoals);

    if (
      homeGoals === "" ||
      awayGoals === "" ||
      !Number.isInteger(hg) ||
      !Number.isInteger(ag) ||
      hg < 0 ||
      ag < 0
    ) {
      setError("Informe o placar dos dois lados.");
      return;
    }

    const isTie = hg === ag;
    let homePenalties: number | null = null;
    let awayPenalties: number | null = null;

    if (isTie && needsPenaltiesOnTie) {
      homePenalties = parseOptionalInt(homePens);
      awayPenalties = parseOptionalInt(awayPens);

      if (homePenalties == null || awayPenalties == null) {
        setError("Empate: preencha os pênaltis dos dois lados.");
        return;
      }
      if (homePenalties === awayPenalties) {
        setError("Os pênaltis precisam ter um vencedor (placares diferentes).");
        return;
      }
    }

    try {
      actions.saveMatchResult(match.id, {
        homeGoals: hg,
        awayGoals: ag,
        homePenalties,
        awayPenalties,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao salvar");
    }
  }

  return (
    <div className="rounded-md border border-white/10 bg-black/20 p-4">
      <p className="mb-3 text-xs uppercase tracking-[0.16em] text-white/45">
        {match.round_label}
      </p>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2 sm:gap-3">
        <div className="min-w-0">
          <div className="mb-2">
            <SideLabel participant={home} />
          </div>
          <Input
            type="number"
            min={0}
            inputMode="numeric"
            value={homeGoals}
            onChange={(e) => {
              setHomeGoals(e.target.value);
              setError(null);
            }}
            placeholder="Gols"
          />
        </div>
        <span className="pb-3 text-white/40">×</span>
        <div className="min-w-0">
          <div className="mb-2">
            <SideLabel participant={away} align="right" />
          </div>
          <Input
            type="number"
            min={0}
            inputMode="numeric"
            value={awayGoals}
            onChange={(e) => {
              setAwayGoals(e.target.value);
              setError(null);
            }}
            placeholder="Gols"
            className="text-right"
          />
        </div>
      </div>

      {showPens && (
        <div className="mt-3 space-y-2">
          <p className="text-xs text-[var(--accent)]">
            Empate — informe os pênaltis para definir o vencedor
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              value={homePens}
              onChange={(e) => {
                setHomePens(e.target.value);
                setError(null);
              }}
              placeholder="Pênaltis"
            />
            <Input
              type="number"
              min={0}
              inputMode="numeric"
              value={awayPens}
              onChange={(e) => {
                setAwayPens(e.target.value);
                setError(null);
              }}
              placeholder="Pênaltis"
              className="text-right"
            />
          </div>
        </div>
      )}

      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}

      <Button
        className="mt-4 w-full"
        onClick={onSave}
        disabled={homeGoals === "" || awayGoals === ""}
      >
        Salvar Resultado
      </Button>
    </div>
  );
}
