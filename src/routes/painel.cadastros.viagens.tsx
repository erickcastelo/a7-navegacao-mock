import { createFileRoute } from "@tanstack/react-router";
import { Fragment, useMemo, useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  MenuItem,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  Drawer,
  IconButton,
  Divider,
  Alert,
  LinearProgress,
  Tooltip,
  Switch,
  FormControlLabel,
  Collapse,
  ToggleButton,
  ToggleButtonGroup,
  Avatar,
} from "@mui/material";
import { Box, Grid, Stack } from "@/lib/mui";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import EventIcon from "@mui/icons-material/Event";
import DirectionsBoatFilledIcon from "@mui/icons-material/DirectionsBoatFilled";
import RouteIcon from "@mui/icons-material/Route";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import ScaleIcon from "@mui/icons-material/Scale";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import PlaceIcon from "@mui/icons-material/Place";
import {
  viagens as viagensSeed,
  trechos,
  embarcacoes,
  escalasNomes,
  vagasDaViagem,
  embarcacao as findEmbarcacao,
  type Viagem,
} from "@/lib/mock-data";
import { EmbarcacaoDetalhe } from "@/components/EmbarcacaoDetalhe";

export const Route = createFileRoute("/painel/cadastros/viagens")({
  component: ViagensCadastro,
});

type StatusFiltro = "todas" | Viagem["status"];

