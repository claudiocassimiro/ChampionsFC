import {
  aggregateTwoLegs,
  assignGroups,
  classifyFromGroupRound1,
  computeRankingPoints,
  generateGrandFinalLeg,
  generateGroupFinal,
  generateGroupQuarters,
  generateGroupRound1,
  getMatchLoserId,
  getMatchWinnerId,
  isBannedTeam,
} from "@/lib/tournament/engine";
import type {
  BannedTeam,
  Match,
  MatchResultInput,
  Player,
  PlayerStats,
  Tournament,
  TournamentParticipant,
  TournamentStatus,
} from "@/types/tournament";

const STORAGE_KEY = "camp-tournament-store-v1";

export interface CampStore {
  players: Player[];
  bannedTeams: BannedTeam[];
  tournaments: Tournament[];
  participants: TournamentParticipant[];
  matches: Match[];
  playerStats: PlayerStats[];
}

function uid(): string {
  return crypto.randomUUID();
}

function now(): string {
  return new Date().toISOString();
}

export function createEmptyStore(): CampStore {
  const created = now();
  return {
    players: [],
    bannedTeams: [
      { id: uid(), name: "Soccer Aid", created_at: created },
      { id: uid(), name: "All-Star", created_at: created },
      { id: uid(), name: "Classic XI", created_at: created },
      { id: uid(), name: "Icons", created_at: created },
      { id: uid(), name: "Heroes", created_at: created },
    ],
    tournaments: [],
    participants: [],
    matches: [],
    playerStats: [],
  };
}

export function loadStore(): CampStore {
  if (typeof window === "undefined") return createEmptyStore();
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const empty = createEmptyStore();
    saveStore(empty);
    return empty;
  }
  try {
    return JSON.parse(raw) as CampStore;
  } catch {
    const empty = createEmptyStore();
    saveStore(empty);
    return empty;
  }
}

export function saveStore(store: CampStore): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function ensureStats(store: CampStore, playerId: string): PlayerStats {
  let stats = store.playerStats.find((s) => s.player_id === playerId);
  if (!stats) {
    stats = {
      player_id: playerId,
      tournaments_played: 0,
      matches_played: 0,
      wins: 0,
      losses: 0,
      goals_for: 0,
      goals_against: 0,
      titles: 0,
      runner_ups: 0,
      points: 0,
      updated_at: now(),
    };
    store.playerStats.push(stats);
  }
  return stats;
}

function refreshPoints(stats: PlayerStats): void {
  stats.points = computeRankingPoints(stats);
  stats.updated_at = now();
}

function applyMatchToStats(
  store: CampStore,
  match: Match,
  participants: TournamentParticipant[],
): void {
  if (match.status !== "completed") return;
  const home = participants.find((p) => p.id === match.home_participant_id);
  const away = participants.find((p) => p.id === match.away_participant_id);
  if (!home || !away) return;

  const homeStats = ensureStats(store, home.player_id);
  const awayStats = ensureStats(store, away.player_id);
  const hg = match.home_goals ?? 0;
  const ag = match.away_goals ?? 0;

  homeStats.matches_played += 1;
  awayStats.matches_played += 1;
  homeStats.goals_for += hg;
  homeStats.goals_against += ag;
  awayStats.goals_for += ag;
  awayStats.goals_against += hg;

  const winnerId = getMatchWinnerId(match);
  if (winnerId === home.id) {
    homeStats.wins += 1;
    awayStats.losses += 1;
  } else if (winnerId === away.id) {
    awayStats.wins += 1;
    homeStats.losses += 1;
  }

  refreshPoints(homeStats);
  refreshPoints(awayStats);
}

