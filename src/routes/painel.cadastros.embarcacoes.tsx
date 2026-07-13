import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  MenuItem,
  Chip,
  Drawer,
  IconButton,
  Divider,
  Stack as MuiStack,
  Switch,
  FormControlLabel,
  Avatar,
} from "@mui/material";
import { Box, Grid, Stack } from "@/lib/mui";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import DirectionsBoatFilledIcon from "@mui/icons-material/DirectionsBoatFilled";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ScaleIcon from "@mui/icons-material/Scale";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import { embarcacoes as embarcacoesSeed, type Embarcacao } from "@/lib/mock-data";

export const Route = createFileRoute("/painel/cadastros/embarcacoes")({
  component: EmbarcacoesCadastro,
});

function EmbarcacoesCadastro() {
  const [lista, setLista] = useState<Embarcacao[]>(embarcacoesSeed);
  const [drawer, setDrawer] = useState<{ open: boolean; editing?: Embarcacao }>({ open: false });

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
            Embarcações da frota
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Cadastro físico e de capacidade. Cada viagem precisa de uma embarcação designada.
          </Typography>
        </Box>
        <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={() => setDrawer({ open: true })}>
          Nova embarcação
        </Button>
      </Stack>

      <Grid container spacing={2.5}>
        {lista.map((e) => (
          <Grid key={e.id} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Card sx={{ height: "100%", position: "relative" }}>
              <Box
                sx={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  bgcolor: e.ativa ? "primary.main" : "text.disabled",
                }}
              />
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="flex-start">
                  <Avatar
                    sx={{
                      bgcolor: "rgba(178,47,38,0.1)",
                      color: "primary.main",
                      width: 48,
                      height: 48,
                    }}
                  >
                    <DirectionsBoatFilledIcon />
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }} noWrap>
                      {e.nome}
                    </Typography>
                    <MuiStack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                      <Chip size="small" label={e.tipo} variant="outlined" />
                      {!e.ativa && <Chip size="small" label="Inativa" color="default" />}
                    </MuiStack>
                    {e.registro && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                        Registro: {e.registro}
                      </Typography>
                    )}
                  </Box>
                  <IconButton size="small" onClick={() => setDrawer({ open: true, editing: e })}>
                    <EditOutlinedIcon fontSize="small" />
                  </IconButton>
                </Stack>

                <Divider sx={{ my: 2 }} />

                <Grid container spacing={1.5}>
                  <Grid size={6}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <PeopleAltIcon fontSize="small" color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                          Passageiros
                        </Typography>
                        <Typography sx={{ fontWeight: 700 }}>{e.capacidadePax}</Typography>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid size={6}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <ScaleIcon fontSize="small" color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                          Carga
                        </Typography>
                        <Typography sx={{ fontWeight: 700 }}>
                          {(e.capacidadeCargaKg / 1000).toFixed(1)} t
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <EmbarcacaoDrawer
        open={drawer.open}
        editing={drawer.editing}
        onClose={() => setDrawer({ open: false })}
        onSave={(e) => {
          setLista((prev) => {
            const idx = prev.findIndex((x) => x.id === e.id);
            if (idx === -1) return [...prev, e];
            const clone = [...prev];
            clone[idx] = e;
            return clone;
          });
          setDrawer({ open: false });
        }}
      />
    </Box>
  );
}

function EmbarcacaoDrawer({
  open,
  editing,
  onClose,
  onSave,
}: {
  open: boolean;
  editing?: Embarcacao;
  onClose: () => void;
  onSave: (e: Embarcacao) => void;
}) {
  const [nome, setNome] = useState(editing?.nome ?? "");
  const [tipo, setTipo] = useState<Embarcacao["tipo"]>(editing?.tipo ?? "Rede e Quarto");
  const [pax, setPax] = useState(String(editing?.capacidadePax ?? ""));
  const [carga, setCarga] = useState(String(editing?.capacidadeCargaKg ?? ""));
  const [registro, setRegistro] = useState(editing?.registro ?? "");
  const [ativa, setAtiva] = useState(editing?.ativa ?? true);

  const invalido = !nome || !pax || !carga;

  const salvar = () => {
    if (invalido) return;
    onSave({
      id: editing?.id ?? `e${Date.now()}`,
      nome,
      tipo,
      capacidadePax: parseInt(pax) || 0,
      capacidadeCargaKg: parseInt(carga) || 0,
      registro: registro || undefined,
      ativa,
    });
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: "100%", md: 520 } } } }}
    >
      <Box sx={{ p: 3, borderBottom: "1px solid", borderColor: "divider", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {editing ? "Editar embarcação" : "Nova embarcação"}
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ p: 3, overflowY: "auto", flex: 1 }}>
        <Stack spacing={2}>
          <TextField fullWidth label="Nome da embarcação" value={nome} onChange={(e) => setNome(e.target.value)} />
          <TextField select fullWidth label="Tipo de acomodação" value={tipo} onChange={(e) => setTipo(e.target.value as Embarcacao["tipo"])}>
            <MenuItem value="Rede e Quarto">Rede e Quarto</MenuItem>
            <MenuItem value="Cadeiras">Cadeiras</MenuItem>
          </TextField>
          <Grid container spacing={2}>
            <Grid size={6}>
              <TextField fullWidth type="number" label="Capacidade passageiros" value={pax} onChange={(e) => setPax(e.target.value)} />
            </Grid>
            <Grid size={6}>
              <TextField fullWidth type="number" label="Capacidade carga (kg)" value={carga} onChange={(e) => setCarga(e.target.value)} />
            </Grid>
          </Grid>
          <TextField fullWidth label="Registro / matrícula" value={registro} onChange={(e) => setRegistro(e.target.value)} />
          <FormControlLabel control={<Switch checked={ativa} onChange={(e) => setAtiva(e.target.checked)} />} label="Embarcação ativa" />
        </Stack>
      </Box>

      <Box sx={{ p: 3, borderTop: "1px solid", borderColor: "divider", bgcolor: "background.default" }}>
        <Stack direction="row" spacing={1.5}>
          <Button fullWidth onClick={onClose}>Cancelar</Button>
          <Button fullWidth variant="contained" onClick={salvar} disabled={invalido}>
            {editing ? "Salvar" : "Cadastrar"}
          </Button>
        </Stack>
      </Box>
    </Drawer>
  );
}
