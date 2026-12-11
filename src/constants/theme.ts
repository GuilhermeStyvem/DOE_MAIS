// Tokens extraídos do styles.css da versão web do DOE+.
export const colors = {
  bg: "#FAF7F5",
  ink: "#2D2020",
  dark: "#2E2222",
  crimson: "#9D122B",
  crimsonText: "#97132C",
  crimsonBright: "#A5132D",
  pink: "#EF4355",
  blush: "#F0DCDE",
  rose: "#E5C8CA",
  roseText: "#D06373",
  roseLabel: "#C7959D",
  line: "#D9CCC5",
  lineInput: "#DED3CC",
  inputBg: "#FFFDFA",
  inputInk: "#302323",
  label: "#685653",
  muted: "#74625F",
  mutedSoft: "#7D6B68",
  faint: "#998985",
  faintest: "#AA9B96",
  navInk: "#4B3736",
  errorBg: "#F8E1E3",
  white: "#FFFFFF",
};

// Nomes das fontes carregadas em app/_layout.tsx (DM Serif Display + Manrope).
export const fonts = {
  serif: "DMSerifDisplay_400Regular",
  serifItalic: "DMSerifDisplay_400Regular_Italic",
  regular: "Manrope_400Regular",
  semibold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
  extrabold: "Manrope_800ExtraBold",
};

// Compatibilidade com componentes do template Expo que ainda não foram removidos.
export const Colors = {
  light: {
    text: colors.ink,
    textSecondary: colors.muted,
    background: colors.bg,
    backgroundElement: colors.inputBg,
    backgroundSelected: colors.blush,
  },
  dark: {
    text: colors.white,
    textSecondary: colors.roseLabel,
    background: colors.dark,
    backgroundElement: "#3B2E2D",
    backgroundSelected: "#54343A",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light;
export const Fonts = { mono: "monospace" };
export const Spacing = { half: 2, one: 4, two: 8, three: 12, four: 16, five: 20 };
export const MaxContentWidth = 600;
