"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Shuffle } from "lucide-react";
import { useCamp } from "@/components/camp-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Select } from "@/components/ui/input";
import { MatchResultForm } from "@/components/tournament/match-result-form";
import { BracketView } from "@/components/tournament/bracket-view";
import {
  formatCurrency,
  formatDate,
  formatTime,
  TOURNAMENT_STATUS_LABEL,
} from "@/lib/utils";

export default function TournamentDetailPage() {
  const params = useParams<{ id: string }>();
  const { store, ready, actions } = useCamp();
  const [tab, setTab] = useState<"inscritos" | "jogos" | "chave">("inscritos");
  const [playerId, setPlayerId] = useState("");
  const [teamName, setTeamName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const tournament = store.tournaments.find((t) => t.id === params.id);
  const participants = useMemo(
    () =>
      store.participants
        .filter((p) => p.tournament_id === params.id)
        .map((p) => ({
          ...p,
          player: store.players.find((pl) => pl.id === p.player_id),
        })),
    [store, params.id],
  );
  const matches = useMemo(
    () =>
      store.matches
        .filter((m) => m.tournament_id === params.id)
        .sort((a, b) => a.sort_order - b.sort_order || a.leg - b.leg),
    [store.matches, params.id],
  );

  const availablePlayers = store.players.filter(
    (p) => !participants.some((part) => part.player_id === p.id),
  );

  if (!ready) return <p className="text-white/50">Carregando…</p>;
  if (!tournament) {
    return <p className="text-white/50">Campeonato não encontrado.</p>;
  }

  const champion = participants.find(
    (p) => p.id === tournament.champion_participant_id,
  );
  const runnerUp = participants.find(
    (p) => p.id === tournament.runner_up_participant_id,
  );

  function onAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      actions.addParticipant(tournament!.id, {
        player_id: playerId,
        team_name: teamName,
      });
      setPlayerId("");
      setTeamName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
    }
  }

  function onDraw() {
    setError(null);
    try {
      actions.drawGroups(tournament!.id);
      setTab("jogos");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
    }
  }

  const canRegister =
    tournament.status === "registration" || tournament.status === "draft";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge>{TOURNAMENT_STATUS_LABEL[tournament.status]}</Badge>
            {tournament.status === "finished" && champion && (
              <Badge className="bg-[var(--accent)]/20 text-[var(--accent)]">
                Campeão: {champion.player?.name}
              </Badge>
            )}
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-wide break-words md:text-5xl lg:text-6xl">
            {tournament.name}
          </h1>
          <p className="mt-2 text-sm text-white/55 md:text-base">
            {formatDate(tournament.event_date)} ·{" "}
            {formatTime(tournament.event_time)} ·{" "}
            {formatCurrency(tournament.entry_fee)}
            {tournament.prize ? ` · ${tournament.prize}` : ""}
          </p>
          {tournament.status === "finished" && (
            <p className="mt-2 text-sm text-white/45">
              Campeão: {champion?.player?.name} ({champion?.team_name})
              {runnerUp
                ? ` · Vice: ${runnerUp.player?.name} (${runnerUp.team_name})`
                : ""}
            </p>
          )}
        </div>

        {canRegister && (
          <Button
            onClick={onDraw}
            disabled={participants.length !== 12}
            size="lg"
            className="w-full shrink-0 lg:w-auto"
          >
            <Shuffle className="h-4 w-4" />
            Sortear Grupos
          </Button>
        )}
      </div>

      {error && (
        <p className="rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="grid grid-cols-3 gap-1 rounded-lg border border-white/10 bg-black/20 p-1">
        {(
          [
            ["inscritos", "Inscritos"],
            ["jogos", "Jogos"],
            ["chave", "Chave"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-md px-2 py-2.5 text-center text-xs font-semibold transition sm:text-sm ${
              tab === key
                ? "bg-white/10 text-[var(--accent)]"
                : "text-white/50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "inscritos" && (
        <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
          {canRegister && (
            <form
              onSubmit={onAdd}
              className="h-fit space-y-3 rounded-lg border border-white/10 bg-black/20 p-5"
            >
              <h2 className="font-[family-name:var(--font-display)] text-2xl">
                Adicionar participante
              </h2>
              <p className="text-xs text-white/40">
                {participants.length}/{tournament.max_players} inscritos · formato
                Camp: 12 jogadores
              </p>
              <div>
                <Label>Jogador</Label>
                <Select
                  required
                  value={playerId}
                  onChange={(e) => setPlayerId(e.target.value)}
                >
                  <option value="">Selecione…</option>
                  {availablePlayers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Time</Label>
                <Input
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Ex: Real Madrid"
                />
              </div>
              <Button type="submit" className="w-full">
                Inscrever
              </Button>
            </form>
          )}

          <div className="space-y-3">
            {(["A", "B"] as const).map((group) => {
              const groupParts = participants.filter(
                (p) => p.group_key === group,
              );
              if (!tournament.started_at && group === "B") return null;
              if (!tournament.started_at && group === "A") {
                return (
                  <div
                    key="all"
                    className="rounded-lg border border-white/10 bg-black/20 p-5"
                  >
                    <h3 className="mb-3 font-[family-name:var(--font-display)] text-2xl">
                      Participantes
                    </h3>
                    <ul className="space-y-2">
                      {participants.map((p) => (
                        <li
                          key={p.id}
                          className="flex items-center justify-between gap-3 rounded-md border border-white/5 px-3 py-2"
                        >
                          <div>
                            <p className="font-medium">{p.player?.name}</p>
                            <p className="text-xs text-white/45">{p.team_name}</p>
                          </div>
                          {canRegister && (
                            <Button
                              size="sm"
                              variant="danger"
                              type="button"
                              onClick={() => {
                                try {
                                  actions.removeParticipant(p.id);
                                } catch (err) {
                                  setError(
                                    err instanceof Error
                                      ? err.message
                                      : "Erro",
                                  );
                                }
                              }}
                            >
                              Remover
                            </Button>
                          )}
                        </li>
                      ))}
                      {participants.length === 0 && (
                        <p className="text-sm text-white/40">
                          Nenhum inscrito ainda.
                        </p>
                      )}
                    </ul>
                  </div>
                );
              }
              if (!tournament.started_at) return null;
              return (
                <div
                  key={group}
                  className="rounded-lg border border-white/10 bg-black/20 p-5"
                >
                  <h3 className="mb-3 font-[family-name:var(--font-display)] text-2xl text-[var(--accent)]">
                    Grupo {group}
                  </h3>
                  <ul className="space-y-2">
                    {groupParts.map((p) => (
                      <li
                        key={p.id}
                        className="flex items-center justify-between rounded-md border border-white/5 px-3 py-2"
                      >
                        <div>
                          <p className="font-medium">{p.player?.name}</p>
                          <p className="text-xs text-white/45">{p.team_name}</p>
                        </div>
                        <span className="text-xs text-white/35">
                          seed {p.seed}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "jogos" && (
        <div className="space-y-6">
          {matches.length === 0 && (
            <p className="text-white/45">
              Sorteie os grupos para gerar os confrontos automaticamente.
            </p>
          )}
          {(
            [
              ["group_round_1", "1ª Fase"],
              ["group_quarter", "Quartas de Grupo"],
              ["group_final", "Finais de Grupo"],
              ["grand_final", "Final Geral"],
            ] as const
          ).map(([stage, label]) => {
            const stageMatches = matches.filter((m) => m.stage === stage);
            if (stageMatches.length === 0) return null;
            return (
              <section key={stage}>
                <h2 className="mb-3 font-[family-name:var(--font-display)] text-2xl tracking-wide">
                  {label}
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {stageMatches.map((m) => (
                    <MatchResultForm
                      key={m.id}
                      match={m}
                      participants={participants}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {tab === "chave" && (
        <BracketView matches={matches} participants={participants} />
      )}
    </div>
  );
}
