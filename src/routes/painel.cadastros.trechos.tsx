import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  MenuItem,
  Chip,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  IconButton,
  Divider,
  Alert,
  AlertTitle,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
} from "@mui/material";
import { Box, Grid, Stack } from "@/lib/mui";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import RouteIcon from "@mui/icons-material/Route";
import PlaceIcon from "@mui/icons-material/Place";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { CityAutocomplete } from "@/components/CityAutocomplete";
import {
  trechos,
  trechoEscalas as escalasSeed,
  tabelaPrecoPassagem as precosSeed,
  cidades,
  nomeCidade,
  viagens,
  type TrechoEscala,
  type TabelaPrecoPassagem,
} from "@/lib/mock-data";

export const Route = createFileRoute("/painel/cadastros/trechos")({
  component: TrechosCadastro,
});

function TrechosCadastro() {
  const [trechoSelId, setTrechoSelId] = useState<string>(trechos[0]?.id ?? "");
  const [escalas, setEscalas] = useState<TrechoEscala[]>(escalasSeed);
  const [precos, setPrecos] = useState<TabelaPrecoPassagem[]>(precosSeed);
  const [aba, setAba] = useState<"escalas" | "precos">("escalas");

  const trecho = trechos.find((t) => t.id === trechoSelId);
  const escalasDoTrecho = useMemo(
    () => escalas.filter((e) => e.trechoId === trechoSelId).sort((a, b) => a.posicao - b.posicao),
    [escalas, trechoSelId],
  );
  const precosDoTrecho = useMemo(
    () => precos.filter((p) => p.trechoId === trechoSelId),
    [precos, trechoSelId],
  );

  const viagensVinculadas = useMemo(
    () =>
      viagens.filter(
        (v) => v.trechoId === trechoSelId && (v.status === "programada" || v.status === "em andamento"),
      ),
    [trechoSelId],
  );

  const cidadesDisponiveis = cidades.filter(
    (c) => !escalasDoTrecho.some((e) => e.cidadeId === c.id),
  );

  const substituirEscalasDoTrecho = (novas: TrechoEscala[]) => {
    setEscalas([...escalas.filter((e) => e.trechoId !== trechoSelId), ...novas]);
  };

  const adicionarEscala = (cidadeId: string) => {
    const proximaPos = escalasDoTrecho.length;
    const ultima = escalasDoTrecho[escalasDoTrecho.length - 1];
    setEscalas([
      ...escalas,
      {
        id: `te${Date.now()}`,
        trechoId: trechoSelId,
        cidadeId,
        posicao: proximaPos,
        horaEstimada: ultima?.horaEstimada ?? trecho?.horaSaidaPadrao ?? "00:00",
      },
    ]);
  };

  const removerEscala = (id: string) => {
    const desteTrecho = escalasDoTrecho
      .filter((e) => e.id !== id)
      .map((e, i) => ({ ...e, posicao: i }));
    substituirEscalasDoTrecho(desteTrecho);
  };

  const reordenar = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || toIdx < 0 || toIdx >= escalasDoTrecho.length) return;
    const ordered = [...escalasDoTrecho];
    const [moved] = ordered.splice(fromIdx, 1);
    ordered.splice(toIdx, 0, moved);
    substituirEscalasDoTrecho(ordered.map((e, i) => ({ ...e, posicao: i })));
  };

  const alterarHora = (id: string, hora: string) => {
    substituirEscalasDoTrecho(
      escalasDoTrecho.map((e) => (e.id === id ? { ...e, horaEstimada: hora } : e)),
    );
  };

  const adicionarPreco = (embarqueId: string, desembarqueId: string, valor: number) => {
    setPrecos([
      ...precos.filter(
        (p) =>
          !(
            p.trechoId === trechoSelId &&
            p.cidadeEmbarqueId === embarqueId &&
            p.cidadeDesembarqueId === desembarqueId
          ),
      ),
      {
        id: `p${Date.now()}`,
        trechoId: trechoSelId,
        cidadeEmbarqueId: embarqueId,
        cidadeDesembarqueId: desembarqueId,
        valor,
      },
    ]);
  };

  const removerPreco = (id: string) => {
    setPrecos(precos.filter((p) => p.id !== id));
  };

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        alignItems={{ md: "center" }}
        justifyContent="space-between"
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Trechos, escalas e tarifas
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Um trecho é uma rota fixa. As escalas definem os pontos por onde a viagem passa, em ordem,
            com o horário estimado de passagem em cada uma.
          </Typography>
        </Box>
      </Stack>

      <Grid container spacing={3}>
        {/* Lista de trechos */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent sx={{ pb: 1 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                <Typography sx={{ fontWeight: 700 }}>Rotas cadastradas</Typography>
                <Tooltip title="Novo trecho (demo)">
                  <span>
                    <IconButton size="small" disabled>
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
            </CardContent>
            <Divider />
            <Stack divider={<Divider />}>
              {trechos.map((t) => {
                const escalasT = escalas.filter((e) => e.trechoId === t.id);
                const viagensT = viagens.filter(
                  (v) => v.trechoId === t.id && (v.status === "programada" || v.status === "em andamento"),
                ).length;
                const ativo = t.id === trechoSelId;
                return (
                  <Box
                    key={t.id}
                    onClick={() => setTrechoSelId(t.id)}
                    sx={{
                      p: 2,
                      cursor: "pointer",
                      bgcolor: ativo ? "rgba(178,47,38,0.06)" : "transparent",
                      borderLeft: "3px solid",
                      borderLeftColor: ativo ? "primary.main" : "transparent",
                      transition: "all 0.15s",
                      "&:hover": { bgcolor: ativo ? "rgba(178,47,38,0.08)" : "action.hover" },
                    }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <RouteIcon fontSize="small" color={ativo ? "primary" : "action"} />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700 }} noWrap>
                          {t.nome}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {escalasT.length} escalas · saída {t.horaSaidaPadrao}
                        </Typography>
                      </Box>
                      {viagensT > 0 && (
                        <Tooltip title={`${viagensT} viagem(ns) usando este trecho`}>
                          <Chip
                            size="small"
                            label={viagensT}
                            color="warning"
                            variant="outlined"
                            sx={{ fontWeight: 700, height: 22 }}
                          />
                        </Tooltip>
                      )}
                    </Stack>
                  </Box>
                );
              })}
            </Stack>
          </Card>
        </Grid>

        {/* Detalhes */}
        <Grid size={{ xs: 12, md: 8 }}>
          {trecho ? (
            <Card>
              <CardContent>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1.5}
                  justifyContent="space-between"
                  alignItems={{ sm: "center" }}
                  sx={{ mb: 2 }}
                >
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {trecho.nome}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Saída padrão {trecho.horaSaidaPadrao} · {trecho.duracaoHorasEstimada}h estimadas
                    </Typography>
                  </Box>
                  <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={aba}
                    onChange={(_, v) => v && setAba(v)}
                  >
                    <ToggleButton value="escalas">
                      <PlaceIcon fontSize="small" sx={{ mr: 0.5 }} /> Escalas
                    </ToggleButton>
                    <ToggleButton value="precos">
                      <LocalOfferIcon fontSize="small" sx={{ mr: 0.5 }} /> Tarifas
                    </ToggleButton>
                  </ToggleButtonGroup>
                </Stack>

                {viagensVinculadas.length > 0 && (
                  <Alert
                    severity="warning"
                    icon={<WarningAmberIcon />}
                    sx={{ mb: 2, borderRadius: 2 }}
                  >
                    <AlertTitle sx={{ fontWeight: 700, mb: 0.5 }}>
                      Este trecho está em uso por {viagensVinculadas.length} viagem
                      {viagensVinculadas.length > 1 ? "s" : ""} programada
                      {viagensVinculadas.length > 1 ? "s" : ""}
                    </AlertTitle>
                    Alterações na sequência de escalas ou nas tarifas podem afetar passagens já vendidas.
                    Antes de remover uma parada, verifique se existem passageiros embarcando ou desembarcando
                    nela.
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ mt: 1 }}>
                      {viagensVinculadas.slice(0, 4).map((v) => (
                        <Chip
                          key={v.id}
                          size="small"
                          label={`${new Date(v.dataSaida).toLocaleDateString("pt-BR")} · ${v.embarcacao}`}
                          sx={{ bgcolor: "rgba(180, 83, 9, 0.12)", fontWeight: 600 }}
                        />
                      ))}
                      {viagensVinculadas.length > 4 && (
                        <Chip
                          size="small"
                          label={`+${viagensVinculadas.length - 4}`}
                          sx={{ bgcolor: "rgba(180, 83, 9, 0.12)", fontWeight: 600 }}
                        />
                      )}
                    </Stack>
                  </Alert>
                )}

                <Divider sx={{ mb: 2 }} />

                {aba === "escalas" && (
                  <EscalasEditor
                    escalas={escalasDoTrecho}
                    cidadesDisponiveis={cidadesDisponiveis}
                    bloqueado={viagensVinculadas.length > 0}
                    onAdd={adicionarEscala}
                    onRemove={removerEscala}
                    onReorder={reordenar}
                    onHoraChange={alterarHora}
                  />
                )}

                {aba === "precos" && (
                  <PrecosEditor
                    escalas={escalasDoTrecho}
                    precos={precosDoTrecho}
                    onAdd={adicionarPreco}
                    onRemove={removerPreco}
                  />
                )}
              </CardContent>
            </Card>
          ) : (
            <Alert severity="info">Selecione um trecho na lista ao lado.</Alert>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}

