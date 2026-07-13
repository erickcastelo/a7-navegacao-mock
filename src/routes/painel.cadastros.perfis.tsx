import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Drawer,
  IconButton,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  InputAdornment,
} from "@mui/material";
import { Box, Stack } from "@/lib/mui";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import { perfis as perfisSeed, usuarios as usuariosSeed, type Perfil } from "@/lib/mock-data";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { TableRowsSkeleton } from "@/components/ListSkeleton";

export const Route = createFileRoute("/painel/cadastros/perfis")({
  component: PerfisCadastro,
});

function PerfisCadastro() {
  const [lista, setLista] = useState<Perfil[]>(perfisSeed);
  const [busca, setBusca] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; editing?: Perfil }>({ open: false });
  const [loading] = useState(false);

  const filtrada = useMemo(
    () => lista.filter((p) => p.nome.toLowerCase().includes(busca.toLowerCase())),
    [lista, busca],
  );

  const contagemUsuarios = (perfilId: string) =>
    usuariosSeed.filter((u) => u.perfilId === perfilId).length;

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
            Perfis de acesso
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Cargos configuráveis (Gerente, Operador de Caixa, etc.). As permissões de cada perfil
            serão definidas em breve.
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<AddIcon />}
          onClick={() => setDrawer({ open: true })}
        >
          Novo perfil
        </Button>
      </Stack>

      <Card>
        <CardContent>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 2 }}>
            <TextField
              size="small"
              placeholder="Buscar por nome"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ maxWidth: { sm: 320 }, width: "100%" }}
            />
          </Stack>

          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Perfil</TableCell>
                  <TableCell>Usuários vinculados</TableCell>
                  <TableCell>Criado em</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRowsSkeleton rows={4} cols={4} />
                ) : filtrada.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <Box sx={{ textAlign: "center", py: 4 }}>
                        <BadgeOutlinedIcon sx={{ fontSize: 32, color: "text.disabled" }} />
                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                          Nenhum perfil encontrado.
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtrada.map((p) => {
                    const qtd = contagemUsuarios(p.id);
                    return (
                      <TableRow key={p.id} hover>
                        <TableCell>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            <Box
                              sx={{
                                width: 32,
                                height: 32,
                                borderRadius: 1.5,
                                bgcolor: "rgba(178,47,38,0.1)",
                                color: "primary.main",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <BadgeOutlinedIcon fontSize="small" />
                            </Box>
                            <Typography sx={{ fontWeight: 600 }}>{p.nome}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            icon={<PeopleAltOutlinedIcon fontSize="small" />}
                            label={qtd === 1 ? "1 usuário" : `${qtd} usuários`}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {new Date(p.criadoEm).toLocaleDateString("pt-BR")}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            size="small"
                            onClick={() => setDrawer({ open: true, editing: p })}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <PerfilDrawer
        open={drawer.open}
        editing={drawer.editing}
        onClose={() => setDrawer({ open: false })}
        onSave={(p) => {
          setLista((prev) => {
            const idx = prev.findIndex((x) => x.id === p.id);
            if (idx === -1) return [...prev, p];
            const clone = [...prev];
            clone[idx] = p;
            return clone;
          });
          setDrawer({ open: false });
        }}
      />
    </Box>
  );
}

function PerfilDrawer({
  open,
  editing,
  onClose,
  onSave,
}: {
  open: boolean;
  editing?: Perfil;
  onClose: () => void;
  onSave: (p: Perfil) => void;
}) {
  const [nome, setNome] = useState(editing?.nome ?? "");

  const invalido = !nome.trim();

  const salvar = async () => {
    if (invalido) return;
    await new Promise((r) => setTimeout(r, 500));
    onSave({
      id: editing?.id ?? `pf-${Date.now()}`,
      nome: nome.trim(),
      criadoEm: editing?.criadoEm ?? new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: "100%", md: 480 } } } }}
    >
      <Box
        sx={{
          p: 3,
          borderBottom: "1px solid",
          borderColor: "divider",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          {editing ? "Editar perfil" : "Novo perfil"}
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ p: 3, overflowY: "auto", flex: 1 }}>
        <Stack spacing={2}>
          <TextField
            autoFocus
            fullWidth
            label="Nome do perfil"
            placeholder="Ex.: Gerente, Operador de Caixa"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            helperText="As permissões deste perfil serão configuradas em outra tela."
          />
        </Stack>
      </Box>

      <Box sx={{ p: 3, borderTop: "1px solid", borderColor: "divider", bgcolor: "background.default" }}>
        <Stack direction="row" spacing={1.5}>
          <Button fullWidth onClick={onClose}>
            Cancelar
          </Button>
          <ConfirmSubmitButton
            fullWidth
            disabled={invalido}
            confirmTitle={editing ? "Salvar alterações?" : "Cadastrar perfil?"}
            confirmMessage={
              editing
                ? `O perfil "${nome}" será atualizado.`
                : `Um novo perfil "${nome}" será criado.`
            }
            confirmLabel={editing ? "Salvar" : "Cadastrar"}
            onConfirm={salvar}
          >
            {editing ? "Salvar" : "Cadastrar"}
          </ConfirmSubmitButton>
        </Stack>
      </Box>
    </Drawer>
  );
}
