import type {
  GroupKey,
  LoserCandidate,
  Match,
  MatchResultInput,
  NewMatchDraft,
  TournamentParticipant,
} from "@/types/tournament";

/** Fisher–Yates shuffle (pure, seeded optional via rng). */
export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * RN: Embaralha e distribui igualmente em Grupo A e Grupo B.
 */
export function assignGroups(
  participants: TournamentParticipant[],
  rng: () => number = Math.random,
): { id: string; group_key: GroupKey; seed: number }[] {
  const shuffled = shuffle(participants, rng);
  const mid = Math.ceil(shuffled.length / 2);
  return shuffled.map((p, index) => ({
    id: p.id,
    group_key: (index < mid ? "A" : "B") as GroupKey,
    seed: index + 1,
  }));
}

/**
 * RN05–RN06: 3 confrontos, cada jogador joga uma vez.
 * Exige 6 jogadores no grupo (formato Camp).
 */
export function generateGroupRound1(
  tournamentId: string,
  groupKey: GroupKey,
  participants: TournamentParticipant[],
): NewMatchDraft[] {
  if (participants.length !== 6) {
    throw new Error(
      `Grupo ${groupKey} precisa de exatamente 6 jogadores (recebeu ${participants.length}).`,
    );
  }

  const ordered = [...participants].sort(
    (a, b) => (a.seed ?? 0) - (b.seed ?? 0),
  );

  const pairs: [number, number][] = [
    [0, 1],
    [2, 3],
    [4, 5],
  ];

  return pairs.map(([homeIdx, awayIdx], i) => ({
    tournament_id: tournamentId,
    stage: "group_round_1" as const,
    group_key: groupKey,
    round_label: `Grupo ${groupKey} — Jogo ${i + 1}`,
    leg: 1,
    home_participant_id: ordered[homeIdx].id,
    away_participant_id: ordered[awayIdx].id,
    sort_order: i,
  }));
}

export function getMatchWinnerId(
  match: Pick<
    Match,
    | "home_participant_id"
    | "away_participant_id"
    | "home_goals"
    | "away_goals"
    | "home_penalties"
    | "away_penalties"
    | "decided_by_penalties"
    | "status"
  >,
): string | null {
  if (match.status !== "completed") return null;
  if (match.home_goals === null || match.away_goals === null) return null;

  if (match.home_goals > match.away_goals) return match.home_participant_id;
  if (match.away_goals > match.home_goals) return match.away_participant_id;

  if (match.decided_by_penalties) {
    const hp = match.home_penalties ?? 0;
    const ap = match.away_penalties ?? 0;
    if (hp > ap) return match.home_participant_id;
    if (ap > hp) return match.away_participant_id;
  }

  return null;
}

export function getMatchLoserId(
  match: Parameters<typeof getMatchWinnerId>[0],
): string | null {
  const winner = getMatchWinnerId(match);
  if (!winner) return null;
  if (winner === match.home_participant_id) return match.away_participant_id;
  return match.home_participant_id;
}

/**
 * RN07–RN08: vencedores + melhor perdedor.
 * Critérios: melhor saldo → mais gols marcados → empate (organização/sorteio).
 */
export function pickBestLoser(
  losers: LoserCandidate[],
  rng: () => number = Math.random,
): string {
  if (losers.length === 0) {
    throw new Error("Nenhum perdedor para classificar.");
  }

  const ranked = [...losers].sort((a, b) => {
    if (b.goalDifference !== a.goalDifference) {
      return b.goalDifference - a.goalDifference;
    }
    if (b.goalsFor !== a.goalsFor) {
      return b.goalsFor - a.goalsFor;
    }
    return 0;
  });

  const best = ranked[0];
  const tied = ranked.filter(
    (l) =>
      l.goalDifference === best.goalDifference &&
      l.goalsFor === best.goalsFor,
  );

  if (tied.length === 1) return tied[0].participantId;
  return shuffle(tied, rng)[0].participantId;
}

export function classifyFromGroupRound1(
  matches: Match[],
  rng: () => number = Math.random,
): { qualified: string[]; bestLoserId: string; winners: string[] } {
  const completed = matches.filter((m) => m.status === "completed");
  if (completed.length !== 3) {
    throw new Error("A primeira fase do grupo precisa de 3 resultados.");
  }

  const winners: string[] = [];
  const losers: LoserCandidate[] = [];

  for (const match of completed) {
    const winnerId = getMatchWinnerId(match);
    const loserId = getMatchLoserId(match);
    if (!winnerId || !loserId) {
      throw new Error("Partida empatada sem decisão na fase de grupos.");
    }

    winners.push(winnerId);

    const isHomeLoser = loserId === match.home_participant_id;
    const goalsFor = isHomeLoser
      ? (match.home_goals ?? 0)
      : (match.away_goals ?? 0);
    const goalsAgainst = isHomeLoser
      ? (match.away_goals ?? 0)
      : (match.home_goals ?? 0);

    losers.push({
      participantId: loserId,
      goalsFor,
      goalsAgainst,
      goalDifference: goalsFor - goalsAgainst,
    });
  }

  const bestLoserId = pickBestLoser(losers, rng);
  return {
    winners,
    bestLoserId,
    qualified: [...winners, bestLoserId],
  };
}

