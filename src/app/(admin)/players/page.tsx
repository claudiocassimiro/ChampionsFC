"use client";

import { useState } from "react";
import { useCamp } from "@/components/camp-provider";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { computeWinRate, goalDifference } from "@/lib/tournament/engine";

export default function PlayersPage() {
  const { store, ready, actions } = useCamp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!ready) return <p className="text-white/50">Carregando…</p>;

  function resetForm() {
    setName("");
    setPhone("");
    setEditingId(null);
    setError(null);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        actions.updatePlayer(editingId, { name, phone });
      } else {
        actions.createPlayer({ name, phone });
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
    }
  }

  function onEdit(id: string) {
    const player = store.players.find((p) => p.id === id);
    if (!player) return;
    setEditingId(id);
    setName(player.name);
    setPhone(player.phone ?? "");
  }

  function onDelete(id: string) {
    setError(null);
    try {
      actions.deletePlayer(id);
      if (editingId === id) resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent)]">
          Cadastro
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl tracking-wide md:text-5xl">
          Jogadores
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <form
          onSubmit={onSubmit}
          className="h-fit rounded-lg border border-white/10 bg-black/20 p-5"
        >
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-2xl">
            {editingId ? "Editar" : "Novo jogador"}
          </h2>
          <div className="mb-3">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <Label htmlFor="phone">Telefone (opcional)</Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          {error && <p className="mb-3 text-sm text-red-400">{error}</p>}
          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              {editingId ? "Salvar" : "Criar"}
            </Button>
            {editingId && (
              <Button type="button" variant="secondary" onClick={resetForm}>
                Cancelar
              </Button>
            )}
          </div>
        </form>

        <div className="overflow-x-auto rounded-lg border border-white/10 bg-black/20">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-white/40">
              <tr>
                <th className="px-4 py-3 font-medium">Nome</th>
                <th className="px-4 py-3 font-medium">Jogos</th>
                <th className="px-4 py-3 font-medium">V/D</th>
                <th className="px-4 py-3 font-medium">SG</th>
                <th className="px-4 py-3 font-medium">Títulos</th>
                <th className="px-4 py-3 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {store.players.map((player) => {
                const stats = store.playerStats.find(
                  (s) => s.player_id === player.id,
                );
                return (
                  <tr
                    key={player.id}
                    className="border-b border-white/5 hover:bg-white/[0.03]"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium">{player.name}</p>
                      {player.phone && (
                        <p className="text-xs text-white/40">{player.phone}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">{stats?.matches_played ?? 0}</td>
                    <td className="px-4 py-3">
                      {stats?.wins ?? 0}/{stats?.losses ?? 0}
                      <span className="ml-1 text-white/35">
                        (
                        {computeWinRate(
                          stats?.wins ?? 0,
                          stats?.matches_played ?? 0,
                        )}
                        %)
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {goalDifference(
                        stats?.goals_for ?? 0,
                        stats?.goals_against ?? 0,
                      )}
                    </td>
                    <td className="px-4 py-3">{stats?.titles ?? 0}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          type="button"
                          onClick={() => onEdit(player.id)}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          type="button"
                          onClick={() => onDelete(player.id)}
                        >
                          Excluir
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {store.players.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-white/40"
                  >
                    Nenhum jogador cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
