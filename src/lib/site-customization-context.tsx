import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  createDefaultSiteCustomization,
  mergeSiteCustomization,
  type SiteButtonRadius,
  type SiteCustomizationConfig,
} from './site-customization';

interface SiteCustomizationContextValue {
  config: SiteCustomizationConfig;
  setConfig: (next: SiteCustomizationConfig) => void;
}

const SiteCustomizationContext = createContext<SiteCustomizationContextValue>({
  config: createDefaultSiteCustomization(),
  setConfig: () => {},
});

function adjustHexBrightness(hex: string, amount: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const num = parseInt(m[1], 16);
  const clamp = (n: number) => Math.max(0, Math.min(255, n));
  const r = clamp((num >> 16) + amount);
  const g = clamp(((num >> 8) & 0xff) + amount);
  const b = clamp((num & 0xff) + amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
}

function radiusToCss(radius: SiteButtonRadius): string {
  if (radius === 'sharp') return '8px';
  if (radius === 'pill') return '9999px';
  return '12px';
}

export function applySiteThemeVariables(
  config: SiteCustomizationConfig,
  colorScheme: 'light' | 'dark'
) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--site-btn-radius', radiusToCss(config.theme.buttonRadius));

  if (colorScheme === 'dark') {
    root.style.removeProperty('--color-green');
    root.style.removeProperty('--color-green-hover');
    root.style.removeProperty('--color-gold');
    root.style.removeProperty('--color-gold-hover');
    root.style.removeProperty('--color-canvas');
    root.style.removeProperty('--color-surface');
    return;
  }

  const { primaryColor, accentColor, canvasColor, surfaceColor } = config.theme;
  root.style.setProperty('--color-green', primaryColor);
  root.style.setProperty('--color-green-hover', adjustHexBrightness(primaryColor, -14));
  root.style.setProperty('--color-gold', accentColor);
  root.style.setProperty('--color-gold-hover', adjustHexBrightness(accentColor, -28));
  root.style.setProperty('--color-canvas', canvasColor);
  root.style.setProperty('--color-surface', surfaceColor);
}

export function SiteCustomizationProvider({
  initialConfig,
  theme,
  children,
}: {
  initialConfig?: SiteCustomizationConfig | null;
  theme: 'light' | 'dark';
  children: ReactNode;
}) {
  const [config, setConfigState] = useState<SiteCustomizationConfig>(() =>
    mergeSiteCustomization(initialConfig)
  );

  useEffect(() => {
    if (initialConfig) {
      setConfigState(mergeSiteCustomization(initialConfig));
    }
  }, [initialConfig]);

  useEffect(() => {
    applySiteThemeVariables(config, theme);
  }, [config, theme]);

  return (
    <SiteCustomizationContext.Provider value={{ config, setConfig: setConfigState }}>
      {children}
    </SiteCustomizationContext.Provider>
  );
}

export function useSiteCustomization() {
  return useContext(SiteCustomizationContext);
}
