import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, serif } from "../theme";
import { imageSrc } from "../api/client";
import { formatPrice } from "../utils/format";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { Button } from "../components/ui";

export default function CartScreen({ navigation }) {
  const { items, total, setQuantity, removeFromCart, clearCart } = useCart();
  const { user, leaveGuest } = useAuth();

  function placeOrder() {
    if (user) return navigation.navigate("Checkout");
    Alert.alert("Log in to order", "Create an account or log in. Your cart is kept.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log in", onPress: leaveGuest },
    ]);
  }

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptyText}>Add a piece of jewelry you like and it will appear here.</Text>
        <Button title="Browse the collection" onPress={() => navigation.navigate("Products")} style={{ marginTop: 20 }} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => {
          const uri = imageSrc(item.imageUrl);
          return (
            <View style={styles.item}>
              {uri ? <Image source={{ uri }} style={styles.thumb} /> : <View style={styles.thumb} />}
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.price}>{formatPrice(item.price)}</Text>
                <View style={styles.controls}>
                  <Pressable onPress={() => setQuantity(item.id, item.quantity - 1)} style={styles.stepBtn} accessibilityLabel="Decrease quantity">
                    <Text style={styles.stepText}>−</Text>
                  </Pressable>
                  <Text style={styles.qty}>{item.quantity}</Text>
                  <Pressable onPress={() => setQuantity(item.id, item.quantity + 1)} style={styles.stepBtn} accessibilityLabel="Increase quantity">
                    <Text style={styles.stepText}>+</Text>
                  </Pressable>
                  <Pressable onPress={() => removeFromCart(item.id)} style={{ marginLeft: "auto" }} accessibilityRole="button">
                    <Text style={styles.remove}>Remove</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        }}
      />
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatPrice(total)}</Text>
        </View>
        <Button title="Place order" onPress={placeOrder} />
        <Button title="Empty the cart" variant="outline" onPress={clearCart} style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  list: { padding: 16 },
  item: { flexDirection: "row", gap: 12, backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: colors.line, padding: 10 },
  thumb: { width: 88, height: 88, borderRadius: 10, backgroundColor: colors.ivory },
  info: { flex: 1 },
  name: { fontFamily: serif, fontSize: 18, color: colors.ink },
  price: { fontWeight: "700", color: colors.ink, marginTop: 2 },
  controls: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 },
  stepBtn: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: colors.gold, alignItems: "center", justifyContent: "center" },
  stepText: { fontSize: 20, color: colors.goldDark, lineHeight: 24 },
  qty: { fontSize: 16, minWidth: 20, textAlign: "center", color: colors.ink },
  remove: { color: colors.error },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.white },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  totalLabel: { fontSize: 18, color: colors.ink },
  totalValue: { fontSize: 20, fontWeight: "700", color: colors.ink },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, backgroundColor: colors.white },
  emptyTitle: { fontFamily: serif, fontSize: 28, color: colors.ink },
  emptyText: { color: colors.muted, textAlign: "center", marginTop: 8 },
});
