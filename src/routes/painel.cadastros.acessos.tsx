import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Checkbox,
  Chip,
  InputAdornment,
  Alert,
  Snackbar,
  MenuItem,
  IconButton,
  useMediaQuery,
  useTheme,
  Tooltip,
} from "@mui/material";
import { Box, Stack } from "@/lib/mui";
import SearchIcon from "@mui/icons-material/Search";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";
import {
  perfis as perfisSeed,
  permissoes as permissoesSeed,
  perfilPermissoesSeed,
  type Perfil,
  type Permissao,
  type ModuloPermissao,
} from "@/lib/mock-data";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";

export const Route = createFileRoute("/painel/cadastros/acessos")({
  component: PerfisPermissoesTela,
});

const MODULO_COR: Record<ModuloPermissao, string> = {
  Passagens: "#0F3B5F",
  Encomendas: "#7A4E2D",
  Cargas: "#3F5F3A",
  Caixa: "#B22F26",
  Cadastros: "#5A4A82",
  Financeiro: "#2E7D6A",
  Sistema: "#4A4A4A",
};

/** Estado das permissões concedidas por perfil (Set de permissaoId). */
type Concessoes = Record<string, Set<string>>;

function seedConcessoes(): Concessoes {
  const map: Concessoes = {};
  for (const p of perfisSeed) map[p.id] = new Set();
  for (const pp of perfilPermissoesSeed) {
    if (!map[pp.perfilId]) map[pp.perfilId] = new Set();
    map[pp.perfilId].add(pp.permissaoId);
  }
  return map;
}