function recomputeAllStats(store: CampStore): void {
  store.playerStats = store.players.map((p) => ({
    player_id: p.id,
    tournaments_played: 0,
    matches_played: 0,
    wins: 0,
    losses: 0,
    goals_for: 0,
    goals_against: 0,
    titles: 0,
    runner_ups: 0,
    points: 0,
    updated_at: now(),
  }));

  for (const tournament of store.tournaments) {
    const parts = store.participants.filter(
      (p) => p.tournament_id === tournament.id,
    );
    const uniquePlayers = new Set(parts.map((p) => p.player_id));
    for (const playerId of uniquePlayers) {
      const stats = ensureStats(store, playerId);
      stats.tournaments_played += 1;
      refreshPoints(stats);
    }

    const completed = store.matches.filter(
      (m) => m.tournament_id === tournament.id && m.status === "completed",
    );
    for (const match of completed) {
      applyMatchToStats(store, match, parts);
    }

    if (tournament.status === "finished") {
      if (tournament.champion_participant_id) {
        const champ = parts.find(
          (p) => p.id === tournament.champion_participant_id,
        );
        if (champ) {
          const s = ensureStats(store, champ.player_id);
          s.titles += 1;
          refreshPoints(s);
        }
      }
      if (tournament.runner_up_participant_id) {
        const vice = parts.find(
          (p) => p.id === tournament.runner_up_participant_id,
        );
        if (vice) {
          const s = ensureStats(store, vice.player_id);
          s.runner_ups += 1;
          refreshPoints(s);
        }
      }
    }
  }
}

export function createPlayer(
  store: CampStore,
  input: { name: string; phone?: string },
): Player {
  const player: Player = {
    id: uid(),
    name: input.name.trim(),
    phone: input.phone?.trim() || null,
    created_at: now(),
    updated_at: now(),
  };
  store.players.push(player);
  ensureStats(store, player.id);
  saveStore(store);
  return player;
}

export function updatePlayer(
  store: CampStore,
  id: string,
  input: { name: string; phone?: string },
): Player {
  const player = store.players.find((p) => p.id === id);
  if (!player) throw new Error("Jogador não encontrado.");
  player.name = input.name.trim();
  player.phone = input.phone?.trim() || null;
  player.updated_at = now();
  saveStore(store);
  return player;
}

export function deletePlayer(store: CampStore, id: string): void {
  const inTournament = store.participants.some((p) => p.player_id === id);
  if (inTournament) {
    throw new Error("Não é possível excluir jogador inscrito em campeonato.");
  }
  store.players = store.players.filter((p) => p.id !== id);
  store.playerStats = store.playerStats.filter((s) => s.player_id !== id);
  saveStore(store);
}

export function createTournament(
  store: CampStore,
  input: {
    name: string;
    event_date: string;
    event_time: string;
    entry_fee: number;
    max_players: number;
    prize?: string;
  },
): Tournament {
  const tournament: Tournament = {
    id: uid(),
    name: input.name.trim(),
    event_date: input.event_date,
    event_time: input.event_time,
    entry_fee: input.entry_fee,
    max_players: input.max_players,
    prize: input.prize?.trim() || null,
    status: "registration",
    champion_participant_id: null,
    runner_up_participant_id: null,
    started_at: null,
    finished_at: null,
    created_at: now(),
    updated_at: now(),
  };
  store.tournaments.push(tournament);
  saveStore(store);
  return tournament;
}

export function updateTournament(
  store: CampStore,
  id: string,
  input: Partial<
    Pick<
      Tournament,
      | "name"
      | "event_date"
      | "event_time"
      | "entry_fee"
      | "max_players"
      | "prize"
    >
  >,
): Tournament {
  const tournament = store.tournaments.find((t) => t.id === id);
  if (!tournament) throw new Error("Campeonato não encontrado.");
  if (tournament.status !== "draft" && tournament.status !== "registration") {
    throw new Error("Só é possível editar antes do início.");
  }
  Object.assign(tournament, input, { updated_at: now() });
  saveStore(store);
  return tournament;
}

export function addParticipant(
  store: CampStore,
  tournamentId: string,
  input: { player_id: string; team_name: string },
): TournamentParticipant {
  const tournament = store.tournaments.find((t) => t.id === tournamentId);
  if (!tournament) throw new Error("Campeonato não encontrado.");
  if (tournament.status !== "registration" && tournament.status !== "draft") {
    throw new Error("Inscrições encerradas.");
  }

  const banned = store.bannedTeams.map((b) => b.name);
  if (isBannedTeam(input.team_name, banned)) {
    throw new Error("Time especial não permitido.");
  }

  const existing = store.participants.filter(
    (p) => p.tournament_id === tournamentId,
  );
  if (existing.some((p) => p.player_id === input.player_id)) {
    throw new Error("Jogador já inscrito neste campeonato.");
  }
  if (existing.length >= tournament.max_players) {
    throw new Error("Limite de jogadores atingido.");
  }

  const participant: TournamentParticipant = {
    id: uid(),
    tournament_id: tournamentId,
    player_id: input.player_id,
    team_name: input.team_name.trim(),
    group_key: null,
    seed: null,
    created_at: now(),
  };
  store.participants.push(participant);
  if (tournament.status === "draft") tournament.status = "registration";
  tournament.updated_at = now();
  saveStore(store);
  return participant;
}

