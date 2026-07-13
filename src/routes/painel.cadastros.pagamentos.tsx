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
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Switch,
  Tabs,
  Tab,
  Divider,
  IconButton,
  Alert,
  Checkbox,
} from "@mui/material";
import { Box, Grid, Stack } from "@/lib/mui";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined";
import PublicIcon from "@mui/icons-material/Public";
import BusinessIcon from "@mui/icons-material/Business";
import {
  formasPagamento as formasSeed,
  condicoesPagamento as condicoesSeed,
  empresaFormasPagamento as empFormasSeed,
  empresaCondicoesPagamento as empCondSeed,
  formaCondicaoPagamento as combSeed,
  type FormaPagamento,
  type CondicaoPagamento,
  type EmpresaFormaPagamento,
  type EmpresaCondicaoPagamento,
  type FormaCondicaoPagamento,
} from "@/lib/mock-data";

const EMPRESA_ATUAL_ID = "a7";

export const Route = createFileRoute("/painel/cadastros/pagamentos")({
  component: PagamentosCadastro,
});

function PagamentosCadastro() {
  const [tab, setTab] = useState<"formas" | "condicoes" | "combinacoes">("formas");
  const [formas, setFormas] = useState<FormaPagamento[]>(formasSeed);
  const [condicoes, setCondicoes] = useState<CondicaoPagamento[]>(condicoesSeed);
  const [empFormas, setEmpFormas] = useState<EmpresaFormaPagamento[]>(empFormasSeed);
  const [empCond, setEmpCond] = useState<EmpresaCondicaoPagamento[]>(empCondSeed);
  const [combinacoes, setCombinacoes] = useState<FormaCondicaoPagamento[]>(combSeed);

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Formas e condições de pagamento
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Ative as opções que sua empresa aceita. Formas e condições padrão do sistema estão marcadas com
          globo; formas privadas com o ícone da empresa.
        </Typography>
      </Box>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab value="formas" label="Formas de pagamento" />
        <Tab value="condicoes" label="Condições" />
        <Tab value="combinacoes" label="Combinações válidas" />
      </Tabs>

      {tab === "formas" && (
        <FormasTab
          formas={formas}
          setFormas={setFormas}
          empFormas={empFormas}
          setEmpFormas={setEmpFormas}
        />
      )}

      {tab === "condicoes" && (
        <CondicoesTab
          condicoes={condicoes}
          setCondicoes={setCondicoes}
          empCond={empCond}
          setEmpCond={setEmpCond}
        />
      )}

      {tab === "combinacoes" && (
        <CombinacoesTab
          formas={formas.filter((f) => empFormas.find((x) => x.formaId === f.id)?.ativo)}
          condicoes={condicoes.filter((c) => empCond.find((x) => x.condicaoId === c.id)?.ativo)}
          combinacoes={combinacoes}
          setCombinacoes={setCombinacoes}
        />
      )}
    </Box>
  );
}

function OrigemBadge({ criadora }: { criadora: string | null }) {
  if (criadora === null) {
    return (
      <Chip
        size="small"
        icon={<PublicIcon sx={{ fontSize: 14 }} />}
        label="Padrão"
        variant="outlined"
        sx={{ fontWeight: 500 }}
      />
    );
  }
  return (
    <Chip
      size="small"
      icon={<BusinessIcon sx={{ fontSize: 14 }} />}
      label="Privada"
      color="secondary"
      variant="outlined"
      sx={{ fontWeight: 500 }}
    />
  );
}

