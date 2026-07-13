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
  LinearProgress,
  Switch,
  FormControlLabel,
} from "@mui/material";
import { Box, Grid, Stack } from "@/lib/mui";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import ScaleIcon from "@mui/icons-material/Scale";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { cargas as cargasBase, viagens, embarcacoes, type Carga, type Viagem } from "@/lib/mock-data";
import { ViagemPicker } from "@/components/ViagemPicker";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { getCaixa, registrarMovimento, requireCaixa } from "@/lib/caixa-store";
import { TableRowsSkeleton } from "@/components/ListSkeleton";

export const Route = createFileRoute("/painel/cargas")({
  component: CargasPage,
});

function CargasPage() {
  const [busca, setBusca] = useState("");
  const [tab, setTab] = useState<"todas" | Carga["status"]>("todas");
  const [novoOpen, setNovoOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    const t = window.setTimeout(() => setLoading(false), 350);
    return () => window.clearTimeout(t);
  }, [busca, tab]);

  const lista = useMemo(() => {
    return cargasBase.filter((c) => {
      if (tab !== "todas" && c.status !== tab) return false;
      if (busca) {
        const q = busca.toLowerCase();
        return (
          c.codigo.toLowerCase().includes(q) ||
          c.remetente.toLowerCase().includes(q) ||
          c.destinatario.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [busca, tab]);

  const pesoTotalTransito = cargasBase.filter(c => c.status === "em trânsito" || c.status === "coletada").reduce((s, c) => s + c.pesoKg, 0);

  return (
    <Box>
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "stretch", md: "center" }} sx={{ mb: 3 }} spacing={2}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Cargas</Typography>
          <Typography color="text.secondary">Transporte de volumes com controle de peso e emissão fiscal.</Typography>
        </Box>
        <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={() => setNovoOpen(true)} sx={{ alignSelf: { xs: "stretch", md: "auto" } }}>
          Nova carga
        </Button>
      </Stack>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: "Cargas ativas", value: cargasBase.filter(c => c.status !== "entregue" && c.status !== "cancelada").length, color: "primary.main", icon: <LocalShippingIcon /> },
          { label: "Peso em trânsito", value: `${(pesoTotalTransito / 1000).toFixed(1)} t`, color: "#B45309", icon: <ScaleIcon /> },
          { label: "Com NF-e", value: cargasBase.filter(c => c.temNF).length, color: "secondary.main", icon: <ReceiptLongIcon /> },
          { label: "Entregues", value: cargasBase.filter(c => c.status === "entregue").length, color: "#12874A", icon: <CheckCircleIcon /> },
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
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> } }}
            />
          </Stack>
        </CardContent>
        <Box sx={{ overflowX: "auto", width: "100%" }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Código</TableCell>
                <TableCell>Remetente / Destinatário</TableCell>
                <TableCell>Trecho</TableCell>
                <TableCell align="right">Peso</TableCell>
                <TableCell align="right">Volumes</TableCell>
                <TableCell>NF-e</TableCell>
                <TableCell align="right">Valor</TableCell>
                <TableCell>Situação</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRowsSkeleton rows={5} cols={8} />
              ) : (
                <>
                  {lista.map((c) => (
                    <TableRow key={c.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{c.codigo}</TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{c.remetente}</Typography>
                        <Typography variant="caption" color="text.secondary">→ {c.destinatario}</Typography>
                      </TableCell>
                      <TableCell>{c.origem} → {c.destino}</TableCell>
                      <TableCell align="right">{c.pesoKg.toLocaleString("pt-BR")} kg</TableCell>
                      <TableCell align="right">{c.volumes}</TableCell>
                      <TableCell>
                        {c.temNF ? <Chip size="small" color="success" variant="outlined" label="Emitida" /> : <Chip size="small" variant="outlined" label="Sem NF" />}
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>R$ {c.valor.toFixed(2).replace(".", ",")}</TableCell>
                      <TableCell><StatusChip status={c.status} /></TableCell>
                    </TableRow>
                  ))}
                  {lista.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8}>
                        <Alert severity="info" variant="outlined" sx={{ border: "none" }}>
                          Nenhuma carga encontrada com os filtros atuais.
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

      <NovaCargaDrawer open={novoOpen} onClose={() => setNovoOpen(false)} />
    </Box>
  );
}