function PerfisPermissoesTela() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));

  const [concessoesSalvas, setConcessoesSalvas] = useState<Concessoes>(seedConcessoes);
  const [perfilAtivo, setPerfilAtivo] = useState<string>(perfisSeed[0]?.id ?? "");
  const [rascunho, setRascunho] = useState<Set<string>>(
    () => new Set(concessoesSalvas[perfisSeed[0]?.id ?? ""] ?? []),
  );
  const [busca, setBusca] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const perfilObj = perfisSeed.find((p) => p.id === perfilAtivo);
  const salvasDoPerfil = concessoesSalvas[perfilAtivo] ?? new Set<string>();

  const dirty = useMemo(() => {
    if (rascunho.size !== salvasDoPerfil.size) return true;
    for (const id of rascunho) if (!salvasDoPerfil.has(id)) return true;
    return false;
  }, [rascunho, salvasDoPerfil]);

  const selecionar = (id: string) => {
    if (id === perfilAtivo) return;
    if (dirty) {
      const ok = window.confirm(
        "Existem alterações não salvas neste perfil. Descartar?",
      );
      if (!ok) return;
    }
    setPerfilAtivo(id);
    setRascunho(new Set(concessoesSalvas[id] ?? []));
  };

  const permissoesFiltradas = useMemo(() => {
    const q = busca.toLowerCase();
    return permissoesSeed.filter(
      (p) =>
        p.nome.toLowerCase().includes(q) ||
        p.chave.toLowerCase().includes(q) ||
        p.descricao.toLowerCase().includes(q),
    );
  }, [busca]);

  const agrupada = useMemo(() => {
    const map = new Map<ModuloPermissao, Permissao[]>();
    for (const p of permissoesFiltradas) {
      const arr = map.get(p.modulo) ?? [];
      arr.push(p);
      map.set(p.modulo, arr);
    }
    return Array.from(map.entries());
  }, [permissoesFiltradas]);

  const toggle = (id: string) => {
    setRascunho((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleModulo = (itens: Permissao[], marcar: boolean) => {
    setRascunho((prev) => {
      const next = new Set(prev);
      for (const p of itens) {
        if (marcar) next.add(p.id);
        else next.delete(p.id);
      }
      return next;
    });
  };

  const salvar = async () => {
    await new Promise((r) => setTimeout(r, 500));
    setConcessoesSalvas((prev) => ({ ...prev, [perfilAtivo]: new Set(rascunho) }));
    setToast(`Permissões de "${perfilObj?.nome}" atualizadas.`);
  };

  const totalConcedidas = rascunho.size;
  const totalDisponivel = permissoesSeed.length;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Perfis × Permissões
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Escolha um perfil e marque as ações que ele pode executar no sistema.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", md: "280px 1fr" },
          alignItems: "start",
        }}
      >
        {/* ── Perfis ─────────────────────────────────────── */}
        {isDesktop ? (
          <Card sx={{ position: "sticky", top: 88 }}>
            <CardContent sx={{ p: 1.5 }}>
              <Typography
                variant="overline"
                color="text.secondary"
                sx={{ px: 1.5, display: "block" }}
              >
                Perfis cadastrados
              </Typography>
              <Stack spacing={0.75} sx={{ mt: 1 }}>
                {perfisSeed.map((p) => (
                  <PerfilCard
                    key={p.id}
                    perfil={p}
                    ativo={p.id === perfilAtivo}
                    qtd={(concessoesSalvas[p.id] ?? new Set()).size}
                    total={totalDisponivel}
                    onClick={() => selecionar(p.id)}
                  />
                ))}
              </Stack>
            </CardContent>
          </Card>
        ) : (
          <TextField
            select
            fullWidth
            label="Perfil"
            value={perfilAtivo}
            onChange={(e) => selecionar(e.target.value)}
          >
            {perfisSeed.map((p) => {
              const qtd = (concessoesSalvas[p.id] ?? new Set()).size;
              return (
                <MenuItem key={p.id} value={p.id}>
                  {p.nome} · {qtd}/{totalDisponivel}
                </MenuItem>
              );
            })}
          </TextField>
        )}

        {/* ── Permissões ─────────────────────────────────── */}
        <Card>
          <CardContent>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              alignItems={{ sm: "center" }}
              justifyContent="space-between"
              sx={{ mb: 2 }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <ShieldOutlinedIcon color="primary" fontSize="small" />
                  <Typography sx={{ fontWeight: 700 }} noWrap>
                    {perfilObj?.nome ?? "—"}
                  </Typography>
                  <Chip
                    size="small"
                    label={`${totalConcedidas}/${totalDisponivel}`}
                    color={totalConcedidas === 0 ? "default" : "primary"}
                    variant={totalConcedidas === 0 ? "outlined" : "filled"}
                    sx={{ height: 22 }}
                  />
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  Marque para conceder, desmarque para revogar.
                </Typography>
              </Box>
              <TextField
                size="small"
                placeholder="Buscar permissão"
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
                sx={{ minWidth: { sm: 240 } }}
              />
            </Stack>

            {agrupada.length === 0 ? (
              <Box sx={{ textAlign: "center", py: 6 }}>
                <Typography color="text.secondary">
                  Nenhuma permissão para o filtro aplicado.
                </Typography>
              </Box>
            ) : (
              <Stack spacing={2.5}>
                {agrupada.map(([modulo, itens]) => {
                  const marcadosNoModulo = itens.filter((p) =>
                    rascunho.has(p.id),
                  ).length;
                  const todos = marcadosNoModulo === itens.length;
                  const alguns = marcadosNoModulo > 0 && !todos;
                  return (
                    <Box
                      key={modulo}
                      sx={{
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: "divider",
                        overflow: "hidden",
                      }}
                    >
                      <Stack
                        direction="row"
                        alignItems="center"
                        sx={{
                          px: 1.5,
                          py: 1,
                          bgcolor: "rgba(0,0,0,0.02)",
                          borderBottom: "1px solid",
                          borderColor: "divider",
                        }}
                      >
                        <Checkbox
                          size="small"
                          checked={todos}
                          indeterminate={alguns}
                          onChange={(e) => toggleModulo(itens, e.target.checked)}
                          sx={{ color: MODULO_COR[modulo], "&.Mui-checked": { color: MODULO_COR[modulo] } }}
                        />
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            bgcolor: MODULO_COR[modulo],
                            mr: 1,
                          }}
                        />
                        <Typography sx={{ fontWeight: 700, fontSize: 14, flex: 1 }}>
                          {modulo}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {marcadosNoModulo}/{itens.length}
                        </Typography>
                      </Stack>

                      <Box>
                        {itens.map((p, i) => {
                          const marcado = rascunho.has(p.id);
                          return (
                            <Box
                              key={p.id}
                              onClick={() => toggle(p.id)}
                              sx={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: 1,
                                px: 1.5,
                                py: 1.25,
                                cursor: "pointer",
                                borderTop: i === 0 ? "none" : "1px solid",
                                borderColor: "divider",
                                transition: "background .12s",
                                bgcolor: marcado ? "rgba(178,47,38,0.04)" : "transparent",
                                "&:hover": { bgcolor: "rgba(0,0,0,0.03)" },
                              }}
                            >
                              <Checkbox
                                size="small"
                                checked={marcado}
                                onChange={() => toggle(p.id)}
                                onClick={(e) => e.stopPropagation()}
                                sx={{ mt: -0.5 }}
                              />
                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Stack
                                  direction="row"
                                  spacing={1}
                                  alignItems="center"
                                  sx={{ flexWrap: "wrap" }}
                                >
                                  <Typography
                                    sx={{ fontWeight: 600, fontSize: 14 }}
                                  >
                                    {p.nome}
                                  </Typography>
                                  <Typography
                                    component="code"
                                    sx={{
                                      fontSize: 11,
                                      fontFamily: "ui-monospace, monospace",
                                      color: "text.secondary",
                                      bgcolor: "rgba(0,0,0,0.05)",
                                      px: 0.75,
                                      py: 0.15,
                                      borderRadius: 0.75,
                                    }}
                                  >
                                    {p.chave}
                                  </Typography>
                                </Stack>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{ mt: 0.25 }}
                                >
                                  {p.descricao}
                                </Typography>
                              </Box>
                            </Box>
                          );
                        })}
                      </Box>
                    </Box>
                  );
                })}
              </Stack>
            )}

            {dirty && (
              <Alert
                severity="warning"
                variant="outlined"
                sx={{ mt: 3, borderRadius: 2 }}
              >
                Alterações não salvas neste perfil.
              </Alert>
            )}

            <Stack
              direction={{ xs: "column-reverse", sm: "row" }}
              spacing={1.5}
              justifyContent="flex-end"
              sx={{ mt: 3 }}
            >
              <Tooltip title="Descartar alterações">
                <span>
                  <Button
                    startIcon={<RestartAltIcon />}
                    disabled={!dirty}
                    onClick={() => setRascunho(new Set(salvasDoPerfil))}
                  >
                    Descartar
                  </Button>
                </span>
              </Tooltip>
              <ConfirmSubmitButton
                disabled={!dirty}
                confirmTitle="Salvar permissões?"
                confirmMessage={`As permissões de "${perfilObj?.nome}" serão atualizadas para ${totalConcedidas} de ${totalDisponivel}.`}
                confirmLabel="Salvar"
                onConfirm={salvar}
              >
                Salvar alterações
              </ConfirmSubmitButton>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      <Snackbar
        open={!!toast}
        autoHideDuration={3200}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          icon={<CheckCircleOutlineIcon fontSize="small" />}
          severity="success"
          variant="filled"
          onClose={() => setToast(null)}
          sx={{ borderRadius: 2 }}
        >
          {toast}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function PerfilCard({
  perfil,
  ativo,
  qtd,
  total,
  onClick,
}: {
  perfil: Perfil;
  ativo: boolean;
  qtd: number;
  total: number;
  onClick: () => void;
}) {
  return (
    <Box
      onClick={onClick}
      role="button"
      tabIndex={0}
      sx={{
        p: 1.5,
        borderRadius: 2,
        cursor: "pointer",
        border: "1px solid",
        borderColor: ativo ? "primary.main" : "divider",
        bgcolor: ativo ? "rgba(178,47,38,0.06)" : "transparent",
        transition: "all .15s",
        "&:hover": { borderColor: ativo ? "primary.main" : "text.disabled" },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.25}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: 1.5,
            bgcolor: ativo ? "primary.main" : "rgba(178,47,38,0.1)",
            color: ativo ? "primary.contrastText" : "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <BadgeOutlinedIcon fontSize="small" />
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ fontWeight: 600, fontSize: 14 }} noWrap>
            {perfil.nome}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {qtd} de {total} permissões
          </Typography>
        </Box>
        <IconButton size="small" tabIndex={-1} sx={{ pointerEvents: "none" }}>
          <ShieldOutlinedIcon
            fontSize="small"
            color={ativo ? "primary" : "disabled"}
          />
        </IconButton>
      </Stack>
    </Box>
  );
}
