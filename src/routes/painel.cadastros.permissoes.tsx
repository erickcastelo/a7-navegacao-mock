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
  MenuItem,
  InputAdornment,
  Alert,
  Divider,
} from "@mui/material";
import { Box, Stack } from "@/lib/mui";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import {
  permissoes as permissoesSeed,
  type Permissao,
  type ModuloPermissao,
} from "@/lib/mock-data";
import { ConfirmSubmitButton } from "@/components/ConfirmSubmitButton";

export const Route = createFileRoute("/painel/cadastros/permissoes")({
  component: PermissoesCadastro,
});

const MODULOS: ModuloPermissao[] = [
  "Passagens",
  "Encomendas",
  "Cargas",
  "Caixa",
  "Cadastros",
  "Financeiro",
  "Sistema",
];

const MODULO_COR: Record<ModuloPermissao, string> = {
  Passagens: "#0F3B5F",
  Encomendas: "#7A4E2D",
  Cargas: "#3F5F3A",
  Caixa: "#B22F26",
  Cadastros: "#5A4A82",
  Financeiro: "#2E7D6A",
  Sistema: "#4A4A4A",
};

function PermissoesCadastro() {
  const [lista, setLista] = useState<Permissao[]>(permissoesSeed);
  const [busca, setBusca] = useState("");
  const [moduloFiltro, setModuloFiltro] = useState<ModuloPermissao | "">("");
  const [drawer, setDrawer] = useState<{ open: boolean; editing?: Permissao }>({ open: false });

  const filtrada = useMemo(() => {
    const q = busca.toLowerCase();
    return lista.filter(
      (p) =>
        (moduloFiltro ? p.modulo === moduloFiltro : true) &&
        (p.nome.toLowerCase().includes(q) ||
          p.chave.toLowerCase().includes(q) ||
          p.descricao.toLowerCase().includes(q)),
    );
  }, [lista, busca, moduloFiltro]);

  const agrupada = useMemo(() => {
    const map = new Map<ModuloPermissao, Permissao[]>();
    for (const p of filtrada) {
      const arr = map.get(p.modulo) ?? [];
      arr.push(p);
      map.set(p.modulo, arr);
    }
    return Array.from(map.entries()).sort(
      ([a], [b]) => MODULOS.indexOf(a) - MODULOS.indexOf(b),
    );
  }, [filtrada]);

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
            Catálogo de permissões
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Ações que o sistema sabe restringir. A liberação por perfil é feita
            em <b>Perfis × Permissões</b>.
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<AddIcon />}
          onClick={() => setDrawer({ open: true })}
        >
          Nova permissão
        </Button>
      </Stack>

      <Alert
        icon={<InfoOutlinedIcon fontSize="small" />}
        severity="info"
        variant="outlined"
        sx={{ mb: 3, borderRadius: 2 }}
      >
        Cada permissão tem uma <b>chave técnica</b> imutável (ex.:{" "}
        <code>passagens.cancelar</code>). Ela é referenciada no código —
        remover uma permissão em uso pode quebrar telas.
      </Alert>

      <Card>
        <CardContent>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 3 }}>
            <TextField
              size="small"
              placeholder="Buscar por nome, chave ou descrição"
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
              sx={{ flex: 1 }}
            />
            <TextField
              size="small"
              select
              label="Módulo"
              value={moduloFiltro}
              onChange={(e) => setModuloFiltro(e.target.value as ModuloPermissao | "")}
              sx={{ minWidth: { sm: 200 } }}
            >
              <MenuItem value="">Todos</MenuItem>
              {MODULOS.map((m) => (
                <MenuItem key={m} value={m}>
                  {m}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          {agrupada.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 6 }}>
              <VpnKeyOutlinedIcon sx={{ fontSize: 40, color: "text.disabled" }} />
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                Nenhuma permissão encontrada.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={3}>
              {agrupada.map(([modulo, itens]) => (
                <Box key={modulo}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1}
                    sx={{ mb: 1.5 }}
                  >
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        bgcolor: MODULO_COR[modulo],
                      }}
                    />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {modulo}
                    </Typography>
                    <Chip
                      size="small"
                      label={itens.length}
                      variant="outlined"
                      sx={{ height: 20, fontSize: 11 }}
                    />
                  </Stack>

                  <Box
                    sx={{
                      display: "grid",
                      gap: 1.5,
                      gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, 1fr)",
                        lg: "repeat(3, 1fr)",
                      },
                    }}
                  >
                    {itens.map((p) => (
                      <Box
                        key={p.id}
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          border: "1px solid",
                          borderColor: "divider",
                          bgcolor: "background.paper",
                          display: "flex",
                          flexDirection: "column",
                          gap: 1,
                          transition: "all .15s",
                          "&:hover": {
                            borderColor: MODULO_COR[modulo],
                            boxShadow: 1,
                          },
                        }}
                      >
                        <Stack
                          direction="row"
                          alignItems="flex-start"
                          justifyContent="space-between"
                          spacing={1}
                        >
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography
                              sx={{ fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}
                            >
                              {p.nome}
                            </Typography>
                            <Typography
                              component="code"
                              sx={{
                                fontSize: 11,
                                fontFamily: "ui-monospace, monospace",
                                color: "text.secondary",
                                bgcolor: "rgba(0,0,0,0.04)",
                                px: 0.75,
                                py: 0.25,
                                borderRadius: 0.75,
                                display: "inline-block",
                                mt: 0.5,
                              }}
                            >
                              {p.chave}
                            </Typography>
                          </Box>
                          <IconButton
                            size="small"
                            onClick={() => setDrawer({ open: true, editing: p })}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                          {p.descricao}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                  <Divider sx={{ mt: 2.5, borderStyle: "dashed" }} />
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <PermissaoDrawer
        open={drawer.open}
        editing={drawer.editing}
        chavesExistentes={lista.map((p) => p.chave)}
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

function PermissaoDrawer({
  open,
  editing,
  chavesExistentes,
  onClose,
  onSave,
}: {
  open: boolean;
  editing?: Permissao;
  chavesExistentes: string[];
  onClose: () => void;
  onSave: (p: Permissao) => void;
}) {
  const [nome, setNome] = useState(editing?.nome ?? "");
  const [chave, setChave] = useState(editing?.chave ?? "");
  const [descricao, setDescricao] = useState(editing?.descricao ?? "");
  const [modulo, setModulo] = useState<ModuloPermissao>(editing?.modulo ?? "Passagens");

  const chaveConflita = !editing && chavesExistentes.includes(chave.trim());
  const invalido =
    !nome.trim() || !chave.trim() || !descricao.trim() || chaveConflita;

  const salvar = async () => {
    if (invalido) return;
    await new Promise((r) => setTimeout(r, 500));
    onSave({
      id: editing?.id ?? `pm-${Date.now()}`,
      nome: nome.trim(),
      chave: chave.trim(),
      descricao: descricao.trim(),
      modulo,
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
          {editing ? "Editar permissão" : "Nova permissão"}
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
            label="Nome da permissão"
            placeholder="Ex.: Cancelar passagem"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
          <TextField
            fullWidth
            label="Chave técnica"
            placeholder="modulo.acao"
            value={chave}
            onChange={(e) =>
              setChave(
                e.target.value
                  .toLowerCase()
                  .replace(/\s+/g, "_")
                  .replace(/[^a-z0-9._-]/g, ""),
              )
            }
            disabled={!!editing}
            error={chaveConflita}
            helperText={
              chaveConflita
                ? "Já existe uma permissão com esta chave."
                : editing
                  ? "A chave é imutável após o cadastro."
                  : "Usada no código para verificar acesso. Ex.: passagens.cancelar"
            }
            slotProps={{
              htmlInput: { style: { fontFamily: "ui-monospace, monospace" } },
            }}
          />
          <TextField
            select
            fullWidth
            label="Módulo"
            value={modulo}
            onChange={(e) => setModulo(e.target.value as ModuloPermissao)}
          >
            {MODULOS.map((m) => (
              <MenuItem key={m} value={m}>
                {m}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            label="Descrição"
            multiline
            minRows={3}
            placeholder="Explique brevemente o que essa permissão libera."
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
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
            confirmTitle={editing ? "Salvar alterações?" : "Cadastrar permissão?"}
            confirmMessage={
              editing
                ? `A permissão "${nome}" será atualizada.`
                : `Será criada a permissão "${nome}" (${chave}).`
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
