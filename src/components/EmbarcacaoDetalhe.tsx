import { Fragment } from "react";
import { Typography, Chip, Avatar } from "@mui/material";
import { Box, Grid, Stack } from "@/lib/mui";
import DirectionsBoatFilledIcon from "@mui/icons-material/DirectionsBoatFilled";
import EventIcon from "@mui/icons-material/Event";
import ScaleIcon from "@mui/icons-material/Scale";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import RouteIcon from "@mui/icons-material/Route";
import PlaceIcon from "@mui/icons-material/Place";
import type { Embarcacao, Viagem } from "@/lib/mock-data";

interface Props {
  viagem: Viagem;
  embarcacao?: Embarcacao;
}

/**
 * Painel expandido com foto + capacidade + serviços + rota completa.
 * Totalmente responsivo — a foto respeita a largura do container pai
 * (usa aspectRatio, não altura fixa) e nunca vaza para o eixo horizontal.
 */
export function EmbarcacaoDetalhe({ viagem, embarcacao }: Props) {
  const foto = embarcacao?.fotos?.[0];
  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: "background.default", width: "100%", maxWidth: "100%", overflow: "hidden" }}>
      <Grid container spacing={{ xs: 2, md: 2.5 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Box
            sx={{
              width: "100%",
              maxWidth: "100%",
              aspectRatio: "16 / 10",
              borderRadius: 2,
              overflow: "hidden",
              bgcolor: "action.hover",
              display: "grid",
              placeItems: "center",
              backgroundImage: foto ? `url(${foto})` : "none",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            {!foto && (
              <Stack alignItems="center" spacing={1} sx={{ color: "text.disabled" }}>
                <DirectionsBoatFilledIcon sx={{ fontSize: 40 }} />
                <Typography variant="caption">Sem foto cadastrada</Typography>
              </Stack>
            )}
          </Box>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1.5 }}>
            <Avatar sx={{ bgcolor: "rgba(178,47,38,0.1)", color: "primary.main" }}>
              <DirectionsBoatFilledIcon />
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1 }} noWrap>
                {embarcacao?.nome ?? viagem.embarcacao}
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 0.5 }} flexWrap="wrap" useFlexGap>
                {embarcacao?.tipo && <Chip size="small" label={embarcacao.tipo} variant="outlined" />}
                {embarcacao?.registro && (
                  <Chip size="small" label={`Reg. ${embarcacao.registro}`} variant="outlined" />
                )}
              </Stack>
            </Box>
          </Stack>

          <Grid container spacing={1.5} sx={{ mb: 2 }}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Metric icon={<PeopleAltIcon fontSize="small" />} label="Passageiros" value={String(embarcacao?.capacidadePax ?? "—")} />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Metric
                icon={<ScaleIcon fontSize="small" />}
                label="Carga"
                value={embarcacao ? `${(embarcacao.capacidadeCargaKg / 1000).toFixed(1)} t` : "—"}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Metric
                icon={<EventIcon fontSize="small" />}
                label="Saída"
                value={`${new Date(viagem.dataSaida).toLocaleDateString("pt-BR")} · ${viagem.horaSaida}`}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <Metric icon={<RouteIcon fontSize="small" />} label="Duração" value={`${viagem.duracaoHoras}h`} />
            </Grid>
          </Grid>

          {embarcacao?.servicos && embarcacao.servicos.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography variant="overline" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
                Serviços a bordo
              </Typography>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                {embarcacao.servicos.map((s) => (
                  <Chip key={s} size="small" label={s} sx={{ bgcolor: "rgba(15,59,95,0.08)", fontWeight: 600 }} />
                ))}
              </Stack>
            </Box>
          )}

          <Box>
            <Typography variant="overline" color="text.secondary" sx={{ display: "block", mb: 0.5 }}>
              Rota completa
            </Typography>
            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap alignItems="center">
              {viagem.escalas.map((c, i) => (
                <Fragment key={c + i}>
                  <Chip
                    size="small"
                    icon={<PlaceIcon fontSize="small" />}
                    label={c}
                    color={i === 0 || i === viagem.escalas.length - 1 ? "primary" : "default"}
                    variant={i === 0 || i === viagem.escalas.length - 1 ? "filled" : "outlined"}
                    sx={{ fontWeight: 600 }}
                  />
                  {i < viagem.escalas.length - 1 && (
                    <Typography variant="caption" color="text.disabled">→</Typography>
                  )}
                </Fragment>
              ))}
            </Stack>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Box sx={{ color: "text.secondary" }}>{icon}</Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1 }}>
          {label}
        </Typography>
        <Typography sx={{ fontWeight: 700, fontSize: 14 }} noWrap>
          {value}
        </Typography>
      </Box>
    </Stack>
  );
}
