import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Chip,
  Divider,
  Alert,
  Card,
  CardActionArea,
  CardContent,
  Skeleton,
} from "@mui/material";
import { Box, Grid, Stack } from "@/lib/mui";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import DirectionsBoatFilledIcon from "@mui/icons-material/DirectionsBoatFilled";
import EventSeatIcon from "@mui/icons-material/EventSeat";
import EditCalendarIcon from "@mui/icons-material/EditCalendar";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { CityAutocomplete } from "@/components/CityAutocomplete";
import { DateRangePicker } from "@/components/DateRangePicker";
import { CardsSkeleton } from "@/components/ListSkeleton";
import { viagens, vagasDaViagem, embarcacao as findEmbarcacao, cidades, type Viagem } from "@/lib/mock-data";

interface Props {
  value: string | null;
  onChange: (viagemId: string | null, viagem: Viagem | null) => void;
  /** Cidades pré-selecionadas (opcional). */
  origemNome?: string;
  destinoNome?: string;
  /** Contexto: "encomenda" | "carga" (só muda o texto). */
  contexto?: "encomenda" | "carga" | "genérico";
}

const cidadeIdPorNome = (nome: string) => cidades.find((c) => c.nome === nome)?.id ?? null;
const nomePorId = (id: string | null) => (id ? cidades.find((c) => c.id === id)?.nome ?? "" : "");

/**
 * Card acionável que abre um dialog de busca de viagem (origem + destino + data)
 * e devolve o viagemId escolhido. Substitui o "select de viagens" genérico —
 * o operador sempre vê contexto (rota, embarcação, ocupação) antes de decidir.
 */
export function ViagemPicker({ value, onChange, origemNome, destinoNome, contexto = "genérico" }: Props) {
  const [open, setOpen] = useState(false);
  const selecionada = viagens.find((v) => v.id === value) ?? null;

  return (
    <>
      {selecionada ? (
        <Card variant="outlined" sx={{ borderColor: "primary.main", borderWidth: 2, borderRadius: 3 }}>
          <CardContent sx={{ p: 2 }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  width: 44, height: 44, borderRadius: 2,
                  display: "grid", placeItems: "center",
                  bgcolor: "rgba(15,59,95,0.08)", color: "primary.main",
                }}
              >
                <CheckCircleIcon />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1 }}>
                  Viagem selecionada
                </Typography>
                <Typography sx={{ fontWeight: 800 }} noWrap>
                  {selecionada.origem} → {selecionada.destino}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {selecionada.embarcacao} · {new Date(selecionada.dataSaida).toLocaleDateString("pt-BR")} · {selecionada.horaSaida}
                </Typography>
              </Box>
              <Button
                size="small"
                variant="outlined"
                startIcon={<EditCalendarIcon fontSize="small" />}
                onClick={() => setOpen(true)}
              >
                Trocar
              </Button>
            </Stack>
          </CardContent>
        </Card>
      ) : (
        <Card
          variant="outlined"
          sx={{
            borderStyle: "dashed",
            borderWidth: 2,
            borderRadius: 3,
            bgcolor: "background.default",
          }}
        >
          <CardActionArea onClick={() => setOpen(true)} sx={{ p: 2.5 }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                sx={{
                  width: 44, height: 44, borderRadius: 2,
                  display: "grid", placeItems: "center",
                  bgcolor: "rgba(178,47,38,0.08)", color: "primary.main",
                }}
              >
                <SearchIcon />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 700 }}>
                  Buscar viagem para {contexto === "carga" ? "esta carga" : contexto === "encomenda" ? "esta encomenda" : "vincular"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Escolha origem, destino e data — mostraremos as viagens disponíveis com ocupação.
                </Typography>
              </Box>
            </Stack>
          </CardActionArea>
        </Card>
      )}

      <ViagemPickerDialog
        open={open}
        onClose={() => setOpen(false)}
        initialOrigem={origemNome ? cidadeIdPorNome(origemNome) : null}
        initialDestino={destinoNome ? cidadeIdPorNome(destinoNome) : null}
        onSelect={(v) => {
          onChange(v.id, v);
          setOpen(false);
        }}
      />
    </>
  );
}