function ViagensCadastro() {
  const [lista, setLista] = useState<Viagem[]>(viagensSeed);
  const [filtro, setFiltro] = useState<StatusFiltro>("todas");
  const [busca, setBusca] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; editing?: Viagem }>({ open: false });
  const [expandida, setExpandida] = useState<string | null>(null);

  const exibidas = useMemo(() => {
    return lista.filter((v) => {
      if (filtro !== "todas" && v.status !== filtro) return false;
      if (busca) {
        const q = busca.toLowerCase();
        return (
          v.embarcacao.toLowerCase().includes(q) ||
          v.origem.toLowerCase().includes(q) ||
          v.destino.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [lista, filtro, busca]);

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems={{ md: "center" }}
        justifyContent="space-between"
        sx={{ mb: 3 }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Viagens programadas
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Cada viagem é uma execução concreta de um trecho, em uma data com uma embarcação designada.
            Cadastre em ida única ou ida e volta.
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<AddIcon />}
          onClick={() => setDrawer({ open: true })}
        >
          Nova viagem
        </Button>
      </Stack>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                fullWidth
                size="small"
                label="Buscar por embarcação ou cidade"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Situação"
                value={filtro}
                onChange={(e) => setFiltro(e.target.value as StatusFiltro)}
              >
                <MenuItem value="todas">Todas</MenuItem>
                <MenuItem value="programada">Programadas</MenuItem>
                <MenuItem value="em andamento">Em andamento</MenuItem>
                <MenuItem value="concluída">Concluídas</MenuItem>
                <MenuItem value="cancelada">Canceladas</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <Box sx={{ overflowX: "auto" }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 40 }} />
                <TableCell>Trajeto</TableCell>
                <TableCell>Embarcação</TableCell>
                <TableCell>Data / Horário</TableCell>
                <TableCell>Ocupação</TableCell>
                <TableCell>Situação</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {exibidas.map((v) => {
                const { capacidade, ocupadas } = vagasDaViagem(v);
                const pct = capacidade > 0 ? (ocupadas / capacidade) * 100 : 0;
                const emb = findEmbarcacao(v.embarcacaoId);
                const aberta = expandida === v.id;
                return (
                  <Fragment key={v.id}>
                    <TableRow hover sx={{ "& > *": { borderBottom: aberta ? "none" : undefined } }}>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => setExpandida(aberta ? null : v.id)}
                          aria-label={aberta ? "Recolher detalhes" : "Ver detalhes da embarcação"}
                        >
                          {aberta ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                        </IconButton>
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ fontWeight: 700 }}>
                          {v.origem} → {v.destino}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {v.escalas.length} escalas
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <DirectionsBoatFilledIcon fontSize="small" color="primary" />
                          <Box>
                            <Typography sx={{ fontWeight: 600 }}>{v.embarcacao}</Typography>
                            {v.alimentacao && (
                              <Typography variant="caption" color="text.secondary">
                                Com alimentação
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ fontWeight: 600 }}>
                          {new Date(v.dataSaida).toLocaleDateString("pt-BR")}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {v.horaSaida} → {v.horaChegada}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ minWidth: 180 }}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Box sx={{ flex: 1 }}>
                            <LinearProgress
                              variant="determinate"
                              value={Math.min(100, pct)}
                              sx={{
                                height: 6,
                                borderRadius: 999,
                                bgcolor: "divider",
                                "& .MuiLinearProgress-bar": {
                                  borderRadius: 999,
                                  background:
                                    pct > 85
                                      ? "linear-gradient(90deg,#B45309,#B42318)"
                                      : "linear-gradient(90deg,#0F3B5F,#C0362C)",
                                },
                              }}
                            />
                          </Box>
                          <Typography variant="caption" sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                            {ocupadas}/{capacidade}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <StatusChip status={v.status} />
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Editar">
                          <IconButton size="small" onClick={() => setDrawer({ open: true, editing: v })}>
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={7} sx={{ p: 0, borderBottom: aberta ? undefined : "none" }}>
                        <Collapse in={aberta} timeout="auto" unmountOnExit>
                          {/* sticky+left0 mantém o painel visível mesmo quando a tabela rola no eixo x */}
                          <Box
                            sx={{
                              position: "sticky",
                              left: 0,
                              width: { xs: "calc(100vw - 32px)", sm: "calc(100vw - 64px)", md: "auto" },
                              maxWidth: "100%",
                            }}
                          >
                            <EmbarcacaoDetalhe viagem={v} embarcacao={emb} />
                          </Box>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </Fragment>
                );
              })}
              {exibidas.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7}>
                    <Alert severity="info" variant="outlined" sx={{ border: "none" }}>
                      Nenhuma viagem encontrada.
                    </Alert>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      </Card>

      <NovaViagemDrawer
        open={drawer.open}
        editing={drawer.editing}
        onClose={() => setDrawer({ open: false })}
        onSave={(novas) => {
          setLista((prev) => {
            const clone = [...prev];
            for (const v of novas) {
              const idx = clone.findIndex((x) => x.id === v.id);
              if (idx === -1) clone.unshift(v);
              else clone[idx] = v;
            }
            return clone;
          });
          setDrawer({ open: false });
        }}
      />
    </Box>
  );
}

function StatusChip({ status }: { status: Viagem["status"] }) {
  const map: Record<Viagem["status"], { color: "default" | "success" | "warning" | "info" | "error"; label: string }> = {
    programada: { color: "info", label: "Programada" },
    "em andamento": { color: "warning", label: "Em andamento" },
    concluída: { color: "success", label: "Concluída" },
    cancelada: { color: "error", label: "Cancelada" },
  };
  const m = map[status];
  return <Chip size="small" color={m.color} label={m.label} variant="outlined" />;
}

