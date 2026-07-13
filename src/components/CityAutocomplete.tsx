import { Autocomplete, TextField, type TextFieldProps } from "@mui/material";

import { cidades, type Cidade } from "@/lib/mock-data";

interface Props {
  /** cidadeId selecionada */
  value: string | null;
  onChange: (cidadeId: string | null) => void;
  label?: string;
  placeholder?: string;
  size?: "small" | "medium";
  disabled?: boolean;
  /** Filtro extra: retorna false para esconder essa cidade da lista. */
  filter?: (c: Cidade) => boolean;
  fullWidth?: boolean;
  textFieldProps?: Partial<TextFieldProps>;
}

/**
 * Busca de cidades com autocomplete. Filtra por nome/UF conforme o usuário digita.
 * Preparado para escalar quando o catálogo global vier do backend.
 */
export function CityAutocomplete({
  value,
  onChange,
  label = "Cidade",
  placeholder = "Buscar cidade...",
  size = "small",
  disabled,
  filter,
  fullWidth = true,
  textFieldProps,
}: Props) {
  const options = filter ? cidades.filter(filter) : cidades;
  const selected = options.find((c) => c.id === value) ?? null;

  return (
    <Autocomplete
      value={selected}
      onChange={(_, v) => onChange(v?.id ?? null)}
      options={options}
      getOptionLabel={(o) => `${o.nome} — ${o.uf}`}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      disabled={disabled}
      fullWidth={fullWidth}
      size={size}
      noOptionsText="Nenhuma cidade encontrada"
      autoHighlight
      renderInput={(params) => (
        <TextField
          {...params}
          {...textFieldProps}
          label={label}
          placeholder={placeholder}
        />
      )}
    />
  );
}
