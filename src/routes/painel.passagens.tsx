import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  TextField,
  MenuItem,
  Button,
  Chip,
  Stepper,
  Step,
  StepLabel,
  Divider,
  Paper,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment,
  IconButton,
  Tooltip,
  Collapse,
} from "@mui/material";
import { Box, Grid, Stack } from "@/lib/mui";
import SearchIcon from "@mui/icons-material/Search";
import DirectionsBoatFilledIcon from "@mui/icons-material/DirectionsBoatFilled";
import EventSeatIcon from "@mui/icons-material/EventSeat";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import PersonIcon from "@mui/icons-material/Person";
import PaymentsIcon from "@mui/icons-material/Payments";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import {
  cidades,
  buscarViagens,
  precoTrecho,
  formasPagamento,
  embarcacao as findEmbarcacao,
  type Viagem,
} from "@/lib/mock-data";
import { EmbarcacaoDetalhe } from "@/components/EmbarcacaoDetalhe";
import { getCaixa, registrarMovimento, requireCaixa } from "@/lib/caixa-store";


export const Route = createFileRoute("/painel/passagens")({
  component: PassagensPage,
});

const STEPS = ["Buscar viagem", "Passageiro", "Pagamento", "Confirmação"];

interface Passageiro {
  cpf: string;
  nome: string;
  rg: string;
  telefone: string;
}

interface Pagamento {
  formaId: string;
  valor: number;
}

