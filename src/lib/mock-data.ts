// Mock dataset for the SIAH demo UI (Painel Operacional + Portal do Cliente).

export interface Cidade {
  id: string;
  nome: string;
  uf: string;
}

export interface Embarcacao {
  id: string;
  nome: string;
  tipo: "Rede e Quarto" | "Cadeiras";
  capacidadePax: number;
  capacidadeCargaKg: number;
  registro?: string;
  ativa: boolean;
  /** URLs (ou data URLs) das fotos da embarcação. A primeira é a capa. */
  fotos?: string[];
  /** Serviços oferecidos a bordo. */
  servicos?: string[];
}

/**
 * Um trecho é uma rota fixa da empresa (ex.: Manaus → Coari) com horário-padrão.
 * As escalas (paradas ordenadas) vivem em `TrechoEscala`.
 */
export interface Trecho {
  id: string;
  nome: string;
  horaSaidaPadrao: string; // HH:mm
  duracaoHorasEstimada: number;
  ativo: boolean;
}

/**
 * Ponto ordenado por onde a viagem passa. `posicao = 0` é a origem.
 * Uma passagem entre A e B só é válida se pos(A) < pos(B).
 */
export interface TrechoEscala {
  id: string;
  trechoId: string;
  cidadeId: string;
  posicao: number;
  /** Hora estimada de passagem por essa escala (HH:mm), no fuso da empresa. */
  horaEstimada: string;
}

/**
 * Tarifa cadastrada manualmente pela empresa para um par embarque/desembarque
 * dentro de um trecho. Preços não são calculados por distância.
 */
export interface TabelaPrecoPassagem {
  id: string;
  trechoId: string;
  cidadeEmbarqueId: string;
  cidadeDesembarqueId: string;
  valor: number;
}

export interface Viagem {
  id: string;
  trechoId: string;
  embarcacaoId: string;
  dataSaida: string; // ISO
  horaSaida: string;
  horaChegada: string;
  vagasOcupadas: number;
  alimentacao: boolean;
  status: "programada" | "em andamento" | "concluída" | "cancelada";
  // ─ conveniências derivadas (denormalizadas para UI) ───────────────────
  embarcacao: string; // nome
  origem: string;
  destino: string;
  escalas: string[];
  vagas: number; // capacidade da embarcação
  duracaoHoras: number;
  valorBase: number;
}

export interface FormaPagamento {
  id: string;
  idEmpresaCriadora: string | null; // null = padrão do sistema
  descricao: string;
  label: string; // alias legível para telas de venda (== descricao)
  categoria: "dinheiro" | "pix" | "cartao" | "voucher" | "faturado" | "outro";
}

export interface EmpresaFormaPagamento {
  formaId: string;
  ativo: boolean;
}

export interface CondicaoPagamento {
  id: string;
  idEmpresaCriadora: string | null;
  descricao: string;
}

export interface EmpresaCondicaoPagamento {
  condicaoId: string;
  ativo: boolean;
}

export interface FormaCondicaoPagamento {
  formaId: string;
  condicaoId: string;
}

// ─── Seed ──────────────────────────────────────────────────────────────────

export const cidades: Cidade[] = [
  { id: "man", nome: "Manaus", uf: "AM" },
  { id: "ira", nome: "Iranduba", uf: "AM" },
  { id: "mac", nome: "Manacapuru", uf: "AM" },
  { id: "ana", nome: "Anamã", uf: "AM" },
  { id: "cod", nome: "Codajás", uf: "AM" },
  { id: "coa", nome: "Coari", uf: "AM" },
  { id: "tef", nome: "Tefé", uf: "AM" },
  { id: "par", nome: "Parintins", uf: "AM" },
  { id: "itc", nome: "Itacoatiara", uf: "AM" },
  { id: "stm", nome: "Santarém", uf: "PA" },
];