function FormasTab({
  formas,
  setFormas,
  empFormas,
  setEmpFormas,
}: {
  formas: FormaPagamento[];
  setFormas: (v: FormaPagamento[]) => void;
  empFormas: EmpresaFormaPagamento[];
  setEmpFormas: (v: EmpresaFormaPagamento[]) => void;
}) {
  const [novaDesc, setNovaDesc] = useState("");
  const [novaCat, setNovaCat] = useState<FormaPagamento["categoria"]>("outro");

  const visiveis = formas.filter(
    (f) => f.idEmpresaCriadora === null || f.idEmpresaCriadora === EMPRESA_ATUAL_ID,
  );

  const toggle = (formaId: string) => {
    const existente = empFormas.find((e) => e.formaId === formaId);
    if (existente) {
      setEmpFormas(empFormas.map((e) => (e.formaId === formaId ? { ...e, ativo: !e.ativo } : e)));
    } else {
      setEmpFormas([...empFormas, { formaId, ativo: true }]);
    }
  };

  const criar = () => {
    if (!novaDesc.trim()) return;
    const id = `p${Date.now()}`;
    setFormas([
      ...formas,
      { id, idEmpresaCriadora: EMPRESA_ATUAL_ID, descricao: novaDesc, label: novaDesc, categoria: novaCat },
    ]);
    setEmpFormas([...empFormas, { formaId: id, ativo: true }]);
    setNovaDesc("");
  };

  return (
    <Card>
      <Box sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Descrição</TableCell>
              <TableCell>Categoria</TableCell>
              <TableCell>Origem</TableCell>
              <TableCell align="center">Ativa nesta empresa</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visiveis.map((f) => {
              const ativo = empFormas.find((e) => e.formaId === f.id)?.ativo ?? false;
              return (
                <TableRow key={f.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{f.descricao}</TableCell>
                  <TableCell>
                    <Chip size="small" label={f.categoria} variant="outlined" sx={{ textTransform: "capitalize" }} />
                  </TableCell>
                  <TableCell>
                    <OrigemBadge criadora={f.idEmpresaCriadora} />
                  </TableCell>
                  <TableCell align="center">
                    <Switch checked={ativo} onChange={() => toggle(f.id)} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>
      <Divider />
      <CardContent sx={{ bgcolor: "background.default" }}>
        <Typography variant="overline" color="text.secondary">
          Criar forma privada
        </Typography>
        <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              size="small"
              label="Descrição (ex.: Vale Alimentação Interno)"
              value={novaDesc}
              onChange={(e) => setNovaDesc(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 8, sm: 4 }}>
            <TextField
              select
              fullWidth
              size="small"
              label="Categoria"
              value={novaCat}
              onChange={(e) => setNovaCat(e.target.value as FormaPagamento["categoria"])}
            >
              <MenuItem value="dinheiro">Dinheiro</MenuItem>
              <MenuItem value="pix">PIX</MenuItem>
              <MenuItem value="cartao">Cartão</MenuItem>
              <MenuItem value="voucher">Voucher</MenuItem>
              <MenuItem value="faturado">Faturado</MenuItem>
              <MenuItem value="outro">Outro</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 4, sm: 2 }}>
            <Button fullWidth variant="contained" startIcon={<AddIcon />} onClick={criar} sx={{ height: "100%" }}>
              Criar
            </Button>
          </Grid>
        </Grid>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
          Formas privadas ficam visíveis apenas para esta empresa.
        </Typography>
      </CardContent>
    </Card>
  );
}

function CondicoesTab({
  condicoes,
  setCondicoes,
  empCond,
  setEmpCond,
}: {
  condicoes: CondicaoPagamento[];
  setCondicoes: (v: CondicaoPagamento[]) => void;
  empCond: EmpresaCondicaoPagamento[];
  setEmpCond: (v: EmpresaCondicaoPagamento[]) => void;
}) {
  const [nova, setNova] = useState("");

  const visiveis = condicoes.filter(
    (c) => c.idEmpresaCriadora === null || c.idEmpresaCriadora === EMPRESA_ATUAL_ID,
  );

  const toggle = (id: string) => {
    const existente = empCond.find((e) => e.condicaoId === id);
    if (existente) {
      setEmpCond(empCond.map((e) => (e.condicaoId === id ? { ...e, ativo: !e.ativo } : e)));
    } else {
      setEmpCond([...empCond, { condicaoId: id, ativo: true }]);
    }
  };

  const criar = () => {
    if (!nova.trim()) return;
    const id = `c${Date.now()}`;
    setCondicoes([...condicoes, { id, idEmpresaCriadora: EMPRESA_ATUAL_ID, descricao: nova }]);
    setEmpCond([...empCond, { condicaoId: id, ativo: true }]);
    setNova("");
  };

  return (
    <Card>
      <Box sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Descrição</TableCell>
              <TableCell>Origem</TableCell>
              <TableCell align="center">Ativa</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visiveis.map((c) => {
              const ativo = empCond.find((e) => e.condicaoId === c.id)?.ativo ?? false;
              return (
                <TableRow key={c.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{c.descricao}</TableCell>
                  <TableCell>
                    <OrigemBadge criadora={c.idEmpresaCriadora} />
                  </TableCell>
                  <TableCell align="center">
                    <Switch checked={ativo} onChange={() => toggle(c.id)} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>
      <Divider />
      <CardContent sx={{ bgcolor: "background.default" }}>
        <Typography variant="overline" color="text.secondary">
          Criar condição privada
        </Typography>
        <Stack direction="row" spacing={1.5} sx={{ mt: 1 }}>
          <TextField
            fullWidth
            size="small"
            label="Descrição (ex.: Faturado 45 dias)"
            value={nova}
            onChange={(e) => setNova(e.target.value)}
          />
          <Button variant="contained" startIcon={<AddIcon />} onClick={criar}>
            Criar
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}

function CombinacoesTab({
  formas,
  condicoes,
  combinacoes,
  setCombinacoes,
}: {
  formas: FormaPagamento[];
  condicoes: CondicaoPagamento[];
  combinacoes: FormaCondicaoPagamento[];
  setCombinacoes: (v: FormaCondicaoPagamento[]) => void;
}) {
  const marcada = (formaId: string, condicaoId: string) =>
    combinacoes.some((c) => c.formaId === formaId && c.condicaoId === condicaoId);

  const toggle = (formaId: string, condicaoId: string) => {
    if (marcada(formaId, condicaoId)) {
      setCombinacoes(combinacoes.filter((c) => !(c.formaId === formaId && c.condicaoId === condicaoId)));
    } else {
      setCombinacoes([...combinacoes, { formaId, condicaoId }]);
    }
  };

  return (
    <Card>
      <CardContent>
        <Alert severity="info" variant="outlined" sx={{ mb: 2 }}>
          Marque quais combinações forma × condição fazem sentido para venda. Por exemplo,{" "}
          <strong>dinheiro</strong> normalmente só vai com <strong>à vista</strong>.
        </Alert>
      </CardContent>
      <Box sx={{ overflowX: "auto" }}>
        <Table size="small" sx={{ minWidth: 640 }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ minWidth: 200 }}>Forma \ Condição</TableCell>
              {condicoes.map((c) => (
                <TableCell key={c.id} align="center">
                  <Typography variant="caption" sx={{ fontWeight: 700 }}>
                    {c.descricao}
                  </Typography>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {formas.map((f) => (
              <TableRow key={f.id} hover>
                <TableCell sx={{ fontWeight: 600 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    {f.descricao}
                    <OrigemBadge criadora={f.idEmpresaCriadora} />
                  </Stack>
                </TableCell>
                {condicoes.map((c) => (
                  <TableCell key={c.id} align="center">
                    <Checkbox
                      size="small"
                      checked={marcada(f.id, c.id)}
                      onChange={() => toggle(f.id, c.id)}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
            {formas.length === 0 && (
              <TableRow>
                <TableCell colSpan={condicoes.length + 1}>
                  <Alert severity="warning" variant="outlined" sx={{ border: "none" }}>
                    Nenhuma forma de pagamento ativa. Ative pelo menos uma na aba anterior.
                  </Alert>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>
    </Card>
  );
}

// dummy usage to avoid unused import
void IconButton;
void DeleteOutlineIcon;