function PassagensPage() {
  const [step, setStep] = useState(0);
  const [embarque, setEmbarque] = useState("Manaus");
  const [desembarque, setDesembarque] = useState("Coari");
  const [data, setData] = useState("");
  const [resultado, setResultado] = useState<Viagem[] | null>(null);
  const [expandida, setExpandida] = useState<string | null>(null);
  const [viagemSel, setViagemSel] = useState<Viagem | null>(null);
  const [passageiro, setPassageiro] = useState<Passageiro>({ cpf: "", nome: "", rg: "", telefone: "" });
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [emitida, setEmitida] = useState<null | { codigo: string }>(null);

  const preco = viagemSel ? precoTrecho(viagemSel, embarque, desembarque) : 0;
  const totalPago = pagamentos.reduce((s, p) => s + p.valor, 0);
  const restante = preco - totalPago;

  const buscar = () => {
    if (embarque === desembarque) return;
    setResultado(buscarViagens(embarque, desembarque, data || undefined));
  };

  const selecionar = (v: Viagem) => {
    setViagemSel(v);
    setStep(1);
  };

  const buscarCPF = () => {
    // Mock: se CPF terminar em par, "reaproveita" um cadastro
    if (passageiro.cpf.replace(/\D/g, "").length >= 11) {
      const last = passageiro.cpf.slice(-1);
      if (parseInt(last, 10) % 2 === 0) {
        setPassageiro({
          ...passageiro,
          nome: "Maria S. Almeida",
          rg: "23.145.892-0",
          telefone: "(92) 99123-4567",
        });
      }
    }
  };

  const finalizar = () => {
    registrarMovimento({
      tipo: "entrada",
      forma: "dinheiro",
      valor: preco,
      descricao: `Passagem ${passageiro.nome || "—"} · ${embarque} → ${desembarque}`,
      ts: new Date().toISOString(),
    });
    setEmitida({ codigo: "PAX-" + Math.floor(100000 + Math.random() * 900000) });
    setConfirmDialog(false);
    setStep(3);
  };

  const abrirConfirmacao = () => {
    if (!getCaixa()) {
      requireCaixa(() => setConfirmDialog(true));
      return;
    }
    setConfirmDialog(true);
  };

  const reset = () => {
    setStep(0);
    setResultado(null);
    setViagemSel(null);
    setPassageiro({ cpf: "", nome: "", rg: "", telefone: "" });
    setPagamentos([]);
    setEmitida(null);
  };

  return (
    <Box>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={1} sx={{ mb: 3 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Venda de passagens</Typography>
          <Typography color="text.secondary">Atendimento presencial no guichê.</Typography>
        </Box>
      </Stack>

      <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, mb: 3, border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
        <Stepper activeStep={step} alternativeLabel>
          {STEPS.map((s) => (
            <Step key={s}><StepLabel>{s}</StepLabel></Step>
          ))}
        </Stepper>
      </Paper>

      {/* STEP 0 — Buscar */}
      {step === 0 && (
        <Stack spacing={3}>
          <Card>
            <CardContent>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 3.5 }}>
                  <TextField select fullWidth label="Cidade de embarque" value={embarque} onChange={(e) => setEmbarque(e.target.value)}>
                    {cidades.map((c) => <MenuItem key={c.id} value={c.nome}>{c.nome} — {c.uf}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, md: 3.5 }}>
                  <TextField select fullWidth label="Cidade de desembarque" value={desembarque} onChange={(e) => setDesembarque(e.target.value)}>
                    {cidades.map((c) => <MenuItem key={c.id} value={c.nome}>{c.nome} — {c.uf}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Data (opcional)"
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 2 }}>
                  <Button fullWidth size="large" variant="contained" startIcon={<SearchIcon />} onClick={buscar} sx={{ height: "100%" }}>
                    Buscar
                  </Button>
                </Grid>
              </Grid>
              {embarque === desembarque && (
                <Alert severity="warning" sx={{ mt: 2 }}>Escolha cidades diferentes para embarque e desembarque.</Alert>
              )}
            </CardContent>
          </Card>

          {resultado !== null && (
            <Stack spacing={2}>
              {resultado.length === 0 ? (
                <Alert severity="info">Nenhuma viagem encontrada para o trajeto solicitado.</Alert>
              ) : (
                resultado.map((v) => {
                  const p = precoTrecho(v, embarque, desembarque);
                  const livres = v.vagas - v.vagasOcupadas;
                  const aberta = expandida === v.id;
                  const emb = findEmbarcacao(v.embarcacaoId);
                  return (
                    <Card key={v.id}>
                      <CardContent>
                        <Grid container spacing={2} alignItems="center">
                          <Grid size={{ xs: 12, md: 7 }}>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                              <DirectionsBoatFilledIcon color="primary" fontSize="small" />
                              <Typography sx={{ fontWeight: 700 }}>{v.embarcacao}</Typography>
                              <Chip size="small" label={v.status} sx={{ textTransform: "capitalize" }} />
                            </Stack>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                              {v.horaSaida} — {embarque} → {desembarque} {v.horaChegada}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(v.dataSaida).toLocaleDateString("pt-BR")} · {v.duracaoHoras}h
                            </Typography>
                            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} flexWrap="wrap" useFlexGap>
                              <Chip size="small" variant="outlined" icon={<EventSeatIcon />} label={`${livres} vagas`} color={livres < 20 ? "warning" : "default"} />
                              {v.alimentacao && <Chip size="small" variant="outlined" icon={<RestaurantIcon />} label="Alimentação" />}
                            </Stack>
                          </Grid>
                          <Grid size={{ xs: 12, md: 5 }}>
                            <Stack direction={{ xs: "row", md: "column" }} alignItems={{ md: "flex-end" }} justifyContent="space-between">
                              <Box textAlign={{ md: "right" }}>
                                <Typography variant="caption" color="text.secondary">valor da passagem</Typography>
                                <Typography variant="h4" sx={{ fontWeight: 800, color: "primary.main", lineHeight: 1 }}>
                                  R$ {p.toFixed(2).replace(".", ",")}
                                </Typography>
                              </Box>
                              <Button variant="contained" onClick={() => selecionar(v)} endIcon={<ArrowForwardIcon />} sx={{ mt: { md: 2 } }}>
                                Selecionar
                              </Button>
                            </Stack>
                          </Grid>
                        </Grid>
                      </CardContent>
                      <Divider />
                      <Button
                        fullWidth
                        onClick={() => setExpandida(aberta ? null : v.id)}
                        endIcon={aberta ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                        sx={{ borderRadius: 0, py: 1.25, color: "text.secondary", fontWeight: 600 }}
                      >
                        {aberta ? "Ocultar detalhes da embarcação" : "Mais detalhes da embarcação"}
                      </Button>
                      <Collapse in={aberta} timeout="auto" unmountOnExit>
                        <Divider />
                        <EmbarcacaoDetalhe viagem={v} embarcacao={emb} />
                      </Collapse>
                    </Card>
                  );
                })
              )}
            </Stack>
          )}
        </Stack>
      )}

      {/* STEP 1 — Passageiro */}
      {step === 1 && viagemSel && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Card>
              <CardContent>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <PersonIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>Dados do passageiro</Typography>
                </Stack>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 4 }}>
                    <TextField
                      fullWidth
                      label="CPF"
                      value={passageiro.cpf}
                      onChange={(e) => setPassageiro({ ...passageiro, cpf: e.target.value })}
                      onBlur={buscarCPF}
                      placeholder="000.000.000-00"
                      slotProps={{
                        input: {
                          endAdornment: (
                            <InputAdornment position="end">
                              <Tooltip title="Buscar cadastro">
                                <IconButton onClick={buscarCPF} size="small"><SearchIcon fontSize="small" /></IconButton>
                              </Tooltip>
                            </InputAdornment>
                          ),
                        },
                      }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 8 }}>
                    <TextField fullWidth label="Nome completo" value={passageiro.nome} onChange={(e) => setPassageiro({ ...passageiro, nome: e.target.value })} />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField fullWidth label="RG" value={passageiro.rg} onChange={(e) => setPassageiro({ ...passageiro, rg: e.target.value })} />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField fullWidth label="Telefone" value={passageiro.telefone} onChange={(e) => setPassageiro({ ...passageiro, telefone: e.target.value })} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <ResumoViagem viagem={viagemSel} embarque={embarque} desembarque={desembarque} preco={preco} />
          </Grid>
          <Grid size={12}>
            <Stack direction="row" spacing={1.5}>
              <Button startIcon={<ArrowBackIcon />} onClick={() => setStep(0)}>Voltar</Button>
              <Box sx={{ flex: 1 }} />
              <Button
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                disabled={!passageiro.cpf || !passageiro.nome}
                onClick={() => setStep(2)}
              >
                Continuar
              </Button>
            </Stack>
          </Grid>
        </Grid>
      )}

      {/* STEP 2 — Pagamento */}
      {step === 2 && viagemSel && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Card>
              <CardContent>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                  <PaymentsIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>Pagamento</Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Pode ser dividido em várias formas de pagamento.
                </Typography>

                <AdicionarPagamento
                  restante={restante}
                  onAdd={(p) => setPagamentos([...pagamentos, p])}
                />

                {pagamentos.length > 0 && (
                  <Box sx={{ mt: 3 }}>
                    <Divider sx={{ mb: 2 }} />
                    <Stack spacing={1.5}>
                      {pagamentos.map((p, i) => {
                        const forma = formasPagamento.find((f) => f.id === p.formaId);
                        return (
                          <Stack key={i} direction="row" alignItems="center" spacing={2} sx={{ p: 1.5, borderRadius: 2, bgcolor: "background.default" }}>
                            <PaymentsIcon color="action" />
                            <Box sx={{ flex: 1 }}>
                              <Typography sx={{ fontWeight: 600 }}>{forma?.label}</Typography>
                            </Box>
                            <Typography sx={{ fontWeight: 700 }}>R$ {p.valor.toFixed(2).replace(".", ",")}</Typography>
                            <IconButton size="small" onClick={() => setPagamentos(pagamentos.filter((_, idx) => idx !== i))}>
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                        );
                      })}
                    </Stack>
                  </Box>
                )}

                <Divider sx={{ my: 2.5 }} />
                <Stack direction="row" justifyContent="space-between">
                  <Typography color="text.secondary">Total pago</Typography>
                  <Typography sx={{ fontWeight: 700 }}>R$ {totalPago.toFixed(2).replace(".", ",")}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" sx={{ mt: 0.5 }}>
                  <Typography color="text.secondary">Restante</Typography>
                  <Typography sx={{ fontWeight: 700, color: restante > 0 ? "warning.main" : "success.main" }}>
                    R$ {restante.toFixed(2).replace(".", ",")}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <ResumoViagem viagem={viagemSel} embarque={embarque} desembarque={desembarque} preco={preco} passageiro={passageiro} />
          </Grid>
          <Grid size={12}>
            <Stack direction="row" spacing={1.5}>
              <Button startIcon={<ArrowBackIcon />} onClick={() => setStep(1)}>Voltar</Button>
              <Box sx={{ flex: 1 }} />
              <Button
                variant="contained"
                disabled={restante > 0.001 || restante < -0.001}
                onClick={abrirConfirmacao}
                startIcon={<CheckCircleIcon />}
              >
                Emitir passagem
              </Button>
            </Stack>
          </Grid>
        </Grid>
      )}

      {/* STEP 3 — Confirmação */}
      {step === 3 && viagemSel && emitida && (
        <Card>
          <CardContent sx={{ p: { xs: 3, md: 6 }, textAlign: "center" }}>
            <Box sx={{ display: "inline-flex", p: 2, borderRadius: "50%", bgcolor: "success.main", color: "#fff", mb: 2 }}>
              <CheckCircleIcon sx={{ fontSize: 48 }} />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>Passagem emitida!</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Código de reserva <strong>{emitida.codigo}</strong>
            </Typography>
            <Box sx={{ mt: 4, mx: "auto", maxWidth: 480 }}>
              <ResumoViagem viagem={viagemSel} embarque={embarque} desembarque={desembarque} preco={preco} passageiro={passageiro} />
            </Box>
            <Stack direction="row" spacing={1.5} justifyContent="center" sx={{ mt: 4 }}>
              <Button variant="outlined" onClick={reset}>Nova venda</Button>
              <Button variant="contained">Imprimir bilhete</Button>
            </Stack>
          </CardContent>
        </Card>
      )}

      <Dialog open={confirmDialog} onClose={() => setConfirmDialog(false)}>
        <DialogTitle>Confirmar emissão</DialogTitle>
        <DialogContent>
          <Typography>
            Emitir passagem de <strong>{passageiro.nome}</strong> na viagem <strong>{viagemSel?.embarcacao}</strong>?
            O valor de <strong>R$ {preco.toFixed(2).replace(".", ",")}</strong> entrará no seu caixa.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialog(false)}>Cancelar</Button>
          <Button variant="contained" onClick={finalizar}>Confirmar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function AdicionarPagamento({ restante, onAdd }: { restante: number; onAdd: (p: Pagamento) => void }) {
  const [formaId, setFormaId] = useState("din");
  const [valor, setValor] = useState<string>(restante > 0 ? restante.toFixed(2) : "");

  const add = () => {
    const v = parseFloat(valor.replace(",", "."));
    if (!isNaN(v) && v > 0) {
      onAdd({ formaId, valor: v });
      setValor("");
    }
  };

  return (
    <Grid container spacing={1.5} alignItems="center">
      <Grid size={{ xs: 12, sm: 5 }}>
        <TextField select fullWidth label="Forma de pagamento" value={formaId} onChange={(e) => setFormaId(e.target.value)}>
          {formasPagamento.map((f) => <MenuItem key={f.id} value={f.id}>{f.label}</MenuItem>)}
        </TextField>
      </Grid>
      <Grid size={{ xs: 8, sm: 4 }}>
        <TextField
          fullWidth
          label="Valor"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          slotProps={{ input: { startAdornment: <InputAdornment position="start">R$</InputAdornment> } }}
        />
      </Grid>
      <Grid size={{ xs: 4, sm: 3 }}>
        <Button fullWidth size="large" variant="outlined" onClick={add} sx={{ height: "100%" }}>Adicionar</Button>
      </Grid>
    </Grid>
  );
}

