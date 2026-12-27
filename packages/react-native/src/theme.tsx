import { createContext, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { useColorScheme } from "react-native";
import { defaultPalette, getComfortTokens, getNativeTokens } from "@wrapcraft/tokens";
import type {
  ComfortAxes, ComfortTokens, NativeTokens, PaletteName, ThemeMode,
} from "@wrapcraft/tokens";

export interface WrapcraftTheme {
  palette: PaletteName;
  mode: ThemeMode;
  tokens: NativeTokens;
  /** Comfort axes (density/motion/text-size) as JS token values. */
  comfort: ComfortTokens;
}
const ThemeContext = /*#__PURE__*/ createContext<WrapcraftTheme | null>(null);

export interface WrapcraftProviderProps {
  palette?: PaletteName;
  /** "system" (default) follows the OS Appearance setting; or pin "light"/"dark". */
  mode?: ThemeMode | "system";
  /**
   * Comfort axes, the native equivalent of the web data-wc-density /
   * data-wc-motion / data-wc-text-size attributes. Defaults:
   * comfortable / full / standard.
   */
  comfort?: ComfortAxes;
  children: ReactNode;
}

export function WrapcraftProvider({
  palette = defaultPalette, mode = "system", comfort, children,
}: WrapcraftProviderProps) {
  const scheme = useColorScheme();
  const resolved: ThemeMode = mode === "system" ? (scheme === "dark" ? "dark" : "light") : mode;
  const density = comfort?.density;
  const motion = comfort?.motion;
  const textSize = comfort?.textSize;
  const value = useMemo<WrapcraftTheme>(
    () => ({
      palette,
      mode: resolved,
      tokens: getNativeTokens(palette, resolved),
      comfort: getComfortTokens({ density, motion, textSize }),
    }),
    [palette, resolved, density, motion, textSize],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Works without a provider too: Comfort Sage following the OS colour scheme. */
export function useWrapcraftTheme(): WrapcraftTheme {
  const scheme = useColorScheme();
  const ctx = useContext(ThemeContext);
  if (ctx) return ctx;
  const mode: ThemeMode = scheme === "dark" ? "dark" : "light";
  return {
    palette: defaultPalette,
    mode,
    tokens: getNativeTokens(defaultPalette, mode),
    comfort: getComfortTokens(),
  };
}
