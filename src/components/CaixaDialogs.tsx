import { useState, useMemo } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Chip,
  Alert,
  Divider,
  InputAdornment,
} from "@mui/material";
import { Box, Stack } from "@/lib/mui";
import PointOfSaleIcon from "@mui/icons-material/PointOfSale";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import LockIcon from "@mui/icons-material/Lock";
import {
  useCaixa,
  abrirCaixa,
  fecharCaixa,
  closeAbrir,
  closeFechar,
  openAbrir,
  openFechar,
  esperadoEmEspecie,
} from "@/lib/caixa-store";
import { getUser } from "@/lib/auth-mock";

function brl(v: number) {
  return "R$ " + v.toFixed(2).replace(".", ",");
}

/** Chip clicável mostrando o status do caixa. Usar no drawer/appbar. */
export function CaixaStatusChip() {
  const { caixa } = useCaixa();
  if (!caixa) {
    return (
      <Chip
        size="small"
        icon={<PointOfSaleIcon sx={{ fontSize: 14 }} />}
        label="Caixa fechado · abrir"
        color="default"
        variant="outlined"
        onClick={openAbrir}
        sx={{ fontWeight: 500, cursor: "pointer" }}
      />
    );
  }
  const esperado = esperadoEmEspecie(caixa);
  return (
    <Chip
      size="small"
      icon={<PointOfSaleIcon sx={{ fontSize: 14 }} />}
      label={`Caixa aberto · ${brl(esperado)}`}
      color="success"
      variant="outlined"
      onClick={openFechar}
      sx={{ fontWeight: 500, cursor: "pointer" }}
    />
  );
}

/** Dialogs globais de abertura e fechamento de caixa. Montar uma vez no layout do painel. */
export function CaixaDialogs() {
  const { abrirOpen, fecharOpen, caixa, pendingAction } = useCaixa();

  return (
    <>
      <AbrirCaixaDialog open={abrirOpen} triggeredByAction={!!pendingAction} onClose={closeAbrir} />
      {caixa && <FecharCaixaDialog open={fecharOpen} caixa={caixa} onClose={closeFechar} />}
    </>
  );
}

function AbrirCaixaDialog({
  open,
  onClose,
  triggeredByAction,
}: {
  open: boolean;
  onClose: () => void;
  triggeredByAction: boolean;
}) {
  const [saldo, setSaldo] = useState("");
  const [loading, setLoading] = useState(false);
  const user = getUser();

  const confirm = async () => {
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      abrirCaixa(user?.nome ?? "Operador", parseFloat(saldo || "0") || 0);
      setSaldo("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 1 }}>
        <LockOpenIcon color="primary" /> Abrir caixa
      </DialogTitle>
      <DialogContent>
        {triggeredByAction && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            É necessário abrir o caixa para registrar essa transação. Após a abertura, a operação continua automaticamente.
          </Alert>
        )}
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Operador: <strong>{user?.nome ?? "—"}</strong>. Informe o valor em espécie que existe fisicamente na gaveta neste momento.
        </Typography>
        <TextField
          autoFocus
          fullWidth
          label="Saldo inicial em espécie"
          type="number"
          value={saldo}
          onChange={(e) => setSaldo(e.target.value)}
          placeholder="0,00"
          slotProps={{
            input: { startAdornment: <InputAdornment position="start">R$</InputAdornment> },
          }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={confirm} disabled={loading || saldo === ""}>
          {loading ? "Abrindo..." : "Abrir caixa"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function FecharCaixaDialog({
  open,
  onClose,
  caixa,
}: {
  open: boolean;
  onClose: () => void;
  caixa: NonNullable<ReturnType<typeof useCaixa>["caixa"]>;
}) {
  const [contado, setContado] = useState("");
  const [loading, setLoading] = useState(false);

  const esperado = useMemo(() => esperadoEmEspecie(caixa), [caixa]);
  const entradas = caixa.movimentos.filter((m) => m.tipo === "entrada");
  const totalEntradas = entradas.reduce((s, m) => s + m.valor, 0);

  const diferenca = contado === "" ? null : parseFloat(contado) - esperado;

  const confirm = async () => {
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      fecharCaixa();
      setContado("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 1 }}>
        <LockIcon color="primary" /> Fechar caixa
      </DialogTitle>
      <DialogContent>
        <Stack spacing={1} sx={{ mb: 2 }}>
          <Row label="Operador" value={caixa.operador} />
          <Row label="Aberto em" value={new Date(caixa.aberturaEm).toLocaleString("pt-BR")} />
          <Row label="Saldo inicial" value={brl(caixa.saldoInicial)} />
          <Row label="Entradas registradas" value={`${entradas.length} · ${brl(totalEntradas)}`} />
        </Stack>
        <Divider sx={{ mb: 2 }} />
        <Box sx={{ p: 2, borderRadius: 2, bgcolor: "background.default", mb: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Esperado em espécie na gaveta
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            {brl(esperado)}
          </Typography>
        </Box>
        <TextField
          fullWidth
          label="Valor contado (opcional)"
          type="number"
          value={contado}
          onChange={(e) => setContado(e.target.value)}
          placeholder="Deixe em branco para encerrar sem conferência"
          slotProps={{
            input: { startAdornment: <InputAdornment position="start">R$</InputAdornment> },
          }}
        />
        {diferenca !== null && (
          <Alert
            severity={Math.abs(diferenca) < 0.005 ? "success" : diferenca > 0 ? "info" : "warning"}
            sx={{ mt: 2 }}
          >
            Diferença: <strong>{brl(diferenca)}</strong>{" "}
            {diferenca > 0 ? "(sobra)" : diferenca < 0 ? "(falta)" : "(conferido)"}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button variant="contained" onClick={confirm} disabled={loading}>
          {loading ? "Encerrando..." : "Encerrar caixa"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between">
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {value}
      </Typography>
    </Stack>
  );
}
