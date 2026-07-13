import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/painel/cadastros/")({
  beforeLoad: () => {
    throw redirect({ to: "/painel/cadastros/viagens" });
  },
});