function EscalasEditor({
  escalas,
  cidadesDisponiveis,
  bloqueado,
  onAdd,
  onRemove,
  onReorder,
  onHoraChange,
}: {
  escalas: TrechoEscala[];
  cidadesDisponiveis: { id: string; nome: string; uf: string }[];
  bloqueado: boolean;
  onAdd: (cidadeId: string) => void;
  onRemove: (id: string) => void;
  onReorder: (fromIdx: number, toIdx: number) => void;
  onHoraChange: (id: string, hora: string) => void;
}) {
  const [nova, setNova] = useState("");
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const [destravado, setDestravado] = useState(false);

  const readOnly = bloqueado && !destravado;

  return (
    <Box>
      <Alert severity="info" variant="outlined" sx={{ mb: 2 }}>
        Arraste as escalas pela alça <DragIndicatorIcon fontSize="inherit" sx={{ verticalAlign: "middle" }} />{" "}
        para reordenar. A posição <strong>0</strong> é a origem oficial; a última é o destino. Uma passagem
        só é válida quando a posição de embarque é menor que a de desembarque.
      </Alert>

      {bloqueado && (
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          alignItems={{ sm: "center" }}
          justifyContent="space-between"
          sx={{
            mb: 2,
            p: 1.5,
            borderRadius: 2,
            bgcolor: destravado ? "rgba(180, 35, 24, 0.06)" : "rgba(180, 83, 9, 0.08)",
            border: "1px solid",
            borderColor: destravado ? "error.light" : "warning.light",
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {destravado
              ? "Edição desbloqueada. Alterações podem impactar passagens já vendidas."
              : "Edição bloqueada — trecho em uso por viagens programadas."}
          </Typography>
          <Button
            size="small"
            variant={destravado ? "outlined" : "contained"}
            color={destravado ? "inherit" : "primary"}
            onClick={() => setDestravado((d) => !d)}
          >
            {destravado ? "Voltar a bloquear" : "Editar mesmo assim"}
          </Button>
        </Stack>
      )}

      <Stack spacing={1}>
        {escalas.map((e, i) => {
          const isFirst = i === 0;
          const isLast = i === escalas.length - 1;
          const isOver = overIdx === i && dragIdx !== null && dragIdx !== i;
          return (
            <Stack
              key={e.id}
              direction="row"
              spacing={1.5}
              alignItems="center"
              draggable={!readOnly}
              onDragStart={(ev) => {
                if (readOnly) return;
                setDragIdx(i);
                ev.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(ev) => {
                if (readOnly || dragIdx === null) return;
                ev.preventDefault();
                if (overIdx !== i) setOverIdx(i);
              }}
              onDragLeave={() => {
                if (overIdx === i) setOverIdx(null);
              }}
              onDrop={(ev) => {
                if (readOnly || dragIdx === null) return;
                ev.preventDefault();
                onReorder(dragIdx, i);
                setDragIdx(null);
                setOverIdx(null);
              }}
              onDragEnd={() => {
                setDragIdx(null);
                setOverIdx(null);
              }}
              sx={{
                p: 1.5,
                borderRadius: 2,
                border: "1px solid",
                borderColor: isOver ? "primary.main" : "divider",
                bgcolor: isOver
                  ? "rgba(178,47,38,0.06)"
                  : isFirst || isLast
                    ? "rgba(15,59,95,0.04)"
                    : "background.paper",
                cursor: readOnly ? "default" : "grab",
                opacity: dragIdx === i ? 0.4 : 1,
                transition: "background-color 0.15s, border-color 0.15s, opacity 0.15s",
                "&:active": { cursor: readOnly ? "default" : "grabbing" },
              }}
            >
              <DragIndicatorIcon
                color={readOnly ? "disabled" : "action"}
                fontSize="small"
                sx={{ cursor: readOnly ? "not-allowed" : "grab" }}
              />
              <Chip
                size="small"
                label={`#${e.posicao}`}
                color={isFirst ? "primary" : isLast ? "secondary" : "default"}
                sx={{ fontWeight: 700, minWidth: 42 }}
              />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600 }} noWrap>
                  {nomeCidade(e.cidadeId)}
                </Typography>
                {isFirst && (
                  <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600 }}>
                    Origem
                  </Typography>
                )}
                {isLast && !isFirst && (
                  <Typography variant="caption" color="secondary.main" sx={{ fontWeight: 600 }}>
                    Destino final
                  </Typography>
                )}
              </Box>
              <TextField
                type="time"
                size="small"
                value={e.horaEstimada}
                disabled={readOnly}
                onChange={(ev) => onHoraChange(e.id, ev.target.value)}
                sx={{ width: 120, "& input": { fontVariantNumeric: "tabular-nums", fontWeight: 600 } }}
              />
              <IconButton
                size="small"
                color="error"
                disabled={readOnly}
                onClick={() => onRemove(e.id)}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Stack>
          );
        })}
      </Stack>

      {cidadesDisponiveis.length > 0 && (
        <>
          <Divider sx={{ my: 2.5 }} />
          <Typography variant="overline" color="text.secondary">
            Adicionar escala
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 1 }}>
            <CityAutocomplete
              value={nova}
              onChange={(id) => setNova(id ?? "")}
              disabled={readOnly}
              label="Buscar cidade"
              filter={(c) => cidadesDisponiveis.some((cd) => cd.id === c.id)}
            />
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              disabled={!nova || readOnly}
              onClick={() => {
                onAdd(nova);
                setNova("");
              }}
            >
              Adicionar
            </Button>
          </Stack>
        </>
      )}
    </Box>
  );
}