export const embarcacoes: Embarcacao[] = [
  { id: "e1", nome: "A7 Almirante", tipo: "Rede e Quarto", capacidadePax: 250, capacidadeCargaKg: 15000, registro: "AM-A7-0001", ativa: true, servicos: ["Wi-fi", "Alimentação", "Ar-condicionado", "Bebedouro"], fotos: ["https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&q=80"] },
  { id: "e2", nome: "A7 Estrela do Rio", tipo: "Cadeiras", capacidadePax: 180, capacidadeCargaKg: 8000, registro: "AM-A7-0002", ativa: true, servicos: ["Ar-condicionado", "Banheiro"], fotos: ["https://images.unsplash.com/photo-1518623489648-a173ef7824f3?w=1200&q=80"] },
  { id: "e3", nome: "A7 Boto Cor de Rosa", tipo: "Rede e Quarto", capacidadePax: 320, capacidadeCargaKg: 22000, registro: "AM-A7-0003", ativa: true, servicos: ["Wi-fi", "Alimentação", "Espaço pet", "Bebedouro"], fotos: ["https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1200&q=80"] },
  { id: "e4", nome: "A7 Cidade Flutuante", tipo: "Cadeiras", capacidadePax: 140, capacidadeCargaKg: 5000, registro: "AM-A7-0004", ativa: true, servicos: ["Banheiro", "Acessibilidade"], fotos: [] },
];

export const trechos: Trecho[] = [
  { id: "t1", nome: "Manaus → Coari", horaSaidaPadrao: "18:00", duracaoHorasEstimada: 20, ativo: true },
  { id: "t2", nome: "Manaus → Parintins", horaSaidaPadrao: "20:00", duracaoHorasEstimada: 14, ativo: true },
  { id: "t3", nome: "Manaus → Tefé", horaSaidaPadrao: "17:30", duracaoHorasEstimada: 39.5, ativo: true },
  { id: "t4", nome: "Manaus → Santarém", horaSaidaPadrao: "19:00", duracaoHorasEstimada: 27, ativo: true },
];

export const trechoEscalas: TrechoEscala[] = [
  // t1: Manaus → Iranduba → Manacapuru → Anamã → Codajás → Coari
  { id: "te1", trechoId: "t1", cidadeId: "man", posicao: 0, horaEstimada: "18:00" },
  { id: "te2", trechoId: "t1", cidadeId: "ira", posicao: 1, horaEstimada: "19:30" },
  { id: "te3", trechoId: "t1", cidadeId: "mac", posicao: 2, horaEstimada: "22:00" },
  { id: "te4", trechoId: "t1", cidadeId: "ana", posicao: 3, horaEstimada: "03:30" },
  { id: "te5", trechoId: "t1", cidadeId: "cod", posicao: 4, horaEstimada: "09:00" },
  { id: "te6", trechoId: "t1", cidadeId: "coa", posicao: 5, horaEstimada: "14:00" },
  // t2
  { id: "te7", trechoId: "t2", cidadeId: "man", posicao: 0, horaEstimada: "20:00" },
  { id: "te8", trechoId: "t2", cidadeId: "itc", posicao: 1, horaEstimada: "01:30" },
  { id: "te9", trechoId: "t2", cidadeId: "par", posicao: 2, horaEstimada: "10:00" },
  // t3
  { id: "te10", trechoId: "t3", cidadeId: "man", posicao: 0, horaEstimada: "17:30" },
  { id: "te11", trechoId: "t3", cidadeId: "mac", posicao: 1, horaEstimada: "21:30" },
  { id: "te12", trechoId: "t3", cidadeId: "cod", posicao: 2, horaEstimada: "05:00" },
  { id: "te13", trechoId: "t3", cidadeId: "coa", posicao: 3, horaEstimada: "10:00" },
  { id: "te14", trechoId: "t3", cidadeId: "tef", posicao: 4, horaEstimada: "09:00" },
  // t4
  { id: "te15", trechoId: "t4", cidadeId: "man", posicao: 0, horaEstimada: "19:00" },
  { id: "te16", trechoId: "t4", cidadeId: "par", posicao: 1, horaEstimada: "09:00" },
  { id: "te17", trechoId: "t4", cidadeId: "stm", posicao: 2, horaEstimada: "22:00" },
];

