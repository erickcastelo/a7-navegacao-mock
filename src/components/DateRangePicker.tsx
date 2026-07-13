import { useState, useRef, useMemo } from "react";
import {
  Popover,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  Typography,
  Divider,
} from "@mui/material";
import { Box, Stack } from "@/lib/mui";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/pt-br";

dayjs.locale("pt-br");

interface Props {
  /** Modo: "single" mostra apenas Ida; "range" mostra Ida | Volta. */
  mode?: "single" | "range";
  ida: string | null; // ISO yyyy-mm-dd
  volta?: string | null;
  onChange: (v: { ida: string | null; volta: string | null }) => void;
  labelIda?: string;
  labelVolta?: string;
  fullWidth?: boolean;
  size?: "small" | "medium";
}

/** Trigger + popover com dois calendários lado a lado (estilo Navegam). */
export function DateRangePicker({
  mode = "range",
  ida,
  volta = null,
  onChange,
  labelIda = "Ida",
  labelVolta = "Volta",
  fullWidth = true,
  size = "medium",
}: Props) {
  const anchor = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState<"ida" | "volta">("ida");

  const idaD = ida ? dayjs(ida) : null;
  const voltaD = volta ? dayjs(volta) : null;

  const display = useMemo(() => {
    const fmt = (d: Dayjs | null) => (d ? d.format("DD MMM") : "—");
    if (mode === "single") return idaD ? idaD.format("DD MMM YYYY") : "";
    if (!idaD && !voltaD) return "";
    return `${fmt(idaD)}  |  ${fmt(voltaD)}`;
  }, [mode, idaD, voltaD]);

  const emit = (next: { ida: Dayjs | null; volta: Dayjs | null }) => {
    onChange({
      ida: next.ida ? next.ida.format("YYYY-MM-DD") : null,
      volta: next.volta ? next.volta.format("YYYY-MM-DD") : null,
    });
  };

  const handleSelect = (value: Dayjs | null) => {
    if (!value) return;
    if (mode === "single") {
      emit({ ida: value, volta: null });
      setOpen(false);
      return;
    }
    if (focus === "ida") {
      // Se nova ida for depois da volta, reseta volta
      const newVolta = voltaD && value.isAfter(voltaD) ? null : voltaD;
      emit({ ida: value, volta: newVolta });
      setFocus("volta");
    } else {
      if (idaD && value.isBefore(idaD)) {
        emit({ ida: value, volta: idaD });
      } else {
        emit({ ida: idaD, volta: value });
      }
      setOpen(false);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="pt-br">
      <Box ref={anchor} sx={{ width: fullWidth ? "100%" : "auto" }}>
        <TextField
          fullWidth={fullWidth}
          size={size}
          label={mode === "single" ? labelIda : `${labelIda}  |  ${labelVolta}`}
          value={display}
          placeholder={mode === "single" ? labelIda : `${labelIda}  |  ${labelVolta}`}
          onClick={() => setOpen(true)}
          slotProps={{
            input: {
              readOnly: true,
              startAdornment: (
                <InputAdornment position="start">
                  <IconButton size="small" edge="start" onClick={() => setOpen(true)}>
                    <CalendarMonthIcon fontSize="small" color="primary" />
                  </IconButton>
                </InputAdornment>
              ),
            },
            inputLabel: { shrink: true },
          }}
          sx={{ cursor: "pointer", "& .MuiInputBase-input": { cursor: "pointer" } }}
        />
      </Box>

      <Popover
        open={open}
        anchorEl={anchor.current}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        slotProps={{ paper: { sx: { mt: 1, borderRadius: 3, overflow: "hidden" } } }}
      >
        <Box sx={{ p: 2, minWidth: mode === "range" ? { xs: 320, md: 640 } : 320 }}>
          {mode === "range" && (
            <>
              <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                <ChipToggle active={focus === "ida"} onClick={() => setFocus("ida")}>
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>{labelIda}</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {idaD ? idaD.format("DD MMM YYYY") : "Selecionar"}
                  </Typography>
                </ChipToggle>
                <ChipToggle active={focus === "volta"} onClick={() => setFocus("volta")}>
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>{labelVolta}</Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {voltaD ? voltaD.format("DD MMM YYYY") : "Selecionar"}
                  </Typography>
                </ChipToggle>
              </Stack>
              <Divider sx={{ mb: 1 }} />
            </>
          )}

          <Stack direction={{ xs: "column", md: "row" }} spacing={0} divider={<Divider flexItem orientation="vertical" />}>
            <DateCalendar
              value={focus === "ida" ? idaD : voltaD}
              onChange={handleSelect}
              disablePast
              sx={{ width: 320 }}
            />
            {mode === "range" && (
              <DateCalendar
                value={focus === "volta" ? voltaD : null}
                onChange={handleSelect}
                disablePast
                referenceDate={dayjs().add(1, "month")}
                sx={{ width: 320 }}
              />
            )}
          </Stack>

          <Stack direction="row" justifyContent="flex-end" spacing={1} sx={{ mt: 1 }}>
            {(ida || volta) && (
              <Button size="small" onClick={() => { emit({ ida: null, volta: null }); setFocus("ida"); }}>
                Limpar
              </Button>
            )}
            <Button size="small" variant="contained" onClick={() => setOpen(false)}>
              Aplicar
            </Button>
          </Stack>
        </Box>
      </Popover>
    </LocalizationProvider>
  );
}

function ChipToggle({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Box
      onClick={onClick}
      sx={{
        flex: 1,
        px: 2,
        py: 1,
        borderRadius: 2,
        cursor: "pointer",
        border: "1px solid",
        borderColor: active ? "primary.main" : "divider",
        bgcolor: active ? "rgba(15,59,95,0.06)" : "transparent",
        transition: "all .15s",
      }}
    >
      {children}
    </Box>
  );
}