function ResumoViagem({
  viagem, embarque, desembarque, preco, passageiro,
}: {
  viagem: Viagem;
  embarque: string;
  desembarque: string;
  preco: number;
  passageiro?: Passageiro;
}) {
  return (
    <Card sx={{ position: "sticky", top: 88 }}>
      <CardContent>
        <Typography variant="overline" color="text.secondary">Resumo</Typography>
        <Typography variant="h6" sx={{ fontWeight: 700, mt: 0.5 }}>
          {embarque} → {desembarque}
        </Typography>
        <Stack spacing={1} sx={{ mt: 2 }} divider={<Divider />}>
          <Row label="Embarcação" value={viagem.embarcacao} />
          <Row label="Data" value={new Date(viagem.dataSaida).toLocaleDateString("pt-BR")} />
          <Row label="Horário" value={`${viagem.horaSaida} → ${viagem.horaChegada}`} />
          {passageiro?.nome && <Row label="Passageiro" value={passageiro.nome} />}
        </Stack>
        <Divider sx={{ my: 2 }} />
        <Stack direction="row" justifyContent="space-between" alignItems="baseline">
          <Typography color="text.secondary">Valor</Typography>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "primary.main" }}>
            R$ {preco.toFixed(2).replace(".", ",")}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={2}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 600, textAlign: "right" }}>{value}</Typography>
    </Stack>
  );
}