export const tabelaPrecoPassagem: TabelaPrecoPassagem[] = [
  // t1 combinações
  { id: "p1", trechoId: "t1", cidadeEmbarqueId: "man", cidadeDesembarqueId: "ira", valor: 40 },
  { id: "p2", trechoId: "t1", cidadeEmbarqueId: "man", cidadeDesembarqueId: "mac", valor: 70 },
  { id: "p3", trechoId: "t1", cidadeEmbarqueId: "man", cidadeDesembarqueId: "cod", valor: 140 },
  { id: "p4", trechoId: "t1", cidadeEmbarqueId: "man", cidadeDesembarqueId: "coa", valor: 180 },
  { id: "p5", trechoId: "t1", cidadeEmbarqueId: "ira", cidadeDesembarqueId: "ana", valor: 90 },
  { id: "p6", trechoId: "t1", cidadeEmbarqueId: "mac", cidadeDesembarqueId: "coa", valor: 120 },
  // t2
  { id: "p7", trechoId: "t2", cidadeEmbarqueId: "man", cidadeDesembarqueId: "par", valor: 220 },
  { id: "p8", trechoId: "t2", cidadeEmbarqueId: "man", cidadeDesembarqueId: "itc", valor: 90 },
  // t3
  { id: "p9", trechoId: "t3", cidadeEmbarqueId: "man", cidadeDesembarqueId: "tef", valor: 260 },
  { id: "p10", trechoId: "t3", cidadeEmbarqueId: "man", cidadeDesembarqueId: "coa", valor: 190 },
  // t4
  { id: "p11", trechoId: "t4", cidadeEmbarqueId: "man", cidadeDesembarqueId: "stm", valor: 320 },
  { id: "p12", trechoId: "t4", cidadeEmbarqueId: "man", cidadeDesembarqueId: "par", valor: 210 },
];

const viagensBase: Array<Omit<Viagem, "embarcacao" | "origem" | "destino" | "escalas" | "vagas" | "duracaoHoras" | "valorBase">> = [
  { id: "v1", trechoId: "t1", embarcacaoId: "e1", dataSaida: "2026-07-08", horaSaida: "18:00", horaChegada: "14:00", vagasOcupadas: 182, alimentacao: true, status: "programada" },
  { id: "v2", trechoId: "t2", embarcacaoId: "e2", dataSaida: "2026-07-09", horaSaida: "20:00", horaChegada: "10:00", vagasOcupadas: 96, alimentacao: true, status: "programada" },
  { id: "v3", trechoId: "t3", embarcacaoId: "e3", dataSaida: "2026-07-10", horaSaida: "17:30", horaChegada: "09:00", vagasOcupadas: 208, alimentacao: true, status: "programada" },
  { id: "v4", trechoId: "t4", embarcacaoId: "e4", dataSaida: "2026-07-11", horaSaida: "19:00", horaChegada: "22:00", vagasOcupadas: 45, alimentacao: false, status: "programada" },
  { id: "v5", trechoId: "t1", embarcacaoId: "e1", dataSaida: "2026-07-12", horaSaida: "18:00", horaChegada: "14:00", vagasOcupadas: 60, alimentacao: true, status: "programada" },
];

function _enrichViagem(v: (typeof viagensBase)[number]): Viagem {
  const emb = embarcacoes.find((e) => e.id === v.embarcacaoId);
  const t = trechos.find((tr) => tr.id === v.trechoId);
  const escalas = trechoEscalas
    .filter((e) => e.trechoId === v.trechoId)
    .sort((a, b) => a.posicao - b.posicao)
    .map((e) => cidades.find((c) => c.id === e.cidadeId)?.nome ?? e.cidadeId);
  const origem = escalas[0] ?? "";
  const destino = escalas[escalas.length - 1] ?? "";
  const precoDireto = tabelaPrecoPassagem.find(
    (p) =>
      p.trechoId === v.trechoId &&
      cidades.find((c) => c.id === p.cidadeEmbarqueId)?.nome === origem &&
      cidades.find((c) => c.id === p.cidadeDesembarqueId)?.nome === destino,
  );
  return {
    ...v,
    embarcacao: emb?.nome ?? "",
    origem,
    destino,
    escalas,
    vagas: emb?.capacidadePax ?? 0,
    duracaoHoras: t?.duracaoHorasEstimada ?? 0,
    valorBase: precoDireto?.valor ?? 0,
  };
}

export const viagens: Viagem[] = viagensBase.map(_enrichViagem);

