import { useSyncExternalStore } from "react";

export interface Movimento {
  tipo: "entrada" | "saida";
  forma: string; // "dinheiro" | "pix" | "cartao" | ...
  valor: number;
  descricao: string;
  ts: string;
}

export interface Caixa {
  id: string;
  operador: string;
  aberturaEm: string;
  saldoInicial: number;
  movimentos: Movimento[];
}

interface State {
  caixa: Caixa | null;
  pendingAction: (() => void) | null;
  abrirOpen: boolean;
  fecharOpen: boolean;
}

let state: State = {
  caixa: null,
  pendingAction: null,
  abrirOpen: false,
  fecharOpen: false,
};

const listeners = new Set<() => void>();
function set(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
function getSnapshot() {
  return state;
}

export function useCaixa() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function getCaixa() {
  return state.caixa;
}

export function abrirCaixa(operador: string, saldoInicial: number) {
  const caixa: Caixa = {
    id: "CX-" + Date.now().toString().slice(-6),
    operador,
    aberturaEm: new Date().toISOString(),
    saldoInicial,
    movimentos: [],
  };
  const cb = state.pendingAction;
  set({ caixa, abrirOpen: false, pendingAction: null });
  cb?.();
}

export function fecharCaixa() {
  set({ caixa: null, fecharOpen: false });
}

export function registrarMovimento(m: Movimento) {
  if (!state.caixa) return;
  set({ caixa: { ...state.caixa, movimentos: [...state.caixa.movimentos, m] } });
}

/** Se o caixa está aberto, executa a ação. Caso contrário abre o dialog de abertura e roda a ação após abrir. */
export function requireCaixa(action: () => void) {
  if (state.caixa) {
    action();
    return;
  }
  set({ pendingAction: action, abrirOpen: true });
}

export function openAbrir() {
  set({ abrirOpen: true });
}
export function closeAbrir() {
  set({ abrirOpen: false, pendingAction: null });
}
export function openFechar() {
  set({ fecharOpen: true });
}
export function closeFechar() {
  set({ fecharOpen: false });
}

export function esperadoEmEspecie(c: Caixa) {
  return c.movimentos
    .filter((m) => m.forma === "dinheiro")
    .reduce((s, m) => s + (m.tipo === "entrada" ? m.valor : -m.valor), c.saldoInicial);
}

export function totalMovimentado(c: Caixa) {
  return c.movimentos.reduce((s, m) => s + (m.tipo === "entrada" ? m.valor : -m.valor), 0);
}
