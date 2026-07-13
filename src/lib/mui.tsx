// Shim for MUI v9: Stack/Box/Grid no longer accept legacy layout shorthand props
// (alignItems, justifyContent, flexWrap, textAlign, color). We accept them here
// and merge them into sx so existing call sites work unchanged.
import {
  Stack as MStack,
  Box as MBox,
  Grid as MGrid,
  type StackProps as MStackProps,
  type BoxProps as MBoxProps,
  type GridProps as MGridProps,
} from "@mui/material";
import type { SxProps, Theme } from "@mui/material";
import { forwardRef } from "react";

type LegacyLayout = {
  alignItems?: any;
  justifyContent?: any;
  flexWrap?: any;
  textAlign?: any;
  color?: any;
};

function mergeSx(sx: SxProps<Theme> | undefined, legacy: LegacyLayout): SxProps<Theme> | undefined {
  const overrides: Record<string, any> = {};
  for (const k of ["alignItems", "justifyContent", "flexWrap", "textAlign", "color"] as const) {
    const v = legacy[k];
    if (v !== undefined) overrides[k] = v;
  }
  if (Object.keys(overrides).length === 0) return sx;
  if (!sx) return overrides;
  if (Array.isArray(sx)) return [overrides, ...sx];
  return [overrides, sx as any];
}

export type StackProps = MStackProps & LegacyLayout;
export const Stack = forwardRef<HTMLDivElement, StackProps>(function Stack(
  { alignItems, justifyContent, flexWrap, textAlign, color, sx, ...rest },
  ref,
) {
  return <MStack ref={ref} sx={mergeSx(sx, { alignItems, justifyContent, flexWrap, textAlign, color })} {...rest} />;
});

export type BoxProps = MBoxProps & LegacyLayout;
export const Box = forwardRef<HTMLDivElement, BoxProps>(function Box(
  { alignItems, justifyContent, flexWrap, textAlign, color, sx, ...rest },
  ref,
) {
  return <MBox ref={ref} sx={mergeSx(sx, { alignItems, justifyContent, flexWrap, textAlign, color })} {...rest} />;
});

export type GridProps = MGridProps & LegacyLayout;
export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  { alignItems, justifyContent, flexWrap, textAlign, color, sx, ...rest },
  ref,
) {
  return <MGrid ref={ref} sx={mergeSx(sx, { alignItems, justifyContent, flexWrap, textAlign, color })} {...rest} />;
});