export const formasPagamento: FormaPagamento[] = [
  { id: "din", idEmpresaCriadora: null, descricao: "Dinheiro", label: "Dinheiro", categoria: "dinheiro" },
  { id: "pix", idEmpresaCriadora: null, descricao: "PIX", label: "PIX", categoria: "pix" },
  { id: "deb", idEmpresaCriadora: null, descricao: "Cartão Débito", label: "Cartão Débito", categoria: "cartao" },
  { id: "cre", idEmpresaCriadora: null, descricao: "Cartão Crédito", label: "Cartão Crédito", categoria: "cartao" },
  { id: "fat", idEmpresaCriadora: null, descricao: "Faturado", label: "Faturado", categoria: "faturado" },
  { id: "va7", idEmpresaCriadora: "a7", descricao: "Vale A7 (interno)", label: "Vale A7 (interno)", categoria: "voucher" },
];

export const empresaFormasPagamento: EmpresaFormaPagamento[] = [
  { formaId: "din", ativo: true },
  { formaId: "pix", ativo: true },
  { formaId: "deb", ativo: true },
  { formaId: "cre", ativo: true },
  { formaId: "fat", ativo: false },
  { formaId: "va7", ativo: true },
];

export const condicoesPagamento: CondicaoPagamento[] = [
  { id: "avista", idEmpresaCriadora: null, descricao: "À vista" },
  { id: "fat07", idEmpresaCriadora: null, descricao: "Faturado 7 dias" },
  { id: "fat15", idEmpresaCriadora: null, descricao: "Faturado 15 dias" },
  { id: "fat30", idEmpresaCriadora: null, descricao: "Faturado 30 dias" },
  { id: "cre2x", idEmpresaCriadora: null, descricao: "Parcelado 2x sem juros" },
  { id: "cre3x", idEmpresaCriadora: null, descricao: "Parcelado 3x sem juros" },
];

export const empresaCondicoesPagamento: EmpresaCondicaoPagamento[] = [
  { condicaoId: "avista", ativo: true },
  { condicaoId: "fat07", ativo: true },
  { condicaoId: "fat15", ativo: true },
  { condicaoId: "fat30", ativo: false },
  { condicaoId: "cre2x", ativo: true },
  { condicaoId: "cre3x", ativo: true },
];

/** Combinações forma × condição consideradas válidas para venda. */
export const formaCondicaoPagamento: FormaCondicaoPagamento[] = [
  { formaId: "din", condicaoId: "avista" },
  { formaId: "pix", condicaoId: "avista" },
  { formaId: "deb", condicaoId: "avista" },
  { formaId: "cre", condicaoId: "avista" },
  { formaId: "cre", condicaoId: "cre2x" },
  { formaId: "cre", condicaoId: "cre3x" },
  { formaId: "fat", condicaoId: "fat07" },
  { formaId: "fat", condicaoId: "fat15" },
  { formaId: "va7", condicaoId: "avista" },
];

// ─── Helpers ───────────────────────────────────────────────────────────────

export function nomeCidade(id: string) {
  return cidades.find((c) => c.id === id)?.nome ?? id;
}

export function escalasDoTrecho(trechoId: string) {
  return trechoEscalas
    .filter((e) => e.trechoId === trechoId)
    .sort((a, b) => a.posicao - b.posicao);
}

export function escalasNomes(trechoId: string): string[] {
  return escalasDoTrecho(trechoId).map((e) => nomeCidade(e.cidadeId));
}

export function embarcacao(id: string): Embarcacao | undefined {
  return embarcacoes.find((e) => e.id === id);
}

export function trecho(id: string): Trecho | undefined {
  return trechos.find((t) => t.id === id);
}

export function vagasDaViagem(v: Viagem) {
  const emb = embarcacao(v.embarcacaoId);
  const cap = emb?.capacidadePax ?? 0;
  return { capacidade: cap, ocupadas: v.vagasOcupadas, disponiveis: Math.max(0, cap - v.vagasOcupadas) };
}

export interface ViagemResumo {
  viagem: Viagem;
  trecho: Trecho;
  embarcacao: Embarcacao;
  escalas: string[];
  origem: string;
  destino: string;
}

export function viagemResumo(v: Viagem): ViagemResumo | null {
  const t = trecho(v.trechoId);
  const emb = embarcacao(v.embarcacaoId);
  if (!t || !emb) return null;
  const escalas = escalasNomes(v.trechoId);
  return {
    viagem: v,
    trecho: t,
    embarcacao: emb,
    escalas,
    origem: escalas[0] ?? "",
    destino: escalas[escalas.length - 1] ?? "",
  };
}

