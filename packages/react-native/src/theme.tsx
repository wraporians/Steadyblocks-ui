import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AccessibilityInfo, useColorScheme } from "react-native";
import { subscribeReduceMotion } from "./logic.js";
import { defaultPalette, getComfortTokens, resolveTheme } from "@steadyblocks/tokens";
import type {
  ComfortAxes, ComfortTokens, CustomPalette, NativeTokens, PaletteName, ThemeMode, ThemeTokens,
} from "@steadyblocks/tokens";

export interface SteadyblocksTheme {
  /** Curated palette name, or the custom palette object passed to the provider. */
  palette: PaletteName | CustomPalette;
  mode: ThemeMode;
  tokens: NativeTokens;
  /** Comfort axes (density/motion/text-size) as JS token values. */
  comfort: ComfortTokens;
}
const ThemeContext = createContext<SteadyblocksTheme | null>(null);

export interface SteadyblocksProviderProps extends ComfortAxes {
  /** Curated name, or a CustomPalette from createPalette() in @steadyblocks/tokens. */
  palette?: PaletteName | CustomPalette;
  /** Last-mile token overrides applied over the resolved palette, both modes. */
  tokenOverrides?: Partial<ThemeTokens>;
  /** "system" (default) follows the OS Appearance setting; or pin "light"/"dark". */
  mode?: ThemeMode | "system";
  /**
   * Comfort axes, the native equivalent of the web data-sb-density /
   * data-sb-motion / data-sb-text-size attributes. Defaults:
   * comfortable / full / standard.
   */
  comfort?: ComfortAxes;
  children: ReactNode;
}

export function SteadyblocksProvider({
  palette = defaultPalette, tokenOverrides, mode = "system", comfort, density: densityProp, motion: motionProp, textSize: textSizeProp, children,
}: SteadyblocksProviderProps) {
  const scheme = useColorScheme();
  const resolved: ThemeMode = mode === "system" ? (scheme === "dark" ? "dark" : "light") : mode;
  const density = densityProp ?? comfort?.density;
  const motion = motionProp ?? comfort?.motion;
  const textSize = textSizeProp ?? comfort?.textSize;
  const value = useMemo<SteadyblocksTheme>(
    () => ({
      palette,
      mode: resolved,
      tokens: resolveTheme(palette, resolved, tokenOverrides),
      comfort: getComfortTokens({ density, motion, textSize }),
    }),
    [palette, tokenOverrides, resolved, density, motion, textSize],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Works without a provider too: Level palette following the OS colour scheme, comfortable/full/standard comfort. */
export function useSteadyblocksTheme(): SteadyblocksTheme {
  const scheme = useColorScheme();
  const ctx = useContext(ThemeContext);
  if (ctx) return ctx;
  const mode: ThemeMode = scheme === "dark" ? "dark" : "light";
  return {
    palette: defaultPalette,
    mode,
    tokens: resolveTheme(defaultPalette, mode),
    comfort: getComfortTokens(),
  };
}

/** OS reduce-motion setting, live-updated. False until the platform answers. */
export function useReduceMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => subscribeReduceMotion(AccessibilityInfo, setReduced), []);
  return reduced;
}
