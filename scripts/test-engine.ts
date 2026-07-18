import assert from "node:assert/strict";
import {
  assignGroups,
  classifyFromGroupRound1,
  generateGroupRound1,
  pickBestLoser,
  aggregateTwoLegs,
} from "../src/lib/tournament/engine";
import type { Match, TournamentParticipant } from "../src/types/tournament";

function participant(id: string, seed: number): TournamentParticipant {
  return {
    id,
    tournament_id: "t1",
    player_id: `p-${id}`,
    team_name: `Team ${id}`,
    group_key: "A",
    seed,
    created_at: new Date().toISOString(),
  };
}

let seq = 0;
const rng = () => {
  seq += 1;
  return (seq % 10) / 10;
};

const parts = Array.from({ length: 12 }, (_, i) =>
  participant(`id-${i}`, i + 1),
);
const groups = assignGroups(parts, rng);
assert.equal(groups.filter((g) => g.group_key === "A").length, 6);
assert.equal(groups.filter((g) => g.group_key === "B").length, 6);

const groupA = parts.slice(0, 6).map((p, i) => ({ ...p, seed: i + 1 }));
const drafts = generateGroupRound1("t1", "A", groupA);
assert.equal(drafts.length, 3);

const completed: Match[] = drafts.map((m, i) => ({
  id: `m${i}`,
  ...m,
  home_goals: i === 2 ? 1 : 3,
  away_goals: i === 2 ? 2 : 1,
  home_penalties: null,
  away_penalties: null,
  status: "completed" as const,
  decided_by_penalties: false,
  played_at: new Date().toISOString(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}));

const classified = classifyFromGroupRound1(completed, () => 0.1);
assert.equal(classified.winners.length, 3);
assert.equal(classified.qualified.length, 4);

const best = pickBestLoser(
  [
    { participantId: "a", goalsFor: 1, goalsAgainst: 3, goalDifference: -2 },
    { participantId: "b", goalsFor: 2, goalsAgainst: 3, goalDifference: -1 },
  ],
  () => 0,
);
assert.equal(best, "b");

const legs: Match[] = [
  {
    id: "1",
    tournament_id: "t",
    stage: "grand_final",
    group_key: null,
    round_label: "Ida",
    leg: 1,
    home_participant_id: "A",
    away_participant_id: "B",
    home_goals: 2,
    away_goals: 1,
    home_penalties: null,
    away_penalties: null,
    status: "completed",
    decided_by_penalties: false,
    sort_order: 0,
    played_at: null,
    created_at: "",
    updated_at: "",
  },
  {
    id: "2",
    tournament_id: "t",
    stage: "grand_final",
    group_key: null,
    round_label: "Volta",
    leg: 2,
    home_participant_id: "B",
    away_participant_id: "A",
    home_goals: 2,
    away_goals: 1,
    home_penalties: null,
    away_penalties: null,
    status: "completed",
    decided_by_penalties: false,
    sort_order: 1,
    played_at: null,
    created_at: "",
    updated_at: "",
  },
];

const agg = aggregateTwoLegs(legs, "A", "B");
assert.equal(agg.tied, true);

console.log("engine tests passed");