function buildViagem(args: {

  id?: string;
  trechoId: string;
  embarcacaoId: string;
  dataSaida: string;
  horaSaida: string;
  horaChegada: string;
  alimentacao: boolean;
  status: Viagem["status"];
  vagasOcupadas?: number;
  valorBase?: number;
}): Viagem | null {
  const t = trechos.find((x) => x.id === args.trechoId);
  const emb = embarcacoes.find((x) => x.id === args.embarcacaoId);
  if (!emb) return null;
  const escalas = escalasNomes(args.trechoId);
  return {
    id: args.id ?? `v${Date.now()}${Math.floor(Math.random() * 999)}`,
    trechoId: args.trechoId,
    embarcacaoId: args.embarcacaoId,
    dataSaida: args.dataSaida,
    horaSaida: args.horaSaida,
    horaChegada: args.horaChegada,
    vagasOcupadas: args.vagasOcupadas ?? 0,
    alimentacao: args.alimentacao,
    status: args.status,
    embarcacao: emb.nome,
    origem: escalas[0] ?? "",
    destino: escalas[escalas.length - 1] ?? "",
    escalas,
    vagas: emb.capacidadePax,
    duracaoHoras: t?.duracaoHorasEstimada ?? 0,
    valorBase: args.valorBase ?? 0,
  };
}

/** Encontra um trecho "inverso" ao selecionado (mesmas cidades, ordem contrária). */
function trechoInversoDe(trechoIdIda: string): string | null {
  const escalasIda = escalasNomes(trechoIdIda);
  if (escalasIda.length < 2) return null;
  const origemIda = escalasIda[0];
  const destinoIda = escalasIda[escalasIda.length - 1];
  const candidato = trechos.find((t) => {
    if (t.id === trechoIdIda) return false;
    const esc = escalasNomes(t.id);
    return esc[0] === destinoIda && esc[esc.length - 1] === origemIda;
  });
  return candidato?.id ?? null;
}

