import type { CSSProperties } from 'react';

// Official palettes from @catppuccin/tailwindcss.
export const THEMES = [
  {
    id: 'latte', name: 'Latte',
    base: '#eff1f5', accent: '#8839ef', text: '#4c4f69',
    palette: {"rosewater": "#dc8a78", "flamingo": "#dd7878", "pink": "#ea76cb", "mauve": "#8839ef", "red": "#d20f39", "maroon": "#e64553", "peach": "#fe640b", "yellow": "#df8e1d", "green": "#40a02b", "teal": "#179299", "sky": "#04a5e5", "sapphire": "#209fb5", "blue": "#1e66f5", "lavender": "#7287fd", "text": "#4c4f69", "subtext1": "#5c5f77", "subtext0": "#6c6f85", "overlay2": "#7c7f93", "overlay1": "#8c8fa1", "overlay0": "#9ca0b0", "surface2": "#acb0be", "surface1": "#bcc0cc", "surface0": "#ccd0da", "base": "#eff1f5", "mantle": "#e6e9ef", "crust": "#dce0e8"},
  },
  {
    id: 'frappe', name: 'Frappé',
    base: '#303446', accent: '#ca9ee6', text: '#c6d0f5',
    palette: {"rosewater": "#f2d5cf", "flamingo": "#eebebe", "pink": "#f4b8e4", "mauve": "#ca9ee6", "red": "#e78284", "maroon": "#ea999c", "peach": "#ef9f76", "yellow": "#e5c890", "green": "#a6d189", "teal": "#81c8be", "sky": "#99d1db", "sapphire": "#85c1dc", "blue": "#8caaee", "lavender": "#babbf1", "text": "#c6d0f5", "subtext1": "#b5bfe2", "subtext0": "#a5adce", "overlay2": "#949cbb", "overlay1": "#838ba7", "overlay0": "#737994", "surface2": "#626880", "surface1": "#51576d", "surface0": "#414559", "base": "#303446", "mantle": "#292c3c", "crust": "#232634"},
  },
  {
    id: 'macchiato', name: 'Macchiato',
    base: '#24273a', accent: '#c6a0f6', text: '#cad3f5',
    palette: {"rosewater": "#f4dbd6", "flamingo": "#f0c6c6", "pink": "#f5bde6", "mauve": "#c6a0f6", "red": "#ed8796", "maroon": "#ee99a0", "peach": "#f5a97f", "yellow": "#eed49f", "green": "#a6da95", "teal": "#8bd5ca", "sky": "#91d7e3", "sapphire": "#7dc4e4", "blue": "#8aadf4", "lavender": "#b7bdf8", "text": "#cad3f5", "subtext1": "#b8c0e0", "subtext0": "#a5adcb", "overlay2": "#939ab7", "overlay1": "#8087a2", "overlay0": "#6e738d", "surface2": "#5b6078", "surface1": "#494d64", "surface0": "#363a4f", "base": "#24273a", "mantle": "#1e2030", "crust": "#181926"},
  },
  {
    id: 'mocha', name: 'Mocha',
    base: '#1e1e2e', accent: '#cba6f7', text: '#cdd6f4',
    palette: {"rosewater": "#f5e0dc", "flamingo": "#f2cdcd", "pink": "#f5c2e7", "mauve": "#cba6f7", "red": "#f38ba8", "maroon": "#eba0ac", "peach": "#fab387", "yellow": "#f9e2af", "green": "#a6e3a1", "teal": "#94e2d5", "sky": "#89dceb", "sapphire": "#74c7ec", "blue": "#89b4fa", "lavender": "#b4befe", "text": "#cdd6f4", "subtext1": "#bac2de", "subtext0": "#a6adc8", "overlay2": "#9399b2", "overlay1": "#7f849c", "overlay0": "#6c7086", "surface2": "#585b70", "surface1": "#45475a", "surface0": "#313244", "base": "#1e1e2e", "mantle": "#181825", "crust": "#11111b"},
  },
  {
    id: 'nord', name: 'Nord',
    base: '#2e3440', accent: '#88c0d0', text: '#eceff4',
    palette: {"rosewater": "#d8dee9", "flamingo": "#bf616a", "pink": "#b48ead", "mauve": "#b48ead", "red": "#bf616a", "maroon": "#a54e56", "peach": "#d08770", "yellow": "#ebcb8b", "green": "#a3be8c", "teal": "#8fbcbb", "sky": "#88c0d0", "sapphire": "#81a1c1", "blue": "#5e81ac", "lavender": "#81a1c1", "text": "#eceff4", "subtext1": "#e5e9f0", "subtext0": "#d8dee9", "overlay2": "#c0c8d8", "overlay1": "#aeb8ca", "overlay0": "#9aa5b8", "surface2": "#4c566a", "surface1": "#434c5e", "surface0": "#3b4252", "base": "#2e3440", "mantle": "#292e39", "crust": "#242933"},
  },
  {
    id: 'rosepine', name: 'Rosé Pine',
    base: '#191724', accent: '#c4a7e7', text: '#e0def4',
    palette: {"rosewater": "#ebbcba", "flamingo": "#eb6f92", "pink": "#eb6f92", "mauve": "#c4a7e7", "red": "#eb6f92", "maroon": "#d05a7a", "peach": "#f6c177", "yellow": "#f6c177", "green": "#9ccfd8", "teal": "#9ccfd8", "sky": "#9ccfd8", "sapphire": "#31748f", "blue": "#31748f", "lavender": "#c4a7e7", "text": "#e0def4", "subtext1": "#c4c0d8", "subtext0": "#908caa", "overlay2": "#6e6a86", "overlay1": "#575268", "overlay0": "#403d52", "surface2": "#393552", "surface1": "#312e45", "surface0": "#26233a", "base": "#191724", "mantle": "#16141f", "crust": "#110f18"},
  },
] as const;

export type ThemeId = typeof THEMES[number]['id'];

export function getTheme(id: string) {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[3];
}

export function getThemeStyle(id: ThemeId): CSSProperties {
  const theme = getTheme(id);
  const palette = Object.fromEntries(
    Object.entries(theme.palette).flatMap(([name, value]) => [
      [`--color-ctp-${name}`, value],
      [`--catppuccin-color-${name}`, value],
    ]),
  );
  return {
    ...palette,
    colorScheme: theme.id === 'latte' ? 'light' : 'dark',
    '--card': 'var(--color-ctp-mantle)',
    '--border': 'var(--color-ctp-surface1)',
    '--foreground': 'var(--color-ctp-text)',
    '--muted': 'var(--color-ctp-surface0)',
    '--muted-foreground': 'var(--color-ctp-subtext0)',
  } as CSSProperties;
}