function PrecosEditor({
  escalas,
  precos,
  onAdd,
  onRemove,
}: {
  escalas: TrechoEscala[];
  precos: TabelaPrecoPassagem[];
  onAdd: (embarqueId: string, desembarqueId: string, valor: number) => void;
  onRemove: (id: string) => void;
}) {
  const [embId, setEmbId] = useState("");
  const [desId, setDesId] = useState("");
  const [valor, setValor] = useState("");

  const pares = escalas.slice(0, -1).flatMap((e, i) =>
    escalas.slice(i + 1).map((d) => ({ emb: e, des: d })),
  );

  const posMap = new Map(escalas.map((e) => [e.cidadeId, e.posicao]));
  const combinacaoValida =
    embId && desId && (posMap.get(embId) ?? -1) < (posMap.get(desId) ?? -1);

  const salvar = () => {
    const v = parseFloat(valor.replace(",", "."));
    if (!combinacaoValida || isNaN(v) || v <= 0) return;
    onAdd(embId, desId, v);
    setEmbId("");
    setDesId("");
    setValor("");
  };

  return (
    <Box>
      <Alert severity="info" variant="outlined" sx={{ mb: 2 }}>
        Cadastre manualmente cada combinação embarque/desembarque que a empresa comercializa. O sistema não
        calcula tarifas automaticamente por distância.
      </Alert>

      <Card variant="outlined" sx={{ mb: 3, bgcolor: "background.default" }}>
        <CardContent>
          <Typography variant="overline" color="text.secondary">
            Nova combinação
          </Typography>
          <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Embarque"
                value={embId}
                onChange={(e) => setEmbId(e.target.value)}
              >
                {escalas.slice(0, -1).map((e) => (
                  <MenuItem key={e.id} value={e.cidadeId}>
                    #{e.posicao} · {nomeCidade(e.cidadeId)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Desembarque"
                value={desId}
                onChange={(e) => setDesId(e.target.value)}
              >
                {escalas
                  .filter((e) => (posMap.get(embId) ?? -1) < e.posicao)
                  .map((e) => (
                    <MenuItem key={e.id} value={e.cidadeId}>
                      #{e.posicao} · {nomeCidade(e.cidadeId)}
                    </MenuItem>
                  ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 8, sm: 2.5 }}>
              <TextField
                fullWidth
                size="small"
                label="Valor (R$)"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
              />
            </Grid>
            <Grid size={{ xs: 4, sm: 1.5 }}>
              <Button
                fullWidth
                variant="contained"
                onClick={salvar}
                disabled={!combinacaoValida || !valor}
                sx={{ height: "100%" }}
              >
                <AddIcon />
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Box sx={{ overflowX: "auto" }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Embarque</TableCell>
              <TableCell>Desembarque</TableCell>
              <TableCell align="right">Valor</TableCell>
              <TableCell />
            </TableRow>
          </TableHead>
          <TableBody>
            {precos.length === 0 && (
              <TableRow>
                <TableCell colSpan={4}>
                  <Alert severity="warning" variant="outlined" sx={{ border: "none" }}>
                    Nenhuma tarifa cadastrada para este trecho. Adicione ao menos uma combinação.
                  </Alert>
                </TableCell>
              </TableRow>
            )}
            {precos.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell sx={{ fontWeight: 600 }}>{nomeCidade(p.cidadeEmbarqueId)}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{nomeCidade(p.cidadeDesembarqueId)}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, color: "primary.main" }}>
                  R$ {p.valor.toFixed(2).replace(".", ",")}
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" color="error" onClick={() => onRemove(p.id)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {pares.length > precos.length && precos.length > 0 && (
              <TableRow>
                <TableCell colSpan={4}>
                  <Typography variant="caption" color="text.secondary">
                    {pares.length - precos.length} combinações possíveis ainda sem tarifa cadastrada.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
}
