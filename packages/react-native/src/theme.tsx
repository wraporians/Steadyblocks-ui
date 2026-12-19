import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { useColorScheme } from "react-native";
import { defaultPalette, getNativeTokens } from "@wrapcraft/tokens";
import type { NativeTokens, PaletteName, ThemeMode } from "@wrapcraft/tokens";

export interface WrapcraftTheme { palette: PaletteName; mode: ThemeMode; tokens: NativeTokens; }
const ThemeContext = createContext<WrapcraftTheme | null>(null);

export interface WrapcraftProviderProps {
  palette?: PaletteName;
  /** "system" (default) follows the OS Appearance setting; or pin "light"/"dark". */
  mode?: ThemeMode | "system";
  children: ReactNode;
}

export function WrapcraftProvider({ palette = defaultPalette, mode = "system", children }: WrapcraftProviderProps) {
  const scheme = useColorScheme();
  const resolved: ThemeMode = mode === "system" ? (scheme === "dark" ? "dark" : "light") : mode;
  const value = useMemo<WrapcraftTheme>(
    () => ({ palette, mode: resolved, tokens: getNativeTokens(palette, resolved) }),
    [palette, resolved],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Works without a provider too: Comfort Sage following the OS colour scheme. */
export function useWrapcraftTheme(): WrapcraftTheme {
  const scheme = useColorScheme();
  const ctx = useContext(ThemeContext);
  if (ctx) return ctx;
  const mode: ThemeMode = scheme === "dark" ? "dark" : "light";
  return { palette: defaultPalette, mode, tokens: getNativeTokens(defaultPalette, mode) };
}