function StatusChip({ status }: { status: Carga["status"] }) {
  const map: Record<Carga["status"], { color: "default" | "success" | "warning" | "info" | "error"; label: string }> = {
    coletada: { color: "info", label: "Coletada" },
    "em trânsito": { color: "warning", label: "Em trânsito" },
    entregue: { color: "success", label: "Entregue" },
    cancelada: { color: "error", label: "Cancelada" },
  };
  const m = map[status];
  return <Chip size="small" color={m.color} label={m.label} variant="outlined" />;
}

function NovaCargaDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [origem, setOrigem] = useState("Manaus");
  const [destino, setDestino] = useState("Coari");
  const [viagemId, setViagemId] = useState<string | null>(null);
  const [remetente, setRemetente] = useState("");
  const [destinatario, setDestinatario] = useState("");
  const [peso, setPeso] = useState("");
  const [volumes, setVolumes] = useState("");
  const [valor, setValor] = useState("");
  const [temNF, setTemNF] = useState(false);
  const [chaveNF, setChaveNF] = useState("");
  const [pagador, setPagador] = useState<"origem" | "destino">("origem");

  const viagem = viagens.find((v) => v.id === viagemId);
  const embarcacao = viagem ? embarcacoes.find((e) => e.nome === viagem.embarcacao) : null;
  const pesoNum = parseFloat(peso) || 0;
  const capUsada = embarcacao ? (pesoNum / embarcacao.capacidadeCargaKg) * 100 : 0;
  const excedeCapacidade = capUsada > 100;

  const valorNum = parseFloat(valor) || 0;
  const cobrarAgora = pagador === "origem" && valorNum > 0;

  const doSave = async () => {
    await new Promise((r) => setTimeout(r, 700));
    if (cobrarAgora) {
      registrarMovimento({
        tipo: "entrada",
        forma: "dinheiro",
        valor: valorNum,
        descricao: `Carga ${remetente || "—"} → ${destinatario || "—"}`,
        ts: new Date().toISOString(),
      });
    }
    onClose();
  };

  const registrar = async () => {
    if (cobrarAgora && !getCaixa()) {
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
      slotProps={{ paper: { sx: { width: { xs: "100%", md: 580 } } } }}
    >
      <Box sx={{ p: 3, borderBottom: "1px solid", borderColor: "divider", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Nova carga</Typography>
          <Typography variant="body2" color="text.secondary">Registro fiscal e controle de peso.</Typography>
        </Box>
        <IconButton onClick={onClose}><CloseIcon /></IconButton>
      </Box>

      <Box sx={{ p: 3, overflowY: "auto", flex: 1 }}>
        <Typography variant="overline" color="text.secondary">Viagem vinculada</Typography>
        <Box sx={{ mt: 0.5, mb: 3 }}>
          <ViagemPicker
            value={viagemId}
            onChange={(id, v: Viagem | null) => {
              setViagemId(id);
              if (v) { setOrigem(v.origem); setDestino(v.destino); }
            }}
            origemNome={origem}
            destinoNome={destino}
            contexto="carga"
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography variant="overline" color="text.secondary">Partes</Typography>
        <Grid container spacing={2} sx={{ mt: 0.5, mb: 3 }}>
          <Grid size={12}>
            <TextField fullWidth label="Remetente (CPF/CNPJ ou razão social)" value={remetente} onChange={(e) => setRemetente(e.target.value)} />
          </Grid>
          <Grid size={12}>
            <TextField fullWidth label="Destinatário" value={destinatario} onChange={(e) => setDestinatario(e.target.value)} />
          </Grid>
          <Grid size={12}>
            <TextField select fullWidth label="Responsável pelo pagamento" value={pagador} onChange={(e) => setPagador(e.target.value as "origem" | "destino")}>
              <MenuItem value="origem">Pago na origem</MenuItem>
              <MenuItem value="destino">Pago na entrega</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        <Divider sx={{ my: 2 }} />

        <Typography variant="overline" color="text.secondary">Volume e valor</Typography>
        <Grid container spacing={2} sx={{ mt: 0.5, mb: 2 }}>
          <Grid size={6}>
            <TextField
              fullWidth
              type="number"
              label="Peso bruto"
              value={peso}
              onChange={(e) => setPeso(e.target.value)}
              slotProps={{ input: { endAdornment: <InputAdornment position="end">kg</InputAdornment> } }}
            />
          </Grid>
          <Grid size={6}>
            <TextField fullWidth type="number" label="Quantidade de volumes" value={volumes} onChange={(e) => setVolumes(e.target.value)} />
          </Grid>
          <Grid size={12}>
            <TextField
              fullWidth
              label="Valor do frete"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              slotProps={{ input: { startAdornment: <InputAdornment position="start">R$</InputAdornment> } }}
            />
          </Grid>
        </Grid>

        {embarcacao && pesoNum > 0 && (
          <Box sx={{ p: 2, borderRadius: 2, bgcolor: "background.default", mb: 2 }}>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
              <Typography variant="body2" color="text.secondary">Capacidade utilizada</Typography>
              <Typography variant="body2" sx={{ fontWeight: 700, color: excedeCapacidade ? "error.main" : "text.primary" }}>
                {pesoNum.toLocaleString("pt-BR")} / {embarcacao.capacidadeCargaKg.toLocaleString("pt-BR")} kg
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={Math.min(capUsada, 100)}
              color={excedeCapacidade ? "error" : capUsada > 80 ? "warning" : "primary"}
              sx={{ height: 8, borderRadius: 999 }}
            />
            {excedeCapacidade && (
              <Alert severity="error" sx={{ mt: 1.5 }}>
                A carga excede a capacidade da embarcação. Divida em outra viagem.
              </Alert>
            )}
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        <FormControlLabel
          control={<Switch checked={temNF} onChange={(e) => setTemNF(e.target.checked)} />}
          label="Carga com nota fiscal"
        />
        {temNF && (
          <TextField
            fullWidth
            label="Chave de acesso da NF-e (44 dígitos)"
            value={chaveNF}
            onChange={(e) => setChaveNF(e.target.value)}
            sx={{ mt: 2 }}
            helperText="Ao informar, os dados fiscais serão preenchidos automaticamente."
          />
        )}
      </Box>

      <Box sx={{ p: 3, borderTop: "1px solid", borderColor: "divider", bgcolor: "background.default" }}>
        <Stack direction="row" spacing={1.5}>
          <Button fullWidth onClick={onClose}>Cancelar</Button>
          <ConfirmSubmitButton
            fullWidth
            variant="contained"
            disabled={excedeCapacidade || !viagemId || !remetente || !destinatario || !peso}
            confirmTitle="Registrar carga?"
            confirmLabel="Registrar"
            confirmMessage={
              <Box>
                <Typography variant="body2" sx={{ mb: 1 }}>Confirme os dados antes de registrar:</Typography>
                <Typography variant="body2"><strong>Remetente:</strong> {remetente || "—"}</Typography>
                <Typography variant="body2"><strong>Destinatário:</strong> {destinatario || "—"}</Typography>
                <Typography variant="body2"><strong>Trecho:</strong> {origem} → {destino}</Typography>
                <Typography variant="body2"><strong>Peso:</strong> {pesoNum.toLocaleString("pt-BR")} kg em {volumes || 0} volumes</Typography>
                <Typography variant="body2"><strong>NF-e:</strong> {temNF ? "sim" : "não"}</Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  <strong>Frete: R$ {(parseFloat(valor) || 0).toFixed(2).replace(".", ",")}</strong> ({pagador === "origem" ? "pago na origem" : "pago na entrega"})
                </Typography>
              </Box>
            }
            onConfirm={registrar}
          >
            Registrar carga
          </ConfirmSubmitButton>
        </Stack>
      </Box>
    </Drawer>
  );
}