/**
 * Quartas: 2 confrontos entre 4 classificados.
 * Emparelhamento: V1×BL, V2×V3 (por ordem dos confrontos).
 */
export function generateGroupQuarters(
  tournamentId: string,
  groupKey: GroupKey,
  winners: string[],
  bestLoserId: string,
): NewMatchDraft[] {
  if (winners.length !== 3) {
    throw new Error("Esperados 3 vencedores para as quartas do grupo.");
  }

  return [
    {
      tournament_id: tournamentId,
      stage: "group_quarter",
      group_key: groupKey,
      round_label: `Grupo ${groupKey} — Quartas 1`,
      leg: 1,
      home_participant_id: winners[0],
      away_participant_id: bestLoserId,
      sort_order: 0,
    },
    {
      tournament_id: tournamentId,
      stage: "group_quarter",
      group_key: groupKey,
      round_label: `Grupo ${groupKey} — Quartas 2`,
      leg: 1,
      home_participant_id: winners[1],
      away_participant_id: winners[2],
      sort_order: 1,
    },
  ];
}

export function generateGroupFinal(
  tournamentId: string,
  groupKey: GroupKey,
  finalists: [string, string],
): NewMatchDraft {
  return {
    tournament_id: tournamentId,
    stage: "group_final",
    group_key: groupKey,
    round_label: `Final Grupo ${groupKey}`,
    leg: 1,
    home_participant_id: finalists[0],
    away_participant_id: finalists[1],
    sort_order: 0,
  };
}

export function generateGrandFinalLeg(
  tournamentId: string,
  championA: string,
  championB: string,
  leg: number,
): NewMatchDraft {
  const home = leg === 2 ? championB : championA;
  const away = leg === 2 ? championA : championB;

  return {
    tournament_id: tournamentId,
    stage: "grand_final",
    group_key: null,
    round_label:
      leg === 1
        ? "Final Geral — Ida"
        : leg === 2
          ? "Final Geral — Volta"
          : "Final Geral — Desempate",
    leg,
    home_participant_id: home,
    away_participant_id: away,
    sort_order: leg - 1,
  };
}

export function aggregateTwoLegs(
  legs: Match[],
  participantA: string,
  participantB: string,
): { goalsA: number; goalsB: number; tied: boolean } {
  let goalsA = 0;
  let goalsB = 0;

  for (const match of legs) {
    if (match.status !== "completed") continue;
    const hg = match.home_goals ?? 0;
    const ag = match.away_goals ?? 0;

    if (match.home_participant_id === participantA) {
      goalsA += hg;
      goalsB += ag;
    } else {
      goalsA += ag;
      goalsB += hg;
    }
  }

  return { goalsA, goalsB, tied: goalsA === goalsB };
}

export function validateResult(
  input: MatchResultInput,
  requiresPenalties: boolean,
): string | null {
  if (
    !Number.isInteger(input.homeGoals) ||
    !Number.isInteger(input.awayGoals) ||
    input.homeGoals < 0 ||
    input.awayGoals < 0
  ) {
    return "Placar inválido.";
  }

  if (requiresPenalties || input.homeGoals === input.awayGoals) {
    if (requiresPenalties && input.homeGoals !== input.awayGoals) {
      // third-leg or knockout with pens only when tied — caller decides
    }
  }

  if (
    input.homePenalties != null ||
    input.awayPenalties != null ||
    requiresPenalties
  ) {
    const hp = input.homePenalties;
    const ap = input.awayPenalties;
    if (
      hp == null ||
      ap == null ||
      !Number.isInteger(hp) ||
      !Number.isInteger(ap) ||
      hp < 0 ||
      ap < 0 ||
      hp === ap
    ) {
      return "Informe o placar de pênaltis (sem empate).";
    }
  }

  return null;
}

export function isBannedTeam(
  teamName: string,
  bannedTeams: string[],
): boolean {
  const normalized = teamName.trim().toLowerCase();
  return bannedTeams.some((b) => b.trim().toLowerCase() === normalized);
}

export function computeWinRate(wins: number, matches: number): number {
  if (matches === 0) return 0;
  return Math.round((wins / matches) * 1000) / 10;
}

export function goalDifference(goalsFor: number, goalsAgainst: number): number {
  return goalsFor - goalsAgainst;
}

/** Ranking points: title 10, vice 5, win 3, draw n/a (eliminação), gol marcado 1 */
export function computeRankingPoints(stats: {
  titles: number;
  runner_ups: number;
  wins: number;
  goals_for: number;
}): number {
  return (
    stats.titles * 10 +
    stats.runner_ups * 5 +
    stats.wins * 3 +
    stats.goals_for * 1
  );
}
