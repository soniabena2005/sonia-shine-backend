import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, serif } from "../theme";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export function Button({ title, onPress, variant = "solid", disabled, loading, style }) {
  const solid = variant === "solid";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        solid ? styles.buttonSolid : styles.buttonOutline,
        (disabled || loading) && styles.buttonDisabled,
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={solid ? "#fff" : colors.goldDark} />
      ) : (
        <Text style={[styles.buttonText, !solid && { color: colors.goldDark }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Loading({ label = "Loading..." }) {
  return (
    <View style={styles.center} accessibilityRole="progressbar">
      <ActivityIndicator size="large" color={colors.gold} />
      <Text style={styles.centerText}>{label}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <View style={styles.center}>
      <Text style={styles.errorTitle}>Something went wrong</Text>
      <Text style={styles.centerText}>{message}</Text>
      {onRetry && <Button title="Try again" onPress={onRetry} style={{ marginTop: 16, alignSelf: "center" }} />}
    </View>
  );
}

export function CartButton({ onPress }) {
  const { count } = useCart();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Cart, ${count} items`} style={styles.cartButton}>
      <Text style={styles.cartText}>Cart</Text>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{count}</Text>
      </View>
    </Pressable>
  );
}

export function AccountButton() {
  const { user, logout, leaveGuest } = useAuth();
  return (
    <Pressable onPress={user ? logout : leaveGuest} accessibilityRole="button" hitSlop={10} style={{ paddingLeft: 10, paddingVertical: 4 }}>
      <Text style={styles.logoutText}>{user ? "Log out" : "Log in"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, borderRadius: 999, paddingHorizontal: 24, alignItems: "center", justifyContent: "center" },
  buttonSolid: { backgroundColor: colors.gold },
  buttonOutline: { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.gold },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  centerText: { marginTop: 12, color: colors.muted, fontSize: 15, textAlign: "center" },
  errorTitle: { fontFamily: serif, fontSize: 24, color: colors.ink },
  cartButton: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: colors.gold, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  cartText: { color: colors.ink, fontSize: 14 },
  badge: { minWidth: 22, height: 22, borderRadius: 11, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center", paddingHorizontal: 5 },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  logoutText: { color: colors.muted, fontSize: 13 },
  linkText: { color: colors.goldDark, fontSize: 15, fontWeight: "600" },
});
