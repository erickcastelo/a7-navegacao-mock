import { createFileRoute, Link } from "@tanstack/react-router";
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
  Avatar,
  Switch,
  FormControlLabel,
  Alert,
  Divider,
} from "@mui/material";
import { Box, Stack } from "@/lib/mui";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import CheckIcon from "@mui/icons-material/Check";
import {
  usuarios as usuariosSeed,
  perfis as perfisSeed,
  nomePerfil,
  type Usuario,
} from "@/lib/mock-data";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";
import { TableRowsSkeleton } from "@/components/ListSkeleton";

export const Route = createFileRoute("/painel/cadastros/usuarios")({
  component: UsuariosCadastro,
});

function iniciais(nome: string) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function UsuariosCadastro() {
  const [lista, setLista] = useState<Usuario[]>(usuariosSeed);
  const [busca, setBusca] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; editing?: Usuario }>({ open: false });
  const [loading] = useState(false);

  const filtrada = useMemo(
    () =>
      lista.filter(
        (u) =>
          u.nome.toLowerCase().includes(busca.toLowerCase()) ||
          u.login.toLowerCase().includes(busca.toLowerCase()),
      ),
    [lista, busca],
  );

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
            Usuários do sistema
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Funcionários que operam o painel (atendentes, gerentes). Somente admin e gerente podem
            cadastrar novos usuários.
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<AddIcon />}
          onClick={() => setDrawer({ open: true })}
        >
          Novo usuário
        </Button>
      </Stack>

      <Card>
        <CardContent>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 2 }}>
            <TextField
              size="small"
              placeholder="Buscar por nome ou login"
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
              sx={{ maxWidth: { sm: 360 }, width: "100%" }}
            />
          </Stack>

          <TableContainer sx={{ overflowX: "auto" }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Usuário</TableCell>
                  <TableCell>Login</TableCell>
                  <TableCell>Perfil</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRowsSkeleton rows={4} cols={5} />
                ) : filtrada.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <Box sx={{ textAlign: "center", py: 4 }}>
                        <PeopleAltOutlinedIcon sx={{ fontSize: 32, color: "text.disabled" }} />
                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                          Nenhum usuário encontrado.
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  filtrada.map((u) => (
                    <TableRow key={u.id} hover>
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar
                            sx={{
                              bgcolor: "rgba(178,47,38,0.1)",
                              color: "primary.main",
                              width: 36,
                              height: 36,
                              fontSize: 14,
                              fontWeight: 700,
                            }}
                          >
                            {iniciais(u.nome)}
                          </Avatar>
                          <Typography sx={{ fontWeight: 600 }}>{u.nome}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontFamily: "monospace", color: "text.secondary" }}
                        >
                          {u.login}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {u.perfilId ? (
                          <Chip
                            size="small"
                            icon={<BadgeOutlinedIcon fontSize="small" />}
                            label={nomePerfil(u.perfilId)}
                            variant="outlined"
                          />
                        ) : (
                          <Chip size="small" label="Sem perfil" color="warning" variant="outlined" />
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={u.ativo ? "Ativo" : "Inativo"}
                          color={u.ativo ? "success" : "default"}
                          variant={u.ativo ? "filled" : "outlined"}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={() => setDrawer({ open: true, editing: u })}
                        >
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <UsuarioDrawer
        open={drawer.open}
        editing={drawer.editing}
        onClose={() => setDrawer({ open: false })}
        onSave={(u) => {
          setLista((prev) => {
            const idx = prev.findIndex((x) => x.id === u.id);
            if (idx === -1) return [...prev, u];
            const clone = [...prev];
            clone[idx] = u;
            return clone;
          });
          setDrawer({ open: false });
        }}
      />
    </Box>
  );
}

