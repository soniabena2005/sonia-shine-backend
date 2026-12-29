import { useState } from "react";
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";
import { Button } from "../components/ui";
import Field from "../components/Field";

export default function CheckoutScreen({ navigation }) {
  const { user, authRequest } = useAuth();
  const { items, total, clearCart } = useCart();
  const [form, setForm] = useState({ fullName: user?.name || "", phone: "", address: "" });
  const [sending, setSending] = useState(false);
  const update = (field) => (text) => setForm((f) => ({ ...f, [field]: text }));

  async function confirm() {
    if (form.fullName.trim().length < 3) return Alert.alert("Name", "Enter your real full name.");
    if (!/^\+?\d{9,15}$/.test(form.phone.replace(/[\s.-]/g, ""))) return Alert.alert("Phone number", "Enter a valid phone number.");
    if (form.address.trim().length < 5) return Alert.alert("Address", "Enter your delivery address.");

    setSending(true);
    try {
      await authRequest("/orders", {
        method: "POST",
        body: { ...form, items: items.map((i) => ({ id: i.id, quantity: i.quantity })) },
      });
      clearCart();
      navigation.popToTop();
      Alert.alert(
        "Thank you for your order!",
        `We will call you later to confirm your delivery.\n\nPayment is in cash on delivery: ${formatPrice(total)}.`
      );
    } catch (err) {
      setSending(false);
      Alert.alert("Could not place the order", err.message);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding" keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <Field label="Full name" value={form.fullName} onChangeText={update("fullName")} autoComplete="name" />
        <Field label="Phone number" value={form.phone} onChangeText={update("phone")} keyboardType="phone-pad" autoComplete="tel" />
        <Field label="Delivery address (wilaya, commune, street)" value={form.address} onChangeText={update("address")} multiline />
        <View style={styles.cash}>
          <Text style={styles.cashTitle}>Payment: cash on delivery</Text>
          <Text style={styles.cashText}>You pay when you receive your order. Total: {formatPrice(total)}</Text>
        </View>
        <Button title="Confirm my order" onPress={confirm} loading={sending} disabled={items.length === 0} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.white },
  cash: { backgroundColor: colors.ivory, borderRadius: 12, padding: 14, marginBottom: 16 },
  cashTitle: { color: colors.ink, fontWeight: "700", fontSize: 16 },
  cashText: { color: colors.muted, marginTop: 4 },
});
