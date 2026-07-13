import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import {
  Typography,
  Card,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Chip,
  Divider,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  IconButton,
  InputAdornment,
  Drawer,
  Tabs,
  Tab,
  Avatar,
  Alert,
} from "@mui/material";
import { Box, Grid, Stack } from "@/lib/mui";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import InventoryIcon from "@mui/icons-material/Inventory2";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import { cidades, encomendas as encomendasBase, faixasEncomenda, type Encomenda, type Viagem } from "@/lib/mock-data";
import { ViagemPicker } from "@/components/ViagemPicker";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { TableRowsSkeleton } from "@/components/ListSkeleton";
import { getCaixa, registrarMovimento, requireCaixa } from "@/lib/caixa-store";

export const Route = createFileRoute("/painel/encomendas")({
  component: EncomendasPage,
});

function EncomendasPage() {
  const [busca, setBusca] = useState("");
  const [tab, setTab] = useState<"todas" | Encomenda["status"]>("todas");
  const [novoOpen, setNovoOpen] = useState(false);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const t = window.setTimeout(() => setLoading(false), 350);
    return () => window.clearTimeout(t);
  }, [busca, tab]);

  const lista = useMemo(() => {
    return encomendasBase.filter((e) => {
      if (tab !== "todas" && e.status !== tab) return false;
      if (busca) {
        const q = busca.toLowerCase();
        return (
          e.codigo.toLowerCase().includes(q) ||
          e.remetente.toLowerCase().includes(q) ||
          e.destinatario.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [busca, tab]);

  return (
    <Box>
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "stretch", md: "center" }} sx={{ mb: 3 }} spacing={2}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Encomendas</Typography>
          <Typography color="text.secondary">Envio de pequenos volumes de porta a porta.</Typography>
        </Box>
        <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={() => setNovoOpen(true)} sx={{ alignSelf: { xs: "stretch", md: "auto" } }}>
          Nova encomenda
        </Button>
      </Stack>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: "Coletadas", value: encomendasBase.filter(e => e.status === "coletada").length, color: "secondary.main", icon: <InventoryIcon /> },
          { label: "Em trânsito", value: encomendasBase.filter(e => e.status === "em trânsito").length, color: "#B45309", icon: <LocalShippingIcon /> },
          { label: "Entregues", value: encomendasBase.filter(e => e.status === "entregue").length, color: "#12874A", icon: <CheckCircleIcon /> },
          { label: "Faturamento", value: `R$ ${encomendasBase.reduce((s, e) => s + e.valor, 0).toFixed(2).replace(".", ",")}`, color: "primary.main", icon: <InventoryIcon /> },
        ].map((k) => (
          <Grid key={k.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar sx={{ bgcolor: k.color }}>{k.icon}</Avatar>
                  <Box>
                    <Typography variant="caption" color="text.secondary">{k.label}</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 800 }}>{k.value}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card>
        <CardContent sx={{ pb: 0 }}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "center" }} justifyContent="space-between" sx={{ mb: 2 }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile>
              <Tab label="Todas" value="todas" />
              <Tab label="Coletadas" value="coletada" />
              <Tab label="Em trânsito" value="em trânsito" />
              <Tab label="Entregues" value="entregue" />
              <Tab label="Canceladas" value="cancelada" />
            </Tabs>
            <TextField
              placeholder="Buscar por código, remetente ou destinatário..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              size="small"
              sx={{ width: { xs: "100%", md: 340 } }}
              slotProps={{
                input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> },
              }}
            />
          </Stack>
        </CardContent>
        <Box sx={{ overflowX: "auto", width: "100%" }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Código</TableCell>
                <TableCell>Remetente</TableCell>
                <TableCell>Destinatário</TableCell>
                <TableCell>Trecho</TableCell>
                <TableCell>Itens</TableCell>
                <TableCell align="right">Valor</TableCell>
                <TableCell>Situação</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRowsSkeleton rows={5} cols={7} />
              ) : (
                <>
                  {lista.map((e) => (
                    <TableRow key={e.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{e.codigo}</TableCell>
                      <TableCell>{e.remetente}</TableCell>
                      <TableCell>{e.destinatario}</TableCell>
                      <TableCell>
                        <Typography variant="body2">{e.origem} → {e.destino}</Typography>
                      </TableCell>
                      <TableCell>{e.itens}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>R$ {e.valor.toFixed(2).replace(".", ",")}</TableCell>
                      <TableCell><StatusChip status={e.status} /></TableCell>
                    </TableRow>
                  ))}
                  {lista.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7}>
                        <Alert severity="info" variant="outlined" sx={{ border: "none" }}>
                          Nenhuma encomenda encontrada com os filtros atuais.
                        </Alert>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              )}
            </TableBody>
          </Table>
        </Box>
      </Card>

      <NovaEncomendaDrawer open={novoOpen} onClose={() => setNovoOpen(false)} />
    </Box>
  );
}