export function removeParticipant(
  store: CampStore,
  participantId: string,
): void {
  const participant = store.participants.find((p) => p.id === participantId);
  if (!participant) throw new Error("Participante não encontrado.");
  const tournament = store.tournaments.find(
    (t) => t.id === participant.tournament_id,
  );
  if (!tournament) throw new Error("Campeonato não encontrado.");
  if (tournament.status !== "registration" && tournament.status !== "draft") {
    throw new Error("Não é possível remover após o início.");
  }
  store.participants = store.participants.filter((p) => p.id !== participantId);
  tournament.updated_at = now();
  saveStore(store);
}

export function updateParticipantTeam(
  store: CampStore,
  participantId: string,
  teamName: string,
): void {
  const participant = store.participants.find((p) => p.id === participantId);
  if (!participant) throw new Error("Participante não encontrado.");
  const tournament = store.tournaments.find(
    (t) => t.id === participant.tournament_id,
  );
  if (!tournament) throw new Error("Campeonato não encontrado.");
  if (tournament.started_at || tournament.status !== "registration") {
    throw new Error("Não é possível alterar o time após o início.");
  }
  if (isBannedTeam(teamName, store.bannedTeams.map((b) => b.name))) {
    throw new Error("Time especial não permitido.");
  }
  participant.team_name = teamName.trim();
  saveStore(store);
}

export function drawGroups(store: CampStore, tournamentId: string): void {
  const tournament = store.tournaments.find((t) => t.id === tournamentId);
  if (!tournament) throw new Error("Campeonato não encontrado.");
  if (tournament.status !== "registration") {
    throw new Error("Sorteio só é permitido na fase de inscrições.");
  }

  const participants = store.participants.filter(
    (p) => p.tournament_id === tournamentId,
  );
  if (participants.length !== 12) {
    throw new Error(
      `Formato Camp exige 12 jogadores (6 por grupo). Atual: ${participants.length}.`,
    );
  }

  const assignments = assignGroups(participants);
  for (const a of assignments) {
    const p = participants.find((x) => x.id === a.id);
    if (p) {
      p.group_key = a.group_key;
      p.seed = a.seed;
    }
  }

  store.matches = store.matches.filter((m) => m.tournament_id !== tournamentId);

  for (const group of ["A", "B"] as const) {
    const groupParts = participants.filter((p) => p.group_key === group);
    const drafts = generateGroupRound1(tournamentId, group, groupParts);
    for (const draft of drafts) {
      store.matches.push({
        id: uid(),
        ...draft,
        home_goals: null,
        away_goals: null,
        home_penalties: null,
        away_penalties: null,
        status: "scheduled",
        decided_by_penalties: false,
        played_at: null,
        created_at: now(),
        updated_at: now(),
      });
    }
  }

  tournament.status = "group_stage";
  tournament.started_at = now();
  tournament.updated_at = now();
  saveStore(store);
}

function groupMatches(
  store: CampStore,
  tournamentId: string,
  stage: Match["stage"],
  groupKey: "A" | "B",
): Match[] {
  return store.matches
    .filter(
      (m) =>
        m.tournament_id === tournamentId &&
        m.stage === stage &&
        m.group_key === groupKey,
    )
    .sort((a, b) => a.sort_order - b.sort_order);
}

function allCompleted(matches: Match[]): boolean {
  return matches.length > 0 && matches.every((m) => m.status === "completed");
}