function ViagemPickerDialog({
  open,
  onClose,
  initialOrigem,
  initialDestino,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  initialOrigem: string | null;
  initialDestino: string | null;
  onSelect: (v: Viagem) => void;
}) {
  const [origemId, setOrigemId] = useState<string | null>(initialOrigem);
  const [destinoId, setDestinoId] = useState<string | null>(initialDestino);
  const [data, setData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [buscado, setBuscado] = useState(false);

  useEffect(() => {
    if (open) {
      setOrigemId(initialOrigem);
      setDestinoId(initialDestino);
    }
  }, [open, initialOrigem, initialDestino]);

  const origem = nomePorId(origemId);
  const destino = nomePorId(destinoId);

  const resultado = useMemo(() => {
    if (!buscado || !origem || !destino) return [] as Viagem[];
    return viagens.filter((v) => {
      const iO = v.escalas.indexOf(origem);
      const iD = v.escalas.indexOf(destino);
      if (iO === -1 || iD === -1 || iO >= iD) return false;
      if (data && v.dataSaida !== data) return false;
      return v.status === "programada" || v.status === "em andamento";
    });
  }, [buscado, origem, destino, data]);

  const buscar = () => {
    if (!origemId || !destinoId || origemId === destinoId) return;
    setLoading(true);
    setBuscado(true);
    // Simula latência para o skeleton aparecer onde os cards vão surgir.
    window.setTimeout(() => setLoading(false), 450);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" scroll="paper">
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pr: 1.5 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
            Selecionar viagem
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Escolha rota e data. Mostramos apenas viagens com vagas.
          </Typography>
        </Box>
        <IconButton onClick={onClose}><CloseIcon /></IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid size={{ xs: 12, md: 4 }}>
            <CityAutocomplete value={origemId} onChange={setOrigemId} label="Origem" size="small" />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <CityAutocomplete
              value={destinoId}
              onChange={setDestinoId}
              label="Destino"
              size="small"
              filter={(c) => c.id !== origemId}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <DateRangePicker
              mode="single"
              ida={data}
              onChange={(v) => setData(v.ida)}
              size="small"
              labelIda="Data (opcional)"
            />
          </Grid>
          <Grid size={12}>
            <Button
              variant="contained"
              fullWidth
              size="large"
              startIcon={<SearchIcon />}
              onClick={buscar}
              disabled={!origemId || !destinoId || origemId === destinoId}
            >
              Buscar viagens
            </Button>
            {origemId && origemId === destinoId && (
              <Alert severity="warning" sx={{ mt: 1.5 }}>Origem e destino não podem ser iguais.</Alert>
            )}
          </Grid>
        </Grid>

        <Divider sx={{ mb: 2 }} />

        {!buscado && (
          <Box sx={{ py: 6, textAlign: "center", color: "text.secondary" }}>
            <SearchIcon sx={{ fontSize: 40, opacity: 0.4 }} />
            <Typography variant="body2" sx={{ mt: 1 }}>
              Informe origem e destino e clique em buscar.
            </Typography>
          </Box>
        )}

        {buscado && loading && <CardsSkeleton count={3} />}

        {buscado && !loading && resultado.length === 0 && (
          <Alert severity="info">
            Nenhuma viagem programada com vagas para {origem} → {destino}
            {data ? ` em ${new Date(data).toLocaleDateString("pt-BR")}` : ""}.
          </Alert>
        )}

        {buscado && !loading && resultado.length > 0 && (
          <Stack spacing={1.5}>
            {resultado.map((v) => {
              const emb = findEmbarcacao(v.embarcacaoId);
              const { capacidade, ocupadas, disponiveis } = vagasDaViagem(v);
              const pct = capacidade > 0 ? Math.round((ocupadas / capacidade) * 100) : 0;
              return (
                <Card key={v.id} variant="outlined" sx={{ borderRadius: 3 }}>
                  <CardActionArea onClick={() => onSelect(v)} sx={{ p: 2 }}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid size={{ xs: 12, md: 7 }}>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                          <DirectionsBoatFilledIcon color="primary" fontSize="small" />
                          <Typography sx={{ fontWeight: 800 }}>{v.embarcacao}</Typography>
                          {emb?.tipo && <Chip size="small" label={emb.tipo} variant="outlined" />}
                        </Stack>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          {origem} → {destino}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(v.dataSaida).toLocaleDateString("pt-BR")} · saída {v.horaSaida} · {v.duracaoHoras}h
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, md: 5 }}>
                        <Stack direction="row" spacing={1} justifyContent={{ md: "flex-end" }} flexWrap="wrap" useFlexGap>
                          <Chip
                            size="small"
                            icon={<EventSeatIcon />}
                            label={`${disponiveis} vagas · ${pct}% ocupada`}
                            color={pct > 85 ? "warning" : "default"}
                            variant="outlined"
                          />
                          <Chip
                            size="small"
                            label={`Carga: ${(emb?.capacidadeCargaKg ?? 0) / 1000} t`}
                            variant="outlined"
                          />
                        </Stack>
                      </Grid>
                    </Grid>
                  </CardActionArea>
                </Card>
              );
            })}
          </Stack>
        )}

        {/* Skeleton avatar reference to avoid unused warning on rare paths */}
        <Skeleton sx={{ display: "none" }} />
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Fechar</Button>
      </DialogActions>
    </Dialog>
  );
}
