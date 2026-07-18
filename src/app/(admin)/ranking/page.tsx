"use client";

import { useCamp } from "@/components/camp-provider";
import {
  computeWinRate,
  goalDifference,
} from "@/lib/tournament/engine";

export default function RankingPage() {
  const { store, ready } = useCamp();

  if (!ready) return <p className="text-white/50">Carregando…</p>;

  const ranking = [...store.playerStats].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const sgA = goalDifference(a.goals_for, a.goals_against);
    const sgB = goalDifference(b.goals_for, b.goals_against);
    if (sgB !== sgA) return sgB - sgA;
    return b.goals_for - a.goals_for;
  });

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent)]">
          Geral
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-wide md:text-5xl">
          Ranking
        </h1>
        <p className="mt-2 max-w-2xl text-white/50">
          Pontuação: título 10 · vice 5 · vitória 3 · gol marcado 1. Atualizado
          automaticamente a cada resultado.
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-white/10 bg-black/20">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-white/40">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Jogador</th>
              <th className="px-4 py-3">Campeonatos</th>
              <th className="px-4 py-3">Jogos</th>
              <th className="px-4 py-3">V</th>
              <th className="px-4 py-3">D</th>
              <th className="px-4 py-3">GM</th>
              <th className="px-4 py-3">GS</th>
              <th className="px-4 py-3">SG</th>
              <th className="px-4 py-3">Títulos</th>
              <th className="px-4 py-3">Vices</th>
              <th className="px-4 py-3">Aprov.</th>
              <th className="px-4 py-3">Pts</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map((s, i) => {
              const player = store.players.find((p) => p.id === s.player_id);
              return (
                <tr
                  key={s.player_id}
                  className="border-b border-white/5 hover:bg-white/[0.03]"
                >
                  <td className="px-4 py-3 font-[family-name:var(--font-display)] text-lg text-white/35">
                    {i + 1}
                  </td>
                  <td className="px-4 py-3 font-medium">{player?.name}</td>
                  <td className="px-4 py-3">{s.tournaments_played}</td>
                  <td className="px-4 py-3">{s.matches_played}</td>
                  <td className="px-4 py-3">{s.wins}</td>
                  <td className="px-4 py-3">{s.losses}</td>
                  <td className="px-4 py-3">{s.goals_for}</td>
                  <td className="px-4 py-3">{s.goals_against}</td>
                  <td className="px-4 py-3">
                    {goalDifference(s.goals_for, s.goals_against)}
                  </td>
                  <td className="px-4 py-3">{s.titles}</td>
                  <td className="px-4 py-3">{s.runner_ups}</td>
                  <td className="px-4 py-3">
                    {computeWinRate(s.wins, s.matches_played)}%
                  </td>
                  <td className="px-4 py-3 font-[family-name:var(--font-display)] text-xl text-[var(--accent)]">
                    {s.points}
                  </td>
                </tr>
              );
            })}
            {ranking.length === 0 && (
              <tr>
                <td
                  colSpan={13}
                  className="px-4 py-10 text-center text-white/40"
                >
                  Sem dados de ranking.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
