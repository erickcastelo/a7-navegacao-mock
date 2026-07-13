import { createTheme } from "@mui/material/styles";

// SIAH brand — clean, modern sans-serif (Plus Jakarta Sans) inspired
// by references like Navegam. Warm sand background, deep river blue,
// A7 crimson accent.
const SANS =
  '"Plus Jakarta Sans", "Inter", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';

export const siahTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#B22F26",
      dark: "#831B15",
      light: "#D65449",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#0F3B5F",
      light: "#2C6A96",
      dark: "#082542",
      contrastText: "#ffffff",
    },
    background: {
      default: "#F2E9E4",
      paper: "#FFFDFB",
    },
    text: {
      primary: "#1D1D2C",
      secondary: "#5B5F76",
    },
    divider: "rgba(29, 29, 44, 0.10)",
    success: { main: "#12874A" },
    warning: { main: "#B45309" },
    error: { main: "#B42318" },
    info: { main: "#0F3B5F" },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: SANS,
    h1: { fontFamily: SANS, fontWeight: 800, letterSpacing: "-0.025em" },
    h2: { fontFamily: SANS, fontWeight: 800, letterSpacing: "-0.022em" },
    h3: { fontFamily: SANS, fontWeight: 800, letterSpacing: "-0.02em" },
    h4: { fontFamily: SANS, fontWeight: 800, letterSpacing: "-0.018em" },
    h5: { fontFamily: SANS, fontWeight: 700, letterSpacing: "-0.015em" },
    h6: { fontFamily: SANS, fontWeight: 700, letterSpacing: "-0.005em" },
    subtitle1: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600, letterSpacing: "-0.005em" },
    overline: { fontWeight: 700, letterSpacing: "0.14em" },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ ownerState }) => ({
          borderRadius: 10,
          paddingInline: 18,
          paddingBlock: 9,
          ...(ownerState.variant === "contained" && ownerState.color === "primary" && {
            color: "#ffffff",
            background: "linear-gradient(135deg, #C0362C 0%, #831B15 100%)",
            boxShadow: "0 8px 20px -10px rgba(178, 47, 38, 0.55)",
            "&:hover": {
              background: "linear-gradient(135deg, #A82A22 0%, #6E140F 100%)",
              boxShadow: "0 10px 24px -10px rgba(178, 47, 38, 0.6)",
            },
            "& .MuiButton-startIcon, & .MuiButton-endIcon, & .MuiSvgIcon-root": {
              color: "#ffffff",
            },
            "&.Mui-disabled": {
              color: "rgba(255,255,255,0.85)",
              background: "linear-gradient(135deg, #D89892 0%, #B57A75 100%)",
              boxShadow: "none",
              "& .MuiButton-startIcon, & .MuiButton-endIcon, & .MuiSvgIcon-root": {
                color: "rgba(255,255,255,0.85)",
              },
            },
          }),
        }),
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: "1px solid rgba(29, 29, 44, 0.07)",
          boxShadow:
            "0 1px 2px rgba(29,29,44,0.04), 0 8px 24px -14px rgba(29,29,44,0.10)",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { borderRadius: 10, backgroundColor: "#fff" } },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 500 } } },
    MuiAppBar: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiDivider: {
      styleOverrides: { root: { borderColor: "rgba(29, 29, 44, 0.08)" } },
    },
  },
});
