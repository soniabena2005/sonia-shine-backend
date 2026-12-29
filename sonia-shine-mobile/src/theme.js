import { Platform } from "react-native";

export const colors = {
  white: "#fffefb",
  ivory: "#f8f4ea",
  gold: "#b8913a",
  goldDark: "#8a6a1f",
  ink: "#2b2417",
  muted: "#6f6552",
  line: "#eadfc8",
  error: "#a52a1d",
  errorBg: "#fbeceb",
};

export const serif = Platform.select({ ios: "Georgia", android: "serif", default: "serif" });
