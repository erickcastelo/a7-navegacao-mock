import { useState, type ReactNode } from "react";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  CircularProgress,
  type ButtonProps,
} from "@mui/material";

interface Props extends Omit<ButtonProps, "onClick"> {
  /** Título do dialog de confirmação. */
  confirmTitle: string;
  /** Corpo do dialog (mensagem/preview do que será feito). */
  confirmMessage: ReactNode;
  /** Rótulo do botão de confirmação dentro do dialog. Default: "Confirmar". */
  confirmLabel?: string;
  /** Rótulo do botão que abre o dialog (children do Button). */
  children: ReactNode;
  /** Ação assíncrona executada ao confirmar. Loading fica dentro do próprio botão. */
  onConfirm: () => void | Promise<void>;
  /** Se true pula o dialog e roda direto (útil quando reaproveitamos em fluxos internos). */
  skipConfirm?: boolean;
}

/**
 * Botão padrão de "submit" do sistema: sempre abre um dialog de confirmação e mostra
 * o loading dentro do próprio botão enquanto a requisição roda (nunca spinner solto).
 */
export function ConfirmSubmitButton({
  confirmTitle,
  confirmMessage,
  confirmLabel = "Confirmar",
  children,
  onConfirm,
  skipConfirm,
  disabled,
  ...btnProps
}: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        {...btnProps}
        disabled={disabled || loading}
        onClick={() => (skipConfirm ? run() : setOpen(true))}
        startIcon={loading && skipConfirm ? <CircularProgress size={16} color="inherit" /> : btnProps.startIcon}
      >
        {children}
      </Button>

      <Dialog open={open} onClose={() => !loading && setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{confirmTitle}</DialogTitle>
        <DialogContent>
          {typeof confirmMessage === "string" ? (
            <DialogContentText>{confirmMessage}</DialogContentText>
          ) : (
            confirmMessage
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button
            variant="contained"
            onClick={run}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {loading ? "Processando..." : confirmLabel}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
