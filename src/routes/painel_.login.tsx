import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  Box as MuiBox,
} from "@mui/material";
import { Box, Stack } from "@/lib/mui";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlineOutlined";
import { BrandMark } from "@/components/BrandMark";
import siahLogo from "@/assets/SIAH.svg";
import { signIn } from "@/lib/auth-mock";

export const Route = createFileRoute("/painel_/login")({
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setLoading(true);
    setTimeout(() => {
      const u = signIn(login.trim(), senha);
      if (!u) {
        setErro("Login ou senha inválidos.");
        setLoading(false);
        return;
      }
      navigate({ to: "/painel" });
    }, 400);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        py: 4,
        position: "relative",
        overflow: "hidden",
        background:
          "radial-gradient(1200px 600px at 85% -10%, rgba(234, 66, 53, 0.12), transparent 60%)," +
          "radial-gradient(900px 500px at -10% 110%, rgba(15, 59, 95, 0.10), transparent 60%)," +
          "linear-gradient(180deg, #F5ECE6 0%, #F2E9E4 100%)",
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 420,
          position: "relative",
          zIndex: 1,
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
          <BrandMark size={56} />
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4.5 },
            borderRadius: 4,
            border: "1px solid",
            borderColor: "divider",
            backgroundColor: "rgba(255, 253, 251, 0.85)",
            backdropFilter: "blur(10px)",
            boxShadow:
              "0 1px 2px rgba(29,29,44,0.04), 0 20px 60px -30px rgba(29,29,44,0.25)",
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            Entrar no painel
          </Typography>
          <Typography
            color="text.secondary"
            sx={{ mt: 0.5, mb: 3, fontSize: 14.5 }}
          >
            Acesso restrito à equipe autorizada.
          </Typography>

          <form onSubmit={submit} noValidate>
            <Stack spacing={2}>
              {erro && <Alert severity="error">{erro}</Alert>}
              <TextField
                label="Login"
                autoFocus
                fullWidth
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                autoComplete="username"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonOutlineIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                label="Senha"
                type={showPw ? "text" : "password"}
                fullWidth
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                autoComplete="current-password"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPw((s) => !s)}
                          edge="end"
                          size="small"
                          aria-label="Alternar visibilidade da senha"
                        >
                          {showPw ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <Button
                type="submit"
                fullWidth
                size="large"
                variant="contained"
                disabled={loading}
                sx={{ mt: 0.5 }}
              >
                {loading ? "Entrando..." : "Entrar"}
              </Button>
              {/* <Typography variant="body2" color="text.secondary" align="center">
                Não é funcionário?{" "}
                <Link
                  to="/"
                  style={{ color: "inherit", textDecoration: "underline" }}
                >
                  Ir para o portal do cliente
                </Link>
              </Typography> */}
            </Stack>
          </form>
        </Paper>

        <Box
          sx={{
            mt: 4,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 1,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              fontSize: 10.5,
              fontWeight: 600,
            }}
          >
            Desenvolvido por
          </Typography>
          <MuiBox
            component="img"
            src={siahLogo}
            alt="SIAH"
            sx={{ height: 22, opacity: 0.72 }}
          />
          <Typography
            variant="caption"
            sx={{ color: "text.secondary", mt: 0.5 }}
          >
            © {new Date().getFullYear()} A7 Navegação · SIAH v1.0
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