function UsuarioDrawer({
  open,
  editing,
  onClose,
  onSave,
}: {
  open: boolean;
  editing?: Usuario;
  onClose: () => void;
  onSave: (u: Usuario) => void;
}) {
  const [nome, setNome] = useState(editing?.nome ?? "");
  const [login, setLogin] = useState(editing?.login ?? "");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [perfilId, setPerfilId] = useState<string | null>(editing?.perfilId ?? null);
  const [ativo, setAtivo] = useState(editing?.ativo ?? true);

  const senhaOk = editing ? true : senha.length >= 4;
  const invalido = !nome.trim() || !login.trim() || !senhaOk || !perfilId;

  const salvar = async () => {
    if (invalido) return;
    await new Promise((r) => setTimeout(r, 600));
    onSave({
      id: editing?.id ?? `u-${Date.now()}`,
      nome: nome.trim(),
      login: login.trim(),
      senha: senha || editing?.senha || "••••••",
      perfilId,
      ativo,
      criadoEm: editing?.criadoEm ?? new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: "100%", md: 540 } } } }}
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
          {editing ? "Editar usuário" : "Novo usuário"}
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ p: 3, overflowY: "auto", flex: 1 }}>
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="overline" color="text.secondary">
              Dados de acesso
            </Typography>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Nome completo"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
              <TextField
                fullWidth
                label="Login"
                placeholder="ex.: j.carvalho"
                value={login}
                onChange={(e) => setLogin(e.target.value.toLowerCase().replace(/\s+/g, ""))}
                helperText="Usado para entrar no sistema. Sem espaços."
              />
              <TextField
                fullWidth
                type={mostrarSenha ? "text" : "password"}
                label={editing ? "Nova senha (deixe em branco para manter)" : "Senha"}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                error={!!senha && senha.length < 4}
                helperText={
                  editing
                    ? "Só preencha se quiser trocar a senha atual."
                    : "Mínimo 4 caracteres."
                }
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setMostrarSenha((v) => !v)}
                          edge="end"
                        >
                          {mostrarSenha ? (
                            <VisibilityOffIcon fontSize="small" />
                          ) : (
                            <VisibilityIcon fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Stack>
          </Box>

          <Divider />

          <Box>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ mb: 1 }}
            >
              <Box>
                <Typography variant="overline" color="text.secondary">
                  Perfil de acesso
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Selecione um perfil para definir o cargo deste usuário.
                </Typography>
              </Box>
              <Button
                component={Link}
                to="/painel/cadastros/perfis"
                size="small"
                startIcon={<AddIcon />}
              >
                Gerenciar
              </Button>
            </Stack>

            {perfisSeed.length === 0 ? (
              <Alert severity="warning">
                Nenhum perfil cadastrado. Crie um perfil antes de continuar.
              </Alert>
            ) : (
              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                {perfisSeed.map((p) => {
                  const selecionado = perfilId === p.id;
                  return (
                    <Chip
                      key={p.id}
                      label={p.nome}
                      icon={
                        selecionado ? (
                          <CheckIcon fontSize="small" />
                        ) : (
                          <BadgeOutlinedIcon fontSize="small" />
                        )
                      }
                      onClick={() => setPerfilId(p.id)}
                      color={selecionado ? "primary" : "default"}
                      variant={selecionado ? "filled" : "outlined"}
                      sx={{
                        fontWeight: 600,
                        cursor: "pointer",
                        px: 0.5,
                        height: 36,
                      }}
                    />
                  );
                })}
              </Stack>
            )}
            {!perfilId && perfisSeed.length > 0 && (
              <Typography variant="caption" color="error" sx={{ mt: 1, display: "block" }}>
                Selecione um perfil para o usuário.
              </Typography>
            )}
          </Box>

          <Divider />

          <FormControlLabel
            control={<Switch checked={ativo} onChange={(e) => setAtiva(e.target.checked)} />}
            label={ativo ? "Usuário ativo" : "Usuário inativo (não poderá fazer login)"}
          />
        </Stack>
      </Box>

      <Box
        sx={{
          p: 3,
          borderTop: "1px solid",
          borderColor: "divider",
          bgcolor: "background.default",
        }}
      >
        <Stack direction="row" spacing={1.5}>
          <Button fullWidth onClick={onClose}>
            Cancelar
          </Button>
          <ConfirmSubmitButton
            fullWidth
            disabled={invalido}
            confirmTitle={editing ? "Salvar alterações?" : "Cadastrar usuário?"}
            confirmMessage={
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                  Confira os dados antes de {editing ? "salvar" : "cadastrar"}:
                </Typography>
                <Stack spacing={0.75}>
                  <Row label="Nome" value={nome} />
                  <Row label="Login" value={login} />
                  <Row label="Perfil" value={nomePerfil(perfilId)} />
                  <Row label="Status" value={ativo ? "Ativo" : "Inativo"} />
                </Stack>
              </Box>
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

  function setAtiva(v: boolean) {
    setAtivo(v);
  }
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={2}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {value}
      </Typography>
    </Stack>
  );
}
