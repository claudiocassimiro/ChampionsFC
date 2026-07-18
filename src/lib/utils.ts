import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(y, m - 1, d));
}

export function formatTime(time: string): string {
  return time.slice(0, 5);
}

export const TOURNAMENT_STATUS_LABEL: Record<string, string> = {
  draft: "Rascunho",
  registration: "Inscrições",
  drawn: "Grupos sorteados",
  group_stage: "Fase de grupos",
  group_quarters: "Quartas de grupo",
  group_finals: "Finais de grupo",
  grand_final: "Final geral",
  finished: "Encerrado",
};