/** Busca viagens cuja sequência de escalas contém embarque antes de desembarque. */
export function buscarViagens(embarque: string, desembarque: string, data?: string) {
  return viagens.filter((v) => {
    const escalas = escalasNomes(v.trechoId);
    const i = escalas.indexOf(embarque);
    const j = escalas.indexOf(desembarque);
    if (i === -1 || j === -1 || i >= j) return false;
    if (data && v.dataSaida !== data) return false;
    const { disponiveis } = vagasDaViagem(v);
    return disponiveis > 0 && (v.status === "programada" || v.status === "em andamento");
  });
}

/**
 * Consulta a tabela de preços cadastrada pela empresa.
 * Se a combinação exata não existir, faz um fallback proporcional
 * (base do trecho × proporção de escalas) para manter as telas navegáveis
 * durante o demo. Em produção, o esperado é retornar null.
 */
export function precoTrecho(v: Viagem, embarque: string, desembarque: string): number {
  const eId = cidades.find((c) => c.nome === embarque)?.id;
  const dId = cidades.find((c) => c.nome === desembarque)?.id;
  if (eId && dId) {
    const preco = tabelaPrecoPassagem.find(
      (p) => p.trechoId === v.trechoId && p.cidadeEmbarqueId === eId && p.cidadeDesembarqueId === dId,
    );
    if (preco) return preco.valor;
  }
  // Fallback proporcional
  const escalas = escalasNomes(v.trechoId);
  const i = escalas.indexOf(embarque);
  const j = escalas.indexOf(desembarque);
  const total = Math.max(1, escalas.length - 1);
  const trecho = Math.max(0, j - i);
  const base = v.valorBase || 180;
  return Math.max(40, Math.round((base * trecho) / total));
}

/** Verifica se a combinação tem tarifa oficial cadastrada. */
export function temTarifaCadastrada(v: Viagem, embarque: string, desembarque: string): boolean {
  const eId = cidades.find((c) => c.nome === embarque)?.id;
  const dId = cidades.find((c) => c.nome === desembarque)?.id;
  if (!eId || !dId) return false;
  return tabelaPrecoPassagem.some(
    (p) => p.trechoId === v.trechoId && p.cidadeEmbarqueId === eId && p.cidadeDesembarqueId === dId,
  );
}

// ─── Encomendas & Cargas ───────────────────────────────────────────────────

export interface Encomenda {
  id: string;
  codigo: string;
  viagemId: string;
  remetente: string;
  destinatario: string;
  itens: number;
  valor: number;
  origem: string;
  destino: string;
  status: "coletada" | "em trânsito" | "entregue" | "cancelada";
  criadoEm: string;
}

export const encomendas: Encomenda[] = [
  { id: "en1", codigo: "ENC-000821", viagemId: "v1", remetente: "Maria S. Almeida", destinatario: "João P. Rocha", itens: 2, valor: 45, origem: "Manaus", destino: "Codajás", status: "em trânsito", criadoEm: "2026-07-05" },
  { id: "en2", codigo: "ENC-000822", viagemId: "v2", remetente: "Comercial Ribeiro ME", destinatario: "Ana C. Silva", itens: 1, valor: 25, origem: "Manaus", destino: "Parintins", status: "coletada", criadoEm: "2026-07-06" },
  { id: "en3", codigo: "ENC-000823", viagemId: "v3", remetente: "Farmácia BemViver", destinatario: "Posto de Saúde Tefé", itens: 4, valor: 120, origem: "Manaus", destino: "Tefé", status: "coletada", criadoEm: "2026-07-06" },
  { id: "en4", codigo: "ENC-000818", viagemId: "v1", remetente: "Otávio Mendes", destinatario: "Rita Mendes", itens: 1, valor: 30, origem: "Iranduba", destino: "Coari", status: "entregue", criadoEm: "2026-07-02" },
];

export interface Carga {
  id: string;
  codigo: string;
  viagemId: string;
  remetente: string;
  destinatario: string;
  pesoKg: number;
  volumes: number;
  temNF: boolean;
  chaveNF?: string;
  valor: number;
  origem: string;
  destino: string;
  status: "coletada" | "em trânsito" | "entregue" | "cancelada";
  criadoEm: string;
}

