import { useCallback, useState } from "react";
import { Alert, FlatList, Linking, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { colors, serif } from "../theme";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../utils/format";
import { Button, ErrorState, Loading } from "../components/ui";

const LABELS = { pending: "To confirm", confirmed: "Confirmed", shipped: "With delivery agent", delivered: "Delivered", cancelled: "Cancelled" };
const NEXT = {
  pending: ["confirmed", "Confirm the order"],
  confirmed: ["shipped", "Given to delivery agent"],
  shipped: ["delivered", "Mark as delivered"],
};

export default function OrdersScreen() {
  const { isAdmin, authRequest } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await authRequest(isAdmin ? "/orders" : "/orders/mine");
      setOrders(res.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }, [authRequest, isAdmin]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function setStatus(order, status) {
    try {
      await authRequest(`/orders/${order.id}`, { method: "PATCH", body: { status } });
      await load();
    } catch (err) {
      Alert.alert("Could not update the order", err.message);
    }
  }

  function confirmCancel(order) {
    Alert.alert("Cancel this order?", order.fullName, [
      { text: "No", style: "cancel" },
      { text: "Cancel order", style: "destructive", onPress: () => setStatus(order, "cancelled") },
    ]);
  }

  if (error && !orders) return <ErrorState message={error} onRetry={load} />;
  if (!orders) return <Loading label="Loading orders..." />;

  return (
    <FlatList
      style={{ backgroundColor: colors.white }}
      contentContainerStyle={{ padding: 16 }}
      data={orders}
      keyExtractor={(o) => o.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} colors={[colors.gold]} />}
      ListEmptyComponent={<Text style={styles.empty}>No orders yet.</Text>}
      renderItem={({ item: o }) => (
        <View style={styles.card}>
          <Text style={[styles.status, o.status === "cancelled" && { color: colors.error }]}>{LABELS[o.status]}</Text>
          <Text style={styles.date}>{new Date(o.createdAt).toLocaleString()}</Text>
          {o.items.map((i) => (
            <Text key={i.product} style={styles.line}>{i.quantity} × {i.name} ({formatPrice(i.price)})</Text>
          ))}
          <Text style={styles.total}>Total: {formatPrice(o.total)} (cash)</Text>
          <Text style={styles.name}>{o.fullName}</Text>
          <Text style={styles.line}>{o.phone}</Text>
          <Text style={styles.line}>{o.address}</Text>

          {isAdmin && o.status !== "cancelled" && o.status !== "delivered" && (
            <View style={{ marginTop: 12, gap: 8 }}>
              <Button title="Call the customer" variant="outline" onPress={() => Linking.openURL(`tel:${o.phone}`)} />
              <Button title={NEXT[o.status][1]} onPress={() => setStatus(o, NEXT[o.status][0])} />
              <Button title="Cancel the order" variant="outline" onPress={() => confirmCancel(o)} style={{ borderColor: colors.error }} />
            </View>
          )}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 14, marginBottom: 12, backgroundColor: "#fff" },
  status: { color: colors.goldDark, fontWeight: "700", fontSize: 16 },
  date: { color: colors.muted, fontSize: 12, marginBottom: 8 },
  line: { color: colors.muted, marginTop: 2 },
  total: { color: colors.ink, fontWeight: "700", marginTop: 8 },
  name: { fontFamily: serif, fontSize: 19, color: colors.ink, marginTop: 10 },
  empty: { textAlign: "center", color: colors.muted, marginTop: 40 },
});