function maybeAdvanceGroups(store: CampStore, tournament: Tournament): void {
  const tournamentId = tournament.id;

  for (const group of ["A", "B"] as const) {
    const r1 = groupMatches(store, tournamentId, "group_round_1", group);
    const quarters = groupMatches(store, tournamentId, "group_quarter", group);

    if (allCompleted(r1) && quarters.length === 0) {
      const { winners, bestLoserId } = classifyFromGroupRound1(r1);
      const drafts = generateGroupQuarters(
        tournamentId,
        group,
        winners,
        bestLoserId,
      );
      for (const draft of drafts) {
        store.matches.push({
          id: uid(),
          ...draft,
          home_goals: null,
          away_goals: null,
          home_penalties: null,
          away_penalties: null,
          status: "scheduled",
          decided_by_penalties: false,
          played_at: null,
          created_at: now(),
          updated_at: now(),
        });
      }
      tournament.status = "group_quarters";
    }

    const q = groupMatches(store, tournamentId, "group_quarter", group);
    const finals = groupMatches(store, tournamentId, "group_final", group);
    if (allCompleted(q) && finals.length === 0 && q.length === 2) {
      const finalists = q.map((m) => getMatchWinnerId(m)! ) as [string, string];
      const draft = generateGroupFinal(tournamentId, group, finalists);
      store.matches.push({
        id: uid(),
        ...draft,
        home_goals: null,
        away_goals: null,
        home_penalties: null,
        away_penalties: null,
        status: "scheduled",
        decided_by_penalties: false,
        played_at: null,
        created_at: now(),
        updated_at: now(),
      });
      tournament.status = "group_finals";
    }
  }

  const finalA = groupMatches(store, tournamentId, "group_final", "A");
  const finalB = groupMatches(store, tournamentId, "group_final", "B");
  const grand = store.matches.filter(
    (m) => m.tournament_id === tournamentId && m.stage === "grand_final",
  );

  if (
    allCompleted(finalA) &&
    allCompleted(finalB) &&
    grand.length === 0 &&
    finalA.length === 1 &&
    finalB.length === 1
  ) {
    const champA = getMatchWinnerId(finalA[0])!;
    const champB = getMatchWinnerId(finalB[0])!;
    const draft = generateGrandFinalLeg(tournamentId, champA, champB, 1);
    store.matches.push({
      id: uid(),
      ...draft,
      home_goals: null,
      away_goals: null,
      home_penalties: null,
      away_penalties: null,
      status: "scheduled",
      decided_by_penalties: false,
      played_at: null,
      created_at: now(),
      updated_at: now(),
    });
    tournament.status = "grand_final";
  }
}

function maybeAdvanceGrandFinal(
  store: CampStore,
  tournament: Tournament,
): void {
  const legs = store.matches
    .filter(
      (m) => m.tournament_id === tournament.id && m.stage === "grand_final",
    )
    .sort((a, b) => a.leg - b.leg);

  if (!allCompleted(legs)) return;

  const leg1 = legs.find((m) => m.leg === 1);
  if (!leg1?.home_participant_id || !leg1.away_participant_id) return;

  const champA = leg1.home_participant_id;
  const champB = leg1.away_participant_id;

  if (legs.length === 1) {
    const draft = generateGrandFinalLeg(tournament.id, champA, champB, 2);
    store.matches.push({
      id: uid(),
      ...draft,
      home_goals: null,
      away_goals: null,
      home_penalties: null,
      away_penalties: null,
      status: "scheduled",
      decided_by_penalties: false,
      played_at: null,
      created_at: now(),
      updated_at: now(),
    });
    return;
  }

  if (legs.length === 2) {
    const { tied } = aggregateTwoLegs(legs, champA, champB);
    if (tied) {
      const draft = generateGrandFinalLeg(tournament.id, champA, champB, 3);
      store.matches.push({
        id: uid(),
        ...draft,
        home_goals: null,
        away_goals: null,
        home_penalties: null,
        away_penalties: null,
        status: "scheduled",
        decided_by_penalties: false,
        played_at: null,
        created_at: now(),
        updated_at: now(),
      });
      return;
    }

    const { goalsA, goalsB } = aggregateTwoLegs(legs, champA, champB);
    tournament.champion_participant_id = goalsA > goalsB ? champA : champB;
    tournament.runner_up_participant_id = goalsA > goalsB ? champB : champA;
    tournament.status = "finished";
    tournament.finished_at = now();
    tournament.updated_at = now();
    recomputeAllStats(store);
    return;
  }

  // Leg 3 completed — winner by score or penalties
  const leg3 = legs.find((m) => m.leg === 3)!;
  const winner = getMatchWinnerId(leg3);
  const loser = getMatchLoserId(leg3);
  if (!winner || !loser) return;

  tournament.champion_participant_id = winner;
  tournament.runner_up_participant_id = loser;
  tournament.status = "finished";
  tournament.finished_at = now();
  tournament.updated_at = now();
  recomputeAllStats(store);
}