function NovaViagemDrawer({
  open,
  editing,
  onClose,
  onSave,
}: {
  open: boolean;
  editing?: Viagem;
  onClose: () => void;
  onSave: (viagens: Viagem[]) => void;
}) {
  const isEdit = Boolean(editing);
  const [tipo, setTipo] = useState<"ida" | "ida-volta">("ida");
  const [trechoId, setTrechoId] = useState(editing?.trechoId ?? trechos[0]?.id ?? "");
  const [embarcacaoId, setEmbarcacaoId] = useState(editing?.embarcacaoId ?? embarcacoes[0]?.id ?? "");
  const [dataSaida, setDataSaida] = useState(editing?.dataSaida ?? "");
  const [horaSaida, setHoraSaida] = useState(editing?.horaSaida ?? "");
  const [horaChegada, setHoraChegada] = useState(editing?.horaChegada ?? "");
  const [alimentacao, setAlimentacao] = useState(editing?.alimentacao ?? true);
  const [status, setStatus] = useState<Viagem["status"]>(editing?.status ?? "programada");

  // Volta
  const [trechoIdVolta, setTrechoIdVolta] = useState<string>("");
  const [embarcacaoIdVolta, setEmbarcacaoIdVolta] = useState<string>("");
  const [dataSaidaVolta, setDataSaidaVolta] = useState("");
  const [horaSaidaVolta, setHoraSaidaVolta] = useState("");
  const [horaChegadaVolta, setHoraChegadaVolta] = useState("");

  // Ao selecionar trecho de ida, sugere trecho inverso para a volta.
  const sugerirInverso = (idaId: string) => {
    const inv = trechoInversoDe(idaId);
    if (inv && !trechoIdVolta) setTrechoIdVolta(inv);
    if (!embarcacaoIdVolta) setEmbarcacaoIdVolta(embarcacaoId);
  };

  const escalasIda = trechoId ? escalasNomes(trechoId) : [];
  const escalasVolta = trechoIdVolta ? escalasNomes(trechoIdVolta) : [];

  const invalidoIda = !trechoId || !embarcacaoId || !dataSaida || !horaSaida || !horaChegada;
  const invalidoVolta =
    tipo === "ida-volta" &&
    (!trechoIdVolta || !embarcacaoIdVolta || !dataSaidaVolta || !horaSaidaVolta || !horaChegadaVolta);
  const invalido = invalidoIda || invalidoVolta;

  const salvar = () => {
    if (invalido) return;
    const idaId = editing?.id;
    const ida = buildViagem({
      id: idaId,
      trechoId,
      embarcacaoId,
      dataSaida,
      horaSaida,
      horaChegada,
      alimentacao,
      status,
      vagasOcupadas: editing?.vagasOcupadas,
      valorBase: editing?.valorBase,
    });
    if (!ida) return;
    const resultado: Viagem[] = [ida];
    if (tipo === "ida-volta" && !isEdit) {
      const volta = buildViagem({
        trechoId: trechoIdVolta,
        embarcacaoId: embarcacaoIdVolta,
        dataSaida: dataSaidaVolta,
        horaSaida: horaSaidaVolta,
        horaChegada: horaChegadaVolta,
        alimentacao,
        status,
      });
      if (volta) resultado.push(volta);
    }
    onSave(resultado);
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: "100%", md: 620 } } } }}
    >
      <Box
        sx={{
          p: 3,
          borderBottom: "1px solid",
          borderColor: "divider",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {isEdit ? "Editar viagem" : "Nova viagem"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Vincula um trecho a uma embarcação em data específica.
          </Typography>
        </Box>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ p: 3, overflowY: "auto", flex: 1 }}>
        {!isEdit && (
          <>
            <Typography variant="overline" color="text.secondary">
              Tipo de viagem
            </Typography>
            <ToggleButtonGroup
              exclusive
              fullWidth
              value={tipo}
              onChange={(_, v) => v && setTipo(v)}
              sx={{ mt: 1, mb: 3 }}
            >
              <ToggleButton value="ida">
                <RouteIcon fontSize="small" sx={{ mr: 1 }} /> Somente ida
              </ToggleButton>
              <ToggleButton value="ida-volta">
                <SwapHorizIcon fontSize="small" sx={{ mr: 1 }} /> Ida e volta
              </ToggleButton>
            </ToggleButtonGroup>
          </>
        )}

        <SectionCabecalho titulo={tipo === "ida-volta" ? "Ida" : "Viagem"} />
        <BlocoViagem
          trechoId={trechoId}
          onTrechoChange={(id) => {
            setTrechoId(id);
            if (tipo === "ida-volta") sugerirInverso(id);
          }}
          embarcacaoId={embarcacaoId}
          onEmbarcacaoChange={setEmbarcacaoId}
          dataSaida={dataSaida}
          onDataSaidaChange={setDataSaida}
          horaSaida={horaSaida}
          onHoraSaidaChange={setHoraSaida}
          horaChegada={horaChegada}
          onHoraChegadaChange={setHoraChegada}
          escalas={escalasIda}
        />

        {tipo === "ida-volta" && !isEdit && (
          <>
            <Divider sx={{ my: 3 }} />
            <SectionCabecalho titulo="Volta" hint="Sugerimos o trecho inverso automaticamente — você pode ajustar." />
            <BlocoViagem
              trechoId={trechoIdVolta}
              onTrechoChange={setTrechoIdVolta}
              embarcacaoId={embarcacaoIdVolta}
              onEmbarcacaoChange={setEmbarcacaoIdVolta}
              dataSaida={dataSaidaVolta}
              onDataSaidaChange={setDataSaidaVolta}
              horaSaida={horaSaidaVolta}
              onHoraSaidaChange={setHoraSaidaVolta}
              horaChegada={horaChegadaVolta}
              onHoraChegadaChange={setHoraChegadaVolta}
              escalas={escalasVolta}
            />
          </>
        )}

        <Divider sx={{ my: 3 }} />
        <Typography variant="overline" color="text.secondary">
          Configuração
        </Typography>
        <Stack spacing={1.5} sx={{ mt: 1 }}>
          <FormControlLabel
            control={<Switch checked={alimentacao} onChange={(e) => setAlimentacao(e.target.checked)} />}
            label="Alimentação inclusa"
          />
          <TextField
            select
            fullWidth
            label="Situação"
            value={status}
            onChange={(e) => setStatus(e.target.value as Viagem["status"])}
          >
            <MenuItem value="programada">Programada</MenuItem>
            <MenuItem value="em andamento">Em andamento</MenuItem>
            <MenuItem value="concluída">Concluída</MenuItem>
            <MenuItem value="cancelada">Cancelada</MenuItem>
          </TextField>
        </Stack>
      </Box>

      <Box
        sx={{
          p: 3,
          borderTop: "1px solid",
          borderColor: "divider",
          bgcolor: "background.default",
        }}
      >
        <Stack direction="row" spacing={1.5}>
          <Button fullWidth onClick={onClose}>
            Cancelar
          </Button>
          <Button fullWidth variant="contained" onClick={salvar} disabled={invalido}>
            {isEdit
              ? "Salvar alterações"
              : tipo === "ida-volta"
                ? "Cadastrar ida e volta"
                : "Cadastrar viagem"}
          </Button>
        </Stack>
      </Box>
    </Drawer>
  );
}