export const cargas: Carga[] = [
  { id: "c1", codigo: "CG-004501", viagemId: "v1", remetente: "Distribuidora Amazonas Ltda", destinatario: "Mercado Central Coari", pesoKg: 2400, volumes: 48, temNF: true, chaveNF: "3526 0714 2000 0100 0155 0100 0000 0158 2312 3456 78", valor: 1850, origem: "Manaus", destino: "Coari", status: "coletada", criadoEm: "2026-07-05" },
  { id: "c2", codigo: "CG-004502", viagemId: "v3", remetente: "Tintas Rio Negro SA", destinatario: "Casa & Cor Tefé", pesoKg: 850, volumes: 22, temNF: true, chaveNF: "3526 0714 2000 0300 0155 0100 0000 0289 4412 8890 22", valor: 620, origem: "Manaus", destino: "Tefé", status: "em trânsito", criadoEm: "2026-07-04" },
  { id: "c3", codigo: "CG-004498", viagemId: "v2", remetente: "Pedro H. Nogueira", destinatario: "Auto Peças Parintins", pesoKg: 320, volumes: 6, temNF: false, valor: 240, origem: "Manaus", destino: "Parintins", status: "entregue", criadoEm: "2026-07-01" },
];

export const faixasEncomenda = [
  { id: "f1", label: "Documentos / envelopes", valor: 15 },
  { id: "f2", label: "Pequeno — até 2 kg", valor: 25 },
  { id: "f3", label: "Médio — 2 a 5 kg", valor: 40 },
  { id: "f4", label: "Grande — 5 a 10 kg", valor: 70 },
  { id: "f5", label: "Volume — acima de 10 kg", valor: 120 },
];

// ─── Perfis & Usuários ─────────────────────────────────────────────────────

/**
 * Perfil (papel/cargo) configurável pela empresa. Um perfil por si só não
 * concede permissões — elas serão vinculadas via perfil_permissao no futuro.
 */
export interface Perfil {
  id: string;
  nome: string;
  criadoEm: string; // ISO
}

/**
 * Usuário do sistema — quem loga e opera o painel. Diferente de "Pessoa"
 * (passageiro/remetente/destinatário), tem login, senha e um perfil associado.
 */
export interface Usuario {
  id: string;
  login: string;
  senha: string; // demo: texto puro. Em produção → hash server-side.
  nome: string;
  perfilId: string | null;
  ativo: boolean;
  criadoEm: string;
}

export const perfis: Perfil[] = [
  { id: "pf-adm", nome: "Administrador", criadoEm: "2026-01-04" },
  { id: "pf-ger", nome: "Gerente", criadoEm: "2026-01-04" },
  { id: "pf-cx", nome: "Operador de Caixa", criadoEm: "2026-02-11" },
  { id: "pf-at", nome: "Atendente", criadoEm: "2026-03-02" },
];

export const usuarios: Usuario[] = [
  { id: "u1", login: "admin", senha: "••••••", nome: "Ana Ribeiro", perfilId: "pf-adm", ativo: true, criadoEm: "2026-01-04" },
  { id: "u2", login: "j.carvalho", senha: "••••••", nome: "Joana Carvalho", perfilId: "pf-ger", ativo: true, criadoEm: "2026-02-12" },
  { id: "u3", login: "m.souza", senha: "••••••", nome: "Marcos Souza", perfilId: "pf-cx", ativo: true, criadoEm: "2026-03-08" },
  { id: "u4", login: "l.pinto", senha: "••••••", nome: "Letícia Pinto", perfilId: "pf-at", ativo: false, criadoEm: "2026-04-01" },
];

export function nomePerfil(id: string | null | undefined): string {
  if (!id) return "Sem perfil";
  return perfis.find((p) => p.id === id)?.nome ?? "Sem perfil";
}

// ─── Permissões ────────────────────────────────────────────────────────────

/**
 * Catálogo fixo de ações que o sistema sabe restringir. Cada permissão
 * pertence a um módulo (agrupador de UI) e possui uma chave técnica única.
 */
export type ModuloPermissao =
  | "Passagens"
  | "Encomendas"
  | "Cargas"
  | "Caixa"
  | "Cadastros"
  | "Financeiro"
  | "Sistema";

export interface Permissao {
  id: string;
  /** chave técnica estável (ex.: "passagens.cancelar") */
  chave: string;
  nome: string;
  descricao: string;
  modulo: ModuloPermissao;
}

