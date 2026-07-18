"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  addBannedTeam,
  addParticipant,
  createEmptyStore,
  createPlayer,
  createTournament,
  deletePlayer,
  drawGroups,
  loadStore,
  removeBannedTeam,
  removeParticipant,
  saveMatchResult,
  saveStore,
  seedDemoData,
  updateParticipantTeam,
  updatePlayer,
  updateTournament,
  type CampStore,
} from "@/lib/store/local-store";
import type { MatchResultInput } from "@/types/tournament";

interface CampContextValue {
  store: CampStore;
  ready: boolean;
  refresh: () => void;
  seedDemo: () => void;
  actions: {
    createPlayer: (input: { name: string; phone?: string }) => void;
    updatePlayer: (id: string, input: { name: string; phone?: string }) => void;
    deletePlayer: (id: string) => void;
    createTournament: (input: {
      name: string;
      event_date: string;
      event_time: string;
      entry_fee: number;
      max_players: number;
      prize?: string;
    }) => string;
    updateTournament: (
      id: string,
      input: Parameters<typeof updateTournament>[2],
    ) => void;
    addParticipant: (
      tournamentId: string,
      input: { player_id: string; team_name: string },
    ) => void;
    removeParticipant: (participantId: string) => void;
    updateParticipantTeam: (participantId: string, teamName: string) => void;
    drawGroups: (tournamentId: string) => void;
    saveMatchResult: (matchId: string, input: MatchResultInput) => void;
    addBannedTeam: (name: string) => void;
    removeBannedTeam: (id: string) => void;
  };
}

const CampContext = createContext<CampContextValue | null>(null);

export function CampProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<CampStore>(createEmptyStore);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => {
    setStore(loadStore());
  }, []);

  useEffect(() => {
    refresh();
    setReady(true);
    document.cookie = "camp_local_mode=1; path=/; max-age=31536000";
  }, [refresh]);

  const mutate = useCallback((fn: (s: CampStore) => void) => {
    // Apply outside setState so validation errors can be caught by callers
    const next = structuredClone(store);
    fn(next);
    saveStore(next);
    setStore(loadStore());
  }, [store]);

  const value = useMemo<CampContextValue>(
    () => ({
      store,
      ready,
      refresh,
      seedDemo: () =>
        mutate((s) => {
          seedDemoData(s);
        }),
      actions: {
        createPlayer: (input) => mutate((s) => createPlayer(s, input)),
        updatePlayer: (id, input) => mutate((s) => updatePlayer(s, id, input)),
        deletePlayer: (id) => mutate((s) => deletePlayer(s, id)),
        createTournament: (input) => {
          const next = structuredClone(store);
          const created = createTournament(next, input);
          saveStore(next);
          setStore(loadStore());
          return created.id;
        },
        updateTournament: (id, input) =>
          mutate((s) => updateTournament(s, id, input)),
        addParticipant: (tournamentId, input) =>
          mutate((s) => addParticipant(s, tournamentId, input)),
        removeParticipant: (participantId) =>
          mutate((s) => removeParticipant(s, participantId)),
        updateParticipantTeam: (participantId, teamName) =>
          mutate((s) => updateParticipantTeam(s, participantId, teamName)),
        drawGroups: (tournamentId) =>
          mutate((s) => drawGroups(s, tournamentId)),
        saveMatchResult: (matchId, input) =>
          mutate((s) => saveMatchResult(s, matchId, input)),
        addBannedTeam: (name) => mutate((s) => addBannedTeam(s, name)),
        removeBannedTeam: (id) => mutate((s) => removeBannedTeam(s, id)),
      },
    }),
    [store, ready, refresh, mutate],
  );

  return <CampContext.Provider value={value}>{children}</CampContext.Provider>;
}

export function useCamp() {
  const ctx = useContext(CampContext);
  if (!ctx) throw new Error("useCamp must be used within CampProvider");
  return ctx;
}
