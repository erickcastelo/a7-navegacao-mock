import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  LinearProgress,
  Avatar,
  Divider,
} from "@mui/material";
import { Box, Grid, Stack } from "@/lib/mui";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import InventoryIcon from "@mui/icons-material/Inventory2";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { viagens } from "@/lib/mock-data";

export const Route = createFileRoute("/painel/")({
  component: PainelHome,
});

const KPIS = [
  { label: "Passagens hoje", value: "48", delta: "+12%", icon: <ConfirmationNumberIcon />, tint: "rgba(178,47,38,0.10)", color: "#B22F26" },
  { label: "Encomendas ativas", value: "27", delta: "+5%", icon: <InventoryIcon />, tint: "rgba(15,59,95,0.10)", color: "#0F3B5F" },
  { label: "Cargas em trânsito", value: "9", delta: "+2", icon: <LocalShippingIcon />, tint: "rgba(180,83,9,0.12)", color: "#B45309" },
  { label: "Faturamento do dia", value: "R$ 14.820", delta: "+18%", icon: <TrendingUpIcon />, tint: "rgba(18,135,74,0.12)", color: "#12874A" },
];

function PainelHome() {
  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography variant="overline" color="primary.main" sx={{ display: "block", mb: 0.5 }}>
            Painel operacional
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            Bom dia, atendimento.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>
            Resumo operacional da empresa em tempo real.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5} sx={{ flexWrap: "wrap", gap: 1.5, width: { xs: "100%", md: "auto" } }}>
          <Button component={Link} to="/painel/passagens" variant="contained" startIcon={<ConfirmationNumberIcon />} sx={{ flex: { xs: 1, md: "unset" } }}>
            Vender passagem
          </Button>
          <Button component={Link} to="/painel/encomendas" variant="outlined" startIcon={<InventoryIcon />} sx={{ flex: { xs: 1, md: "unset" } }}>
            Nova encomenda
          </Button>
        </Stack>
      </Stack>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {KPIS.map((k) => (
          <Grid key={k.label} size={{ xs: 12, sm: 6, md: 3 }}>
            <Card sx={{ position: "relative", overflow: "hidden" }}>
              <Box
                sx={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  bgcolor: k.color,
                  opacity: 0.85,
                }}
              />
              <CardContent sx={{ pt: 3 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                      {k.label}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.75, fontFamily: "inherit" }}>
                      {k.value}
                    </Typography>
                    <Chip
                      size="small"
                      label={k.delta}
                      color="success"
                      variant="outlined"
                      sx={{ mt: 1.25, fontWeight: 500 }}
                    />
                  </Box>
                  <Avatar sx={{ bgcolor: k.tint, color: k.color, width: 44, height: 44 }}>
                    {k.icon}
                  </Avatar>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>


      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Viagens programadas
                </Typography>
                <Button size="small" endIcon={<ArrowForwardIcon />} component={Link} to="/painel/passagens">
                  Ver todas
                </Button>
              </Stack>
              <Stack spacing={2}>
                {viagens.slice(0, 4).map((v) => {
                  const pct = (v.vagasOcupadas / v.vagas) * 100;
                  return (
                    <Box key={v.id} sx={{ p: 2, borderRadius: 2, bgcolor: "background.default" }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                        <Box>
                          <Typography sx={{ fontWeight: 700 }}>
                            {v.origem} → {v.destino}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {v.embarcacao} · {new Date(v.dataSaida).toLocaleDateString("pt-BR")} · {v.horaSaida}
                          </Typography>
                        </Box>
                        <Chip size="small" label={`${v.vagasOcupadas}/${v.vagas} vagas`} />
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={pct}
                        sx={{
                          height: 6,
                          borderRadius: 999,
                          bgcolor: "divider",
                          "& .MuiLinearProgress-bar": {
                            borderRadius: 999,
                            background: pct > 85
                              ? "linear-gradient(90deg,#B45309,#B42318)"
                              : "linear-gradient(90deg,#0F3B5F,#C0362C)",
                          },
                        }}
                      />
                    </Box>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                Atividade recente
              </Typography>
              <Stack spacing={2} divider={<Divider />}>
                {[
                  { t: "Passagem vendida", d: "Iranduba → Anamã · R$ 45,00", h: "há 3 min", color: "primary.main" },
                  { t: "Encomenda coletada", d: "ENC-000823 · Manaus → Tefé", h: "há 12 min", color: "secondary.main" },
                  { t: "Carga registrada", d: "CG-004502 · 850 kg", h: "há 34 min", color: "#B45309" },
                  { t: "Sangria no caixa", d: "R$ 500,00 · troco", h: "há 1h", color: "text.secondary" },
                ].map((it, i) => (
                  <Stack key={i} direction="row" spacing={1.5} alignItems="flex-start">
                    <Box sx={{ mt: 0.5, width: 8, height: 8, borderRadius: "50%", bgcolor: it.color, flexShrink: 0 }} />
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 600, fontSize: 14 }}>{it.t}</Typography>
                      <Typography variant="caption" color="text.secondary">{it.d}</Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
                      {it.h}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