/** Associação perfil ↔ permissão. */
export interface PerfilPermissao {
  perfilId: string;
  permissaoId: string;
}

export const permissoes: Permissao[] = [
  { id: "pm-pass-vender", chave: "passagens.vender", nome: "Vender passagem", descricao: "Emitir novas passagens no balcão.", modulo: "Passagens" },
  { id: "pm-pass-cancelar", chave: "passagens.cancelar", nome: "Cancelar passagem", descricao: "Cancelar passagens já emitidas.", modulo: "Passagens" },
  { id: "pm-pass-reimprimir", chave: "passagens.reimprimir", nome: "Reimprimir passagem", descricao: "Gerar 2ª via de uma passagem emitida.", modulo: "Passagens" },
  { id: "pm-enc-registrar", chave: "encomendas.registrar", nome: "Registrar encomenda", descricao: "Cadastrar uma nova encomenda.", modulo: "Encomendas" },
  { id: "pm-enc-entregar", chave: "encomendas.entregar", nome: "Confirmar entrega", descricao: "Baixar encomenda como entregue.", modulo: "Encomendas" },
  { id: "pm-carga-registrar", chave: "cargas.registrar", nome: "Registrar carga", descricao: "Cadastrar carga vinculada a uma viagem.", modulo: "Cargas" },
  { id: "pm-cx-abrir", chave: "caixa.abrir", nome: "Abrir caixa", descricao: "Iniciar turno informando o saldo inicial.", modulo: "Caixa" },
  { id: "pm-cx-fechar", chave: "caixa.fechar", nome: "Encerrar caixa", descricao: "Fechar o turno e conferir o saldo.", modulo: "Caixa" },
  { id: "pm-cx-suprimento", chave: "caixa.suprimento", nome: "Suprimento / Sangria", descricao: "Registrar entradas ou saídas manuais no caixa.", modulo: "Caixa" },
  { id: "pm-cad-viagens", chave: "cadastros.viagens", nome: "Gerenciar viagens", descricao: "Criar e editar viagens programadas.", modulo: "Cadastros" },
  { id: "pm-cad-trechos", chave: "cadastros.trechos", nome: "Gerenciar trechos e tarifas", descricao: "Criar rotas, escalas e preços.", modulo: "Cadastros" },
  { id: "pm-cad-embarcacoes", chave: "cadastros.embarcacoes", nome: "Gerenciar embarcações", descricao: "Cadastro da frota.", modulo: "Cadastros" },
  { id: "pm-cad-usuarios", chave: "cadastros.usuarios", nome: "Gerenciar usuários", descricao: "Criar, editar e desativar usuários.", modulo: "Cadastros" },
  { id: "pm-cad-perfis", chave: "cadastros.perfis", nome: "Gerenciar perfis", descricao: "Criar e editar perfis de acesso.", modulo: "Cadastros" },
  { id: "pm-fin-relatorios", chave: "financeiro.relatorios", nome: "Ver relatórios", descricao: "Acessar relatórios financeiros consolidados.", modulo: "Financeiro" },
  { id: "pm-sys-config", chave: "sistema.configuracoes", nome: "Configurações do sistema", descricao: "Alterar parâmetros gerais da empresa.", modulo: "Sistema" },
];

export const perfilPermissoesSeed: PerfilPermissao[] = [
  ...permissoes.map((p) => ({ perfilId: "pf-adm", permissaoId: p.id })),
  ...permissoes
    .filter((p) => p.chave !== "sistema.configuracoes")
    .map((p) => ({ perfilId: "pf-ger", permissaoId: p.id })),
  { perfilId: "pf-cx", permissaoId: "pm-pass-vender" },
  { perfilId: "pf-cx", permissaoId: "pm-pass-reimprimir" },
  { perfilId: "pf-cx", permissaoId: "pm-enc-registrar" },
  { perfilId: "pf-cx", permissaoId: "pm-carga-registrar" },
  { perfilId: "pf-cx", permissaoId: "pm-cx-abrir" },
  { perfilId: "pf-cx", permissaoId: "pm-cx-fechar" },
  { perfilId: "pf-cx", permissaoId: "pm-cx-suprimento" },
  { perfilId: "pf-at", permissaoId: "pm-pass-vender" },
  { perfilId: "pf-at", permissaoId: "pm-enc-registrar" },
];

