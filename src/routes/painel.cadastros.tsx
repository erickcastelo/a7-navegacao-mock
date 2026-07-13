import { createFileRoute, Outlet, Link, useRouterState } from "@tanstack/react-router";
import { Typography, Tabs, Tab } from "@mui/material";
import { Box } from "@/lib/mui";
import DirectionsBoatIcon from "@mui/icons-material/DirectionsBoat";
import RouteIcon from "@mui/icons-material/Route";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import PaymentsIcon from "@mui/icons-material/Payments";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";

export const Route = createFileRoute("/painel/cadastros")({
  component: CadastrosLayout,
});

const SUBNAV = [
  { to: "/painel/cadastros/viagens", label: "Viagens", icon: <EventAvailableIcon fontSize="small" /> },
  { to: "/painel/cadastros/trechos", label: "Trechos & Tarifas", icon: <RouteIcon fontSize="small" /> },
  { to: "/painel/cadastros/embarcacoes", label: "Embarcações", icon: <DirectionsBoatIcon fontSize="small" /> },
  { to: "/painel/cadastros/pagamentos", label: "Pagamentos", icon: <PaymentsIcon fontSize="small" /> },
  { to: "/painel/cadastros/perfis", label: "Perfis", icon: <BadgeOutlinedIcon fontSize="small" /> },
  { to: "/painel/cadastros/usuarios", label: "Usuários", icon: <PeopleAltOutlinedIcon fontSize="small" /> },
  { to: "/painel/cadastros/permissoes", label: "Permissões", icon: <VpnKeyOutlinedIcon fontSize="small" /> },
  { to: "/painel/cadastros/acessos", label: "Perfis × Permissões", icon: <ShieldOutlinedIcon fontSize="small" /> },
];


function CadastrosLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const activeIdx = Math.max(
    0,
    SUBNAV.findIndex((n) => pathname.startsWith(n.to)),
  );

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="overline" color="primary.main" sx={{ display: "block", mb: 0.5 }}>
          Configurações
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Cadastros
        </Typography>
        <Typography color="text.secondary">
          Rotas, embarcações, viagens e regras comerciais da empresa.
        </Typography>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs
          value={activeIdx}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
        >
          {SUBNAV.map((n) => (
            <Tab
              key={n.to}
              component={Link}
              to={n.to}
              icon={n.icon}
              iconPosition="start"
              label={n.label}
              sx={{ minHeight: 48, textTransform: "none", fontWeight: 600 }}
            />
          ))}
        </Tabs>
      </Box>

      <Outlet />
    </Box>
  );
}
