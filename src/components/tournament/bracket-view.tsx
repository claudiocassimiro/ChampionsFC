"use client";

import type { Match, TournamentParticipant } from "@/types/tournament";
import { getMatchWinnerId } from "@/lib/tournament/engine";
import { cn } from "@/lib/utils";

function Slot({
  label,
  player,
  team,
  active,
}: {
  label?: string;
  player?: string | null;
  team?: string | null;
  active?: boolean;
}) {
  const empty = !player && !team;

  return (
    <div
      className={cn(
        "rounded border px-2.5 py-2 text-sm sm:px-3",
        active
          ? "border-[var(--accent)]/50 bg-[var(--accent)]/10 text-[var(--accent)]"
          : "border-white/10 bg-black/25 text-white/80",
      )}
    >
      {label && (
        <p className="mb-0.5 text-[10px] uppercase tracking-wider text-white/40">
          {label}
        </p>
      )}
      {empty ? (
        <p className="truncate font-medium text-white/40">A definir</p>
      ) : (
        <>
          <p className="truncate font-semibold leading-tight">
            {player || "—"}
          </p>
          <p
            className={cn(
              "truncate text-[11px] leading-tight",
              active ? "text-[var(--accent)]/70" : "text-white/45",
            )}
          >
            {team || "—"}
          </p>
        </>
      )}
    </div>
  );
}

function participantInfo(
  id: string | null | undefined,
  participants: TournamentParticipant[],
): { player: string | null; team: string | null } {
  if (!id) return { player: null, team: null };
  const p = participants.find((x) => x.id === id);
  return {
    player: p?.player?.name ?? null,
    team: p?.team_name ?? null,
  };
}

export function BracketView({
  matches,
  participants,
}: {
  matches: Match[];
  participants: TournamentParticipant[];
}) {
  const byGroup = (group: "A" | "B") => ({
    r1: matches.filter(
      (m) => m.stage === "group_round_1" && m.group_key === group,
    ),
    qf: matches.filter(
      (m) => m.stage === "group_quarter" && m.group_key === group,
    ),
    final: matches.find(
      (m) => m.stage === "group_final" && m.group_key === group,
    ),
  });

  const a = byGroup("A");
  const b = byGroup("B");
  const grand = matches
    .filter((m) => m.stage === "grand_final")
    .sort((x, y) => x.leg - y.leg);

  const champA = a.final ? getMatchWinnerId(a.final) : null;
  const champB = b.final ? getMatchWinnerId(b.final) : null;

  function MatchRow({ match }: { match: Match }) {
    const home = participantInfo(match.home_participant_id, participants);
    const away = participantInfo(match.away_participant_id, participants);

    return (
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-1.5 sm:gap-2">
        <Slot player={home.player} team={home.team} />
        <span className="self-center text-[10px] text-white/30 sm:text-xs">
          {match.status === "completed"
            ? `${match.home_goals}–${match.away_goals}`
            : "vs"}
        </span>
        <Slot player={away.player} team={away.team} />
      </div>
    );
  }

  function GroupColumn({
    title,
    data,
  }: {
    title: string;
    data: ReturnType<typeof byGroup>;
  }) {
    return (
      <div className="space-y-4">
        <h3 className="font-[family-name:var(--font-display)] text-2xl tracking-wide text-[var(--accent)]">
          {title}
        </h3>
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-white/40">
            1ª Fase
          </p>
          <div className="space-y-2">
            {data.r1.map((m) => (
              <MatchRow key={m.id} match={m} />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-white/40">
            Quartas
          </p>
          <div className="space-y-2">
            {data.qf.length === 0 && <Slot label="Aguardando 1ª fase" />}
            {data.qf.map((m) => (
              <MatchRow key={m.id} match={m} />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-white/40">
            Final do Grupo
          </p>
          {data.final ? (
            <MatchRow match={data.final} />
          ) : (
            <Slot label="Aguardando quartas" />
          )}
        </div>
      </div>
    );
  }

  const champAInfo = participantInfo(champA, participants);
  const champBInfo = participantInfo(champB, participants);

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <GroupColumn title="Grupo A" data={a} />
        <GroupColumn title="Grupo B" data={b} />
      </div>

      <div className="rounded-lg border border-[var(--accent)]/25 bg-[var(--accent)]/5 p-4 sm:p-5">
        <h3 className="mb-4 font-[family-name:var(--font-display)] text-2xl tracking-wide text-[var(--accent)]">
          Final Geral
        </h3>
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <Slot
            label="Campeão Grupo A"
            player={champAInfo.player}
            team={champAInfo.team}
            active={Boolean(champA)}
          />
          <Slot
            label="Campeão Grupo B"
            player={champBInfo.player}
            team={champBInfo.team}
            active={Boolean(champB)}
          />
        </div>
        <div className="space-y-2">
          {grand.length === 0 && (
            <p className="text-sm text-white/45">
              Ida e volta serão geradas após as finais de grupo.
            </p>
          )}
          {grand.map((m) => {
            const home = participantInfo(m.home_participant_id, participants);
            const away = participantInfo(m.away_participant_id, participants);
            return (
              <div
                key={m.id}
                className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 rounded border border-white/10 bg-black/20 px-2 py-2 sm:gap-2 sm:px-3"
              >
                <Slot player={home.player} team={home.team} />
                <div className="text-center">
                  <p className="text-[9px] uppercase tracking-wider text-white/40 sm:text-[10px]">
                    {m.round_label}
                  </p>
                  <p className="font-[family-name:var(--font-display)] text-lg text-[var(--accent)] sm:text-xl">
                    {m.status === "completed"
                      ? `${m.home_goals}–${m.away_goals}`
                      : "vs"}
                  </p>
                </div>
                <Slot player={away.player} team={away.team} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
