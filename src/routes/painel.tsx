import { createFileRoute, Outlet, useNavigate, Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Drawer,
  AppBar,
  Toolbar,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Box } from "@/lib/mui";
import { CaixaDialogs, CaixaStatusChip } from "@/components/CaixaDialogs";
import { openFechar, useCaixa } from "@/lib/caixa-store";
import LockIcon from "@mui/icons-material/Lock";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import InventoryIcon from "@mui/icons-material/Inventory2";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";

import TuneIcon from "@mui/icons-material/Tune";
import { BrandMark } from "@/components/BrandMark";
import { getUser, signOut, type MockUser } from "@/lib/auth-mock";

const DRAWER_WIDTH = 260;

export const Route = createFileRoute("/painel")({
  component: PainelLayout,
});

const NAV: ReadonlyArray<{ to: string; label: string; icon: React.ReactNode; exact?: boolean }> = [
  { to: "/painel", label: "Início", icon: <DashboardIcon />, exact: true },
  { to: "/painel/passagens", label: "Passagens", icon: <ConfirmationNumberIcon /> },
  { to: "/painel/encomendas", label: "Encomendas", icon: <InventoryIcon /> },
  { to: "/painel/cargas", label: "Cargas", icon: <LocalShippingIcon /> },
  { to: "/painel/cadastros", label: "Cadastros", icon: <TuneIcon /> },
];

function PainelLayout() {
  const theme = useTheme();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<MockUser | null>(null);
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { caixa } = useCaixa();

  useEffect(() => {
    const u = getUser();
    if (!u) {
      navigate({ to: "/painel/login" });
      return;
    }
    setUser(u);
  }, [navigate]);

  const handleLogout = () => {
    signOut();
    navigate({ to: "/painel/login" });
  };

  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box sx={{ p: 2.5, pb: 2 }}>
        <BrandMark />
      </Box>
      <Box sx={{ px: 2, pb: 1 }}>
        <CaixaStatusChip />
      </Box>
      <Divider sx={{ my: 1 }} />
      <List sx={{ px: 1.5, flex: 1 }}>
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
          return (
            <ListItem key={item.to} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                to={item.to}
                selected={active}
                onClick={() => setMobileOpen(false)}
                sx={{
                  borderRadius: 2,
                  "&.Mui-selected": {
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    "& .MuiListItemIcon-root": { color: "inherit" },
                    "&:hover": { bgcolor: "primary.dark" },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: "text.secondary" }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{ primary: { sx: { fontWeight: 600, fontSize: 14 } } }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Divider />
      <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 1.5 }}>
        <Avatar sx={{ bgcolor: "secondary.main", width: 36, height: 36 }}>
          {user?.nome?.charAt(0) ?? "?"}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
            {user?.nome ?? "—"}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {user?.perfil ?? ""}
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  if (!user) {
    return <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }} />;
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          bgcolor: "rgba(242, 233, 228, 0.85)",
          backdropFilter: "saturate(140%) blur(12px)",
          color: "text.primary",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            edge="start"
            onClick={() => setMobileOpen(true)}
            sx={{ display: { md: "none" } }}
          >
            <MenuIcon />
          </IconButton>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" color="text.secondary" noWrap>
              Empresa
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.15 }} noWrap>
              A7 Navegação · Manaus
            </Typography>
          </Box>
          <IconButton>
            <NotificationsNoneIcon />
          </IconButton>
          <IconButton onClick={(e) => setAnchor(e.currentTarget)}>
            <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: 14 }}>
              {user.nome.charAt(0)}
            </Avatar>
          </IconButton>
          <Menu
            anchorEl={anchor}
            open={Boolean(anchor)}
            onClose={() => setAnchor(null)}
            slotProps={{ paper: { sx: { minWidth: 200, mt: 1 } } }}
          >
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{user.nome}</Typography>
              <Typography variant="caption" color="text.secondary">{user.login}</Typography>
            </Box>
            <Divider />
            {caixa && (
              <MenuItem
                onClick={() => {
                  setAnchor(null);
                  openFechar();
                }}
              >
                <ListItemIcon><LockIcon fontSize="small" /></ListItemIcon>
                Fechar caixa
              </MenuItem>
            )}
            <MenuItem onClick={handleLogout}>
              <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
              Encerrar sessão
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <CaixaDialogs />

      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer
          variant={isDesktop ? "permanent" : "temporary"}
          open={isDesktop ? true : mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              boxSizing: "border-box",
              borderRight: "1px solid",
              borderColor: "divider",
              bgcolor: "#FBF6F3",
            },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { xs: "100%", md: `calc(100% - ${DRAWER_WIDTH}px)` },
          maxWidth: { xs: "100%", md: `calc(100% - ${DRAWER_WIDTH}px)` },
          minWidth: 0,
          minHeight: "100vh",
          overflowX: "hidden",
        }}
      >
        <Toolbar />
        <Box sx={{ p: { xs: 2, md: 4 }, minWidth: 0, maxWidth: "100%" }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