function SectionCabecalho({ titulo, hint }: { titulo: string; hint?: string }) {
  return (
    <Box sx={{ mb: 1.5 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 800, letterSpacing: "0.02em", textTransform: "uppercase", color: "primary.main" }}>
        {titulo}
      </Typography>
      {hint && (
        <Typography variant="caption" color="text.secondary">
          {hint}
        </Typography>
      )}
    </Box>
  );
}

function BlocoViagem({
  trechoId,
  onTrechoChange,
  embarcacaoId,
  onEmbarcacaoChange,
  dataSaida,
  onDataSaidaChange,
  horaSaida,
  onHoraSaidaChange,
  horaChegada,
  onHoraChegadaChange,
  escalas,
}: {
  trechoId: string;
  onTrechoChange: (v: string) => void;
  embarcacaoId: string;
  onEmbarcacaoChange: (v: string) => void;
  dataSaida: string;
  onDataSaidaChange: (v: string) => void;
  horaSaida: string;
  onHoraSaidaChange: (v: string) => void;
  horaChegada: string;
  onHoraChegadaChange: (v: string) => void;
  escalas: string[];
}) {
  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <TextField
          select
          fullWidth
          label="Trecho"
          value={trechoId}
          onChange={(e) => onTrechoChange(e.target.value)}
        >
          {trechos.map((tr) => (
            <MenuItem key={tr.id} value={tr.id}>
              {tr.nome} · saída {tr.horaSaidaPadrao}
            </MenuItem>
          ))}
        </TextField>
      </Grid>
      {escalas.length > 0 && (
        <Grid size={12}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              bgcolor: "background.default",
              border: "1px dashed",
              borderColor: "divider",
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
              Sequência de escalas
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {escalas.join("  →  ")}
            </Typography>
          </Box>
        </Grid>
      )}
      <Grid size={12}>
        <TextField
          select
          fullWidth
          label="Embarcação"
          value={embarcacaoId}
          onChange={(e) => onEmbarcacaoChange(e.target.value)}
        >
          {embarcacoes
            .filter((e) => e.ativa)
            .map((e) => (
              <MenuItem key={e.id} value={e.id}>
                {e.nome} · {e.capacidadePax} pax · {(e.capacidadeCargaKg / 1000).toFixed(1)} t
              </MenuItem>
            ))}
        </TextField>
      </Grid>
      <Grid size={12}>
        <TextField
          fullWidth
          type="date"
          label="Data de saída"
          value={dataSaida}
          onChange={(e) => onDataSaidaChange(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Grid>
      <Grid size={6}>
        <TextField
          fullWidth
          type="time"
          label="Hora de saída"
          value={horaSaida}
          onChange={(e) => onHoraSaidaChange(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Grid>
      <Grid size={6}>
        <TextField
          fullWidth
          type="time"
          label="Hora de chegada"
          value={horaChegada}
          onChange={(e) => onHoraChegadaChange(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Grid>
    </Grid>
  );
}
