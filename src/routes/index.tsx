import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Container,
  Typography,
  Button,
  TextField,
  MenuItem,
  Paper,
  Chip,
  Card,
  CardContent,
  Divider,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { Box, Stack, Grid } from "@/lib/mui";
import DirectionsBoatFilledIcon from "@mui/icons-material/DirectionsBoatFilled";
import InventoryIcon from "@mui/icons-material/Inventory2";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import SearchIcon from "@mui/icons-material/Search";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import EventSeatIcon from "@mui/icons-material/EventSeat";
import RestaurantIcon from "@mui/icons-material/Restaurant";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ShieldIcon from "@mui/icons-material/Shield";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { BrandMark } from "@/components/BrandMark";
import {
  cidades,
  buscarViagens,
  precoTrecho,
  type Viagem,
} from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/painel/login" });
  },
  component: PortalHome,
});

function PortalHome() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [embarque, setEmbarque] = useState("Manaus");
  const [desembarque, setDesembarque] = useState("Coari");
  const [data, setData] = useState("");
  const [resultado, setResultado] = useState<Viagem[] | null>(null);

  const buscar = () => {
    if (!embarque || !desembarque || embarque === desembarque) {
      setResultado([]);
      return;
    }
    setResultado(buscarViagens(embarque, desembarque, data || undefined));
  };

  const swap = () => {
    setEmbarque(desembarque);
    setDesembarque(embarque);
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      {/* Header */}
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{
          bgcolor: "rgba(242, 233, 228, 0.82)",
          backdropFilter: "saturate(140%) blur(14px)",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar
            disableGutters
            sx={{
              justifyContent: "space-between",
              minHeight: { xs: 68, md: 76 },
            }}
          >
            <BrandMark />
            <Stack
              direction="row"
              spacing={{ xs: 0.5, md: 1.5 }}
              alignItems="center"
            >
              <Button
                color="inherit"
                sx={{
                  display: { xs: "none", md: "inline-flex" },
                  color: "text.primary",
                }}
              >
                Minhas passagens
              </Button>
              <Button
                color="inherit"
                sx={{
                  display: { xs: "none", md: "inline-flex" },
                  color: "text.primary",
                }}
              >
                Ajuda
              </Button>
              <Button
                component={Link}
                to="/painel/login"
                variant="outlined"
                color="primary"
                size="small"
                sx={{ borderRadius: 999, px: 2.2 }}
              >
                Painel
              </Button>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Hero */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          background:
            "linear-gradient(140deg, #0B2A47 0%, #0F3B5F 45%, #143656 80%, #0A1D33 100%)",
          color: "#fff",
          pt: { xs: 7, md: 12 },
          pb: { xs: 20, md: 26 },
        }}
      >
        {/* Ambient orbs */}
        <Box
          sx={{
            position: "absolute",
            top: -160,
            right: -120,
            width: 460,
            height: 460,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(178,47,38,0.42) 0%, transparent 65%)",
            filter: "blur(30px)",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: -260,
            left: -140,
            width: 560,
            height: 560,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(44,106,150,0.45) 0%, transparent 60%)",
            filter: "blur(40px)",
          }}
        />
        {/* Fine grid overlay */}
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            opacity: 0.08,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          }}
        />

        <Container maxWidth="lg" sx={{ position: "relative" }}>
          <Chip
            label="A7 Navegação · Rotas da Amazônia"
            sx={{
              bgcolor: "rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.9)",
              border: "1px solid rgba(255,255,255,0.18)",
              fontWeight: 500,
              backdropFilter: "blur(8px)",
              mb: { xs: 3, md: 4 },
              px: 0.5,
            }}
          />
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: 40, sm: 52, md: 72 },
              fontWeight: 600,
              maxWidth: 900,
              lineHeight: 1.02,
              fontVariationSettings: '"opsz" 144',
            }}
          >
            Do coração do rio
            <Box
              component="span"
              sx={{ fontStyle: "italic", fontWeight: 400, color: "#F2E9E4" }}
            >
              {" "}
              ao seu destino.
            </Box>
          </Typography>
          <Typography
            sx={{
              mt: { xs: 2.5, md: 3.5 },
              fontSize: { xs: 16, md: 19 },
              color: "rgba(255,255,255,0.75)",
              maxWidth: 620,
              lineHeight: 1.55,
            }}
          >
            Passagens, encomendas e cargas nas principais rotas fluviais da
            Amazônia. Compra em minutos, embarque no horário.
          </Typography>
        </Container>

        {/* Wave divider */}
        <Box
          sx={{
            position: "absolute",
            bottom: -1,
            left: 0,
            width: "100%",
            height: { xs: 50, md: 80 },
            color: "#F2E9E4",
            lineHeight: 0,
          }}
        >
          <svg
            aria-hidden
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            style={{ display: "block", width: "100%", height: "100%" }}
          >
            <path
              fill="currentColor"
              d="M0,40 C240,80 480,0 720,32 C960,64 1200,16 1440,48 L1440,80 L0,80 Z"
            />
          </svg>
        </Box>
      </Box>

      {/* Search card (overlaps hero) */}
      <Container
        maxWidth="lg"
        sx={{ mt: { xs: -14, md: -18 }, position: "relative", zIndex: 2 }}
      >
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3.5 },
            borderRadius: 4,
            border: "1px solid",
            borderColor: "divider",
            boxShadow: "0 30px 80px -40px rgba(15,23,42,0.45)",
            bgcolor: "background.paper",
          }}
        >
          <Stack
            direction="row"
            spacing={1.25}
            alignItems="center"
            sx={{ mb: 2.5 }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                bgcolor: "rgba(178,47,38,0.10)",
                color: "primary.main",
              }}
            >
              <DirectionsBoatFilledIcon fontSize="small" />
            </Box>
            <Box>
              <Typography
                variant="overline"
                color="text.secondary"
                sx={{ display: "block", lineHeight: 1 }}
              >
                Compre sua passagem
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, mt: 0.25 }}>
                Encontre sua viagem
              </Typography>
            </Box>
          </Stack>
          <Grid container spacing={2} alignItems="stretch">
            <Grid size={{ xs: 12, md: 3.5 }}>
              <TextField
                select
                fullWidth
                label="Embarque em"
                value={embarque}
                onChange={(e) => setEmbarque(e.target.value)}
              >
                {cidades.map((c) => (
                  <MenuItem key={c.id} value={c.nome}>
                    {c.nome} — {c.uf}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid
              size={{ xs: 12, md: 0.5 }}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Button
                onClick={swap}
                size="small"
                sx={{
                  minWidth: 40,
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  p: 0,
                  color: "text.secondary",
                  bgcolor: "background.default",
                  "&:hover": { bgcolor: "rgba(34,34,59,0.06)" },
                }}
                aria-label="Inverter origem e destino"
              >
                <SwapHorizIcon fontSize="small" />
              </Button>
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField
                select
                fullWidth
                label="Desembarque em"
                value={desembarque}
                onChange={(e) => setDesembarque(e.target.value)}
              >
                {cidades.map((c) => (
                  <MenuItem key={c.id} value={c.nome}>
                    {c.nome} — {c.uf}
                  </MenuItem>
                ))}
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
              <Button
                fullWidth
                size="large"
                variant="contained"
                startIcon={<SearchIcon />}
                onClick={buscar}
                sx={{ height: "100%", minHeight: 56 }}
              >
                Buscar
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Container>

      {/* Results */}
      <Container maxWidth="lg" sx={{ mt: 6, mb: 10 }}>
        {resultado !== null && (
          <Stack spacing={2}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              {resultado.length > 0
                ? `${resultado.length} viagem${resultado.length > 1 ? "s" : ""} de ${embarque} para ${desembarque}`
                : `Nenhuma viagem encontrada de ${embarque} para ${desembarque}`}
            </Typography>
            {resultado.map((v) => {
              const preco = precoTrecho(v, embarque, desembarque);
              const vagasLivres = v.vagas - v.vagasOcupadas;
              return (
                <ViagemCard
                  key={v.id}
                  v={v}
                  embarque={embarque}
                  desembarque={desembarque}
                  preco={preco}
                  vagasLivres={vagasLivres}
                  isMobile={isMobile}
                />
              );
            })}
          </Stack>
        )}

        {/* Value pillars (only shown before search) */}
        {resultado === null && (
          <Box sx={{ mt: 6 }}>
            <Stack spacing={0.5} sx={{ mb: 4, maxWidth: 640 }}>
              <Typography variant="overline" color="primary.main">
                O que oferecemos
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 600 }}>
                Três serviços, uma só empresa de confiança.
              </Typography>
            </Stack>
            <Grid container spacing={3}>
              {[
                {
                  icon: <DirectionsBoatFilledIcon />,
                  title: "Passagens fluviais",
                  body: "Rotas do Solimões, Amazonas e Baixo Amazonas, com embarque em qualquer parada da linha.",
                },
                {
                  icon: <InventoryIcon />,
                  title: "Encomendas porta a porta",
                  body: "Envie pequenos volumes com rastreio e confirmação de entrega assinada digitalmente.",
                },
                {
                  icon: <LocalShippingIcon />,
                  title: "Cargas com nota fiscal",
                  body: "Transporte de cargas com controle de peso, volumes e integração fiscal via NF-e.",
                },
              ].map((p) => (
                <Grid key={p.title} size={{ xs: 12, md: 4 }}>
                  <Card
                    sx={{
                      height: "100%",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 3,
                        background: "linear-gradient(90deg, #B22F26, #0F3B5F)",
                      }}
                    />
                    <CardContent sx={{ p: 3.5 }}>
                      <Box
                        sx={{
                          width: 52,
                          height: 52,
                          borderRadius: "50%",
                          bgcolor: "rgba(178,47,38,0.08)",
                          color: "primary.main",
                          display: "grid",
                          placeItems: "center",
                          mb: 2.5,
                        }}
                      >
                        {p.icon}
                      </Box>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {p.title}
                      </Typography>
                      <Typography
                        color="text.secondary"
                        sx={{ mt: 1, lineHeight: 1.6 }}
                      >
                        {p.body}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Container>

      {/* Footer */}
      <Box
        sx={{
          borderTop: "1px solid",
          borderColor: "divider",
          py: 4,
          bgcolor: "background.paper",
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
          >
            <BrandMark dense />
            <Stack
              direction="row"
              spacing={1.25}
              alignItems="center"
              sx={{ color: "text.secondary" }}
            >
              <ShieldIcon fontSize="small" />
              <Typography variant="body2" color="text.secondary">
                Pagamentos processados com criptografia de ponta.
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary">
              © {new Date().getFullYear()} A7 Navegação · SIAH
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}

function ViagemCard({
  v,
  embarque,
  desembarque,
  preco,
  vagasLivres,
  isMobile,
}: {
  v: Viagem;
  embarque: string;
  desembarque: string;
  preco: number;
  vagasLivres: number;
  isMobile: boolean;
}) {
  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 7 }}>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 1.5 }}
            >
              <DirectionsBoatFilledIcon fontSize="small" color="primary" />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                {v.embarcacao}
              </Typography>
              <Chip
                size="small"
                label={v.status}
                sx={{ textTransform: "capitalize" }}
              />
            </Stack>
            <Stack
              direction="row"
              spacing={{ xs: 2, md: 4 }}
              alignItems="center"
              flexWrap="wrap"
            >
              <Box>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 700, fontFamily: "inherit" }}
                >
                  {v.horaSaida}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {embarque}
                </Typography>
              </Box>
              <Box sx={{ flex: 1, minWidth: 100 }}>
                <Stack
                  direction="row"
                  spacing={0.75}
                  alignItems="center"
                  sx={{ color: "text.secondary" }}
                >
                  <AccessTimeIcon fontSize="small" />
                  <Typography variant="caption">
                    {v.duracaoHoras}h · {v.escalas.length - 1} paradas
                  </Typography>
                </Stack>
                <Box
                  sx={{
                    mt: 0.5,
                    height: 2,
                    background: "linear-gradient(90deg, #B22F26, #0F3B5F)",
                    borderRadius: 999,
                  }}
                />
              </Box>
              <Box>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 700, fontFamily: "inherit" }}
                >
                  {v.horaChegada}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {desembarque}
                </Typography>
              </Box>
            </Stack>
            <Stack
              direction="row"
              spacing={1}
              sx={{ mt: 2 }}
              flexWrap="wrap"
              useFlexGap
            >
              <Chip
                size="small"
                icon={<EventSeatIcon />}
                label={`${vagasLivres} vagas`}
                color={vagasLivres < 20 ? "warning" : "default"}
                variant="outlined"
              />
              {v.alimentacao && (
                <Chip
                  size="small"
                  icon={<RestaurantIcon />}
                  label="Alimentação a bordo"
                  variant="outlined"
                />
              )}
              <Chip
                size="small"
                label={new Date(v.dataSaida).toLocaleDateString("pt-BR")}
                variant="outlined"
              />
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Divider
              sx={{ display: { xs: "block", md: "none" }, my: 1 }}
              orientation="horizontal"
            />
            <Stack
              direction={{ xs: "row", md: "column" }}
              alignItems={{ xs: "center", md: "flex-end" }}
              justifyContent="space-between"
              spacing={1.5}
            >
              <Box textAlign={isMobile ? "left" : "right"}>
                <Typography variant="caption" color="text.secondary">
                  a partir de
                </Typography>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 700, color: "primary.main", lineHeight: 1 }}
                >
                  R$ {preco.toFixed(2).replace(".", ",")}
                </Typography>
              </Box>
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
              >
                Selecionar
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}
