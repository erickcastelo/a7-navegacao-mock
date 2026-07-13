import { Box, Typography } from "@mui/material";
import a7Mark from "@/assets/logo_a7_v.svg";

interface Props {
  size?: number;
  showText?: boolean;
  dense?: boolean;
  invert?: boolean;
}

/**
 * A7 Navegação brand mark.
 * The SVG is self-contained (red rounded background + white monogram),
 * so we render it directly without wrapping it in another red box.
 */
export function BrandMark({
  size = 42,
  showText = true,
  dense = false,
  invert = false,
}: Props) {
  return (
    <Box
      sx={{ display: "flex", alignItems: "center", gap: dense ? 1.25 : 1.5 }}
    >
      <Box
        component="img"
        src={a7Mark}
        alt="A7 Navegação"
        sx={{
          width: size,
          height: size,
          borderRadius: size * 0.22,
          display: "block",
          flexShrink: 0,
          boxShadow: invert
            ? "0 8px 22px -12px rgba(0,0,0,0.5)"
            : "0 8px 20px -12px rgba(234, 66, 53, 0.55)",
        }}
      />
      {showText && (
        <Box sx={{ lineHeight: 1 }}>
          <Typography
            component="div"
            sx={{
              fontWeight: 800,
              fontSize: dense ? 17 : 20,
              letterSpacing: "-0.02em",
              color: invert ? "#fff" : "text.primary",
            }}
          >
            A7 Navegação
          </Typography>
          <Typography
            component="div"
            sx={{
              fontSize: dense ? 9.5 : 10.5,
              fontWeight: 600,
              color: invert ? "rgba(255,255,255,0.7)" : "text.secondary",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              mt: 0.5,
            }}
          >
            Atendimento
          </Typography>
        </Box>
      )}
    </Box>
  );
}