function StatusChip({ status }: { status: Encomenda["status"] }) {
  const map: Record<Encomenda["status"], { color: "default" | "success" | "warning" | "info" | "error"; label: string }> = {
    coletada: { color: "info", label: "Coletada" },
    "em trânsito": { color: "warning", label: "Em trânsito" },
    entregue: { color: "success", label: "Entregue" },
    cancelada: { color: "error", label: "Cancelada" },
  };
  const m = map[status];
  return <Chip size="small" color={m.color} label={m.label} variant="outlined" />;
}

interface ItemEnc {
  desc: string;
  faixaId: string;
  qtd: number;
}

function NovaEncomendaDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [origem, setOrigem] = useState("Manaus");
  const [destino, setDestino] = useState("Coari");
  const [viagemId, setViagemId] = useState<string | null>(null);
  const [viagemSel, setViagemSel] = useState<Viagem | null>(null);
  const [remetente, setRemetente] = useState("");
  const [destinatario, setDestinatario] = useState("");
  const [pagador, setPagador] = useState<"origem" | "destino">("origem");
  const [itens, setItens] = useState<ItemEnc[]>([{ desc: "", faixaId: "f2", qtd: 1 }]);

  // Se há viagem vinculada, origem/destino só podem ser escalas dela.
  const escalas = viagemSel?.escalas ?? [];
  const opcoesOrigem = viagemSel ? escalas.slice(0, -1) : cidades.map((c) => c.nome);
  const opcoesDestino = viagemSel
    ? escalas.slice(escalas.indexOf(origem) + 1)
    : cidades.map((c) => c.nome);

  const total = itens.reduce((s, it) => {
    const f = faixasEncomenda.find((x) => x.id === it.faixaId);
    return s + (f?.valor ?? 0) * it.qtd;
  }, 0);

  const doSave = async () => {
    await new Promise((r) => setTimeout(r, 700));
    registrarMovimento({
      tipo: "entrada",
      forma: "dinheiro",
      valor: total,
      descricao: `Encomenda ${remetente || "—"} → ${destinatario || "—"}`,
      ts: new Date().toISOString(),
    });
    onClose();
  };

  const registrar = async () => {
    if (!getCaixa()) {
      requireCaixa(() => {
        void doSave();
      });
      return;
    }
    await doSave();
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: "100%", md: 560 }, p: 0 } } }}
    >
      <Box sx={{ p: 3, borderBottom: "1px solid", borderColor: "divider", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Nova encomenda</Typography>
          <Typography variant="body2" color="text.secondary">Registre remetente, destinatário e itens.</Typography>
        </Box>
        <IconButton onClick={onClose}><CloseIcon /></IconButton>
      </Box>

      <Box sx={{ p: 3, overflowY: "auto", flex: 1 }}>
        <Typography variant="overline" color="text.secondary">Viagem vinculada</Typography>
        <Box sx={{ mt: 0.5, mb: 2 }}>
          <ViagemPicker
            value={viagemId}
            onChange={(id, v: Viagem | null) => {
              setViagemId(id);
              setViagemSel(v);
              if (v) { setOrigem(v.origem); setDestino(v.destino); }
            }}
            origemNome={origem}
            destinoNome={destino}
            contexto="encomenda"
          />
        </Box>

        <Typography variant="overline" color="text.secondary">
          {viagemSel ? "Embarque e desembarque (dentre as escalas da viagem)" : "Trecho"}
        </Typography>
        <Grid container spacing={2} sx={{ mt: 0.5, mb: 3 }}>
          <Grid size={6}>
            <TextField
              select
              fullWidth
              label="Origem"
              value={origem}
              onChange={(e) => {
                const v = e.target.value;
                setOrigem(v);
                // Se destino ficou inválido (antes da nova origem), limpa.
                if (viagemSel && escalas.indexOf(destino) <= escalas.indexOf(v)) {
                  const next = escalas[escalas.indexOf(v) + 1];
                  if (next) setDestino(next);
                }
              }}
              disabled={!viagemSel && false}
              helperText={viagemSel ? `Escalas de ${viagemSel.embarcacao}` : "Escolha uma viagem para restringir às escalas dela"}
            >
              {opcoesOrigem.map((n) => <MenuItem key={n} value={n}>{n}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={6}>
            <TextField
              select
              fullWidth
              label="Destino"
              value={destino}
              onChange={(e) => setDestino(e.target.value)}
              disabled={viagemSel ? opcoesDestino.length === 0 : false}
              helperText={viagemSel ? "Somente escalas posteriores à origem" : " "}
            >
              {opcoesDestino.map((n) => <MenuItem key={n} value={n}>{n}</MenuItem>)}
            </TextField>
          </Grid>
        </Grid>


        <Divider sx={{ my: 2 }} />

        <Typography variant="overline" color="text.secondary">Partes envolvidas</Typography>
        <Grid container spacing={2} sx={{ mt: 0.5, mb: 3 }}>
          <Grid size={12}>
            <TextField fullWidth label="Remetente (CPF ou nome)" value={remetente} onChange={(e) => setRemetente(e.target.value)} />
          </Grid>
          <Grid size={12}>
            <TextField fullWidth label="Destinatário (CPF ou nome)" value={destinatario} onChange={(e) => setDestinatario(e.target.value)} />
          </Grid>
          <Grid size={12}>
            <TextField select fullWidth label="Responsável pelo pagamento" value={pagador} onChange={(e) => setPagador(e.target.value as "origem" | "destino")}>
              <MenuItem value="origem">Pago na origem</MenuItem>
              <MenuItem value="destino">Pago na entrega</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
          <Typography variant="overline" color="text.secondary">Itens</Typography>
          <Button size="small" startIcon={<AddIcon />} onClick={() => setItens([...itens, { desc: "", faixaId: "f2", qtd: 1 }])}>
            Adicionar item
          </Button>
        </Stack>

        <Stack spacing={2}>
          {itens.map((it, i) => (
            <Card key={i} variant="outlined">
              <CardContent>
                <Grid container spacing={1.5}>
                  <Grid size={12}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Descrição do item"
                      value={it.desc}
                      onChange={(e) => {
                        const c = [...itens]; c[i].desc = e.target.value; setItens(c);
                      }}
                    />
                  </Grid>
                  <Grid size={7}>
                    <TextField
                      select
                      fullWidth
                      size="small"
                      label="Faixa de preço"
                      value={it.faixaId}
                      onChange={(e) => { const c = [...itens]; c[i].faixaId = e.target.value; setItens(c); }}
                    >
                      {faixasEncomenda.map((f) => (
                        <MenuItem key={f.id} value={f.id}>{f.label} — R$ {f.valor}</MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid size={3}>
                    <TextField
                      fullWidth
                      size="small"
                      type="number"
                      label="Qtd"
                      value={it.qtd}
                      onChange={(e) => { const c = [...itens]; c[i].qtd = parseInt(e.target.value) || 1; setItens(c); }}
                    />
                  </Grid>
                  <Grid size={2}>
                    <IconButton
                      color="error"
                      onClick={() => setItens(itens.filter((_, idx) => idx !== i))}
                      disabled={itens.length === 1}
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </Box>

      <Box sx={{ p: 3, borderTop: "1px solid", borderColor: "divider", bgcolor: "background.default" }}>
        <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
          <Typography sx={{ fontWeight: 600 }}>Valor total</Typography>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "primary.main" }}>
            R$ {total.toFixed(2).replace(".", ",")}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1.5}>
          <Button fullWidth onClick={onClose}>Cancelar</Button>
          <ConfirmSubmitButton
            fullWidth
            variant="contained"
            disabled={!viagemId || !remetente || !destinatario}
            confirmTitle="Registrar encomenda?"
            confirmLabel="Registrar"
            confirmMessage={
              <Box>
                <Typography variant="body2" sx={{ mb: 1 }}>Confirme os dados antes de registrar:</Typography>
                <Typography variant="body2"><strong>Remetente:</strong> {remetente || "—"}</Typography>
                <Typography variant="body2"><strong>Destinatário:</strong> {destinatario || "—"}</Typography>
                <Typography variant="body2"><strong>Trecho:</strong> {origem} → {destino}</Typography>
                <Typography variant="body2"><strong>Itens:</strong> {itens.length}</Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  <strong>Total: R$ {total.toFixed(2).replace(".", ",")}</strong> ({pagador === "origem" ? "pago na origem" : "pago na entrega"})
                </Typography>
              </Box>
            }
            onConfirm={registrar}
          >
            Registrar encomenda
          </ConfirmSubmitButton>
        </Stack>
      </Box>
    </Drawer>
  );
}