export function saveMatchResult(
  store: CampStore,
  matchId: string,
  input: MatchResultInput,
): void {
  const match = store.matches.find((m) => m.id === matchId);
  if (!match) throw new Error("Partida não encontrada.");
  if (match.status === "completed") {
    throw new Error("Resultado já registrado.");
  }

  const isKnockout =
    match.stage === "group_quarter" ||
    match.stage === "group_final" ||
    (match.stage === "grand_final" && match.leg === 3);

  const tied = input.homeGoals === input.awayGoals;
  const needsPens = isKnockout && tied;

  if (needsPens) {
    if (
      input.homePenalties == null ||
      input.awayPenalties == null ||
      input.homePenalties === input.awayPenalties
    ) {
      throw new Error("Empate exige pênaltis com vencedor.");
    }
  }

  // Regular group round 1 cannot end tied without a winner for classification
  if (match.stage === "group_round_1" && tied) {
    if (
      input.homePenalties == null ||
      input.awayPenalties == null ||
      input.homePenalties === input.awayPenalties
    ) {
      throw new Error(
        "Empate na fase de grupos: informe pênaltis para definir vencedor.",
      );
    }
  }

  match.home_goals = input.homeGoals;
  match.away_goals = input.awayGoals;
  match.home_penalties = input.homePenalties ?? null;
  match.away_penalties = input.awayPenalties ?? null;
  match.decided_by_penalties = Boolean(
    input.homePenalties != null && input.awayPenalties != null,
  );
  match.status = "completed";
  match.played_at = now();
  match.updated_at = now();

  const tournament = store.tournaments.find((t) => t.id === match.tournament_id);
  if (!tournament) throw new Error("Campeonato não encontrado.");

  maybeAdvanceGroups(store, tournament);
  if (tournament.status === "grand_final" || match.stage === "grand_final") {
    maybeAdvanceGrandFinal(store, tournament);
  }

  // Keep status progressive
  const statusOrder: TournamentStatus[] = [
    "draft",
    "registration",
    "drawn",
    "group_stage",
    "group_quarters",
    "group_finals",
    "grand_final",
    "finished",
  ];
  // Status already set by advance helpers
  void statusOrder;

  recomputeAllStats(store);
  tournament.updated_at = now();
  saveStore(store);
}

export function addBannedTeam(store: CampStore, name: string): BannedTeam {
  if (isBannedTeam(name, store.bannedTeams.map((b) => b.name))) {
    throw new Error("Time já está na lista.");
  }
  const team: BannedTeam = {
    id: uid(),
    name: name.trim(),
    created_at: now(),
  };
  store.bannedTeams.push(team);
  saveStore(store);
  return team;
}

export function removeBannedTeam(store: CampStore, id: string): void {
  store.bannedTeams = store.bannedTeams.filter((t) => t.id !== id);
  saveStore(store);
}

export function seedDemoData(store: CampStore): void {
  if (store.players.length > 0) return;

  const names = [
    "Leo Silva",
    "Rafa Costa",
    "Bruno Alves",
    "Diego Santos",
    "Caio Mendes",
    "Pedro Lima",
    "Thiago Rocha",
    "André Souza",
    "Lucas Martins",
    "Felipe Nunes",
    "Gustavo Dias",
    "Henrique Pinto",
  ];

  for (const name of names) {
    createPlayer(store, { name });
  }

  const tournament = createTournament(store, {
    name: "Camp Open #1",
    event_date: new Date().toISOString().slice(0, 10),
    event_time: "20:00",
    entry_fee: 30,
    max_players: 12,
    prize: "R$ 300 + troféu",
  });

  const teams = [
    "Real Madrid",
    "Manchester City",
    "Bayern Munich",
    "PSG",
    "Liverpool",
    "Barcelona",
    "Arsenal",
    "Inter",
    "Chelsea",
    "Juventus",
    "Dortmund",
    "Atlético Madrid",
  ];

  store.players.forEach((player, i) => {
    addParticipant(store, tournament.id, {
      player_id: player.id,
      team_name: teams[i],
    });
  });

  saveStore(store);
}
