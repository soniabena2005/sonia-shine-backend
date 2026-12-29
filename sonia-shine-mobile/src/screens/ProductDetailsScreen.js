import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, serif } from "../theme";
import { request, imageSrc } from "../api/client";
import { formatPrice } from "../utils/format";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { Button, ErrorState, Loading } from "../components/ui";
import Reviews from "../components/Reviews";

export default function ProductDetailsScreen({ navigation, route }) {
  const { id } = route.params;
  const { isAdmin, authRequest } = useAuth();
  const { addToCart, removeFromCart } = useCart();
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await request(`/products/${id}`);
      setProduct(res.data);
      setStatus("ready");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  useEffect(() => {
    if (!added) return undefined;
    const timer = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(timer);
  }, [added]);

  function handleAdd() {
    addToCart(product, quantity);
    setAdded(true);
  }

  function confirmDelete() {
    Alert.alert("Delete this product?", `"${product.name}" will be removed from the database.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: handleDelete },
    ]);
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await authRequest(`/products/${product.id}`, { method: "DELETE" });
      removeFromCart(product.id);
      navigation.popToTop();
    } catch (err) {
      setDeleting(false);
      Alert.alert("Could not delete the product", err.message);
    }
  }

  if (status === "loading") return <Loading label="Loading the product..." />;
  if (status === "error") return <ErrorState message={error} onRetry={() => { setStatus("loading"); load(); }} />;

  const uri = imageSrc(product.imageUrl);
  const soldOut = product.stock <= 0;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <View style={styles.imageBox}>
        {uri ? <Image source={{ uri }} style={styles.image} resizeMode="cover" /> : <Text style={styles.noImage}>No photo</Text>}
      </View>

      <View style={styles.body}>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        <Text style={styles.description}>{product.description}</Text>
        <Text style={[styles.stock, soldOut && { color: colors.error }]}>
          {soldOut ? "Currently out of stock" : `${product.stock} in stock`}
        </Text>

        {!soldOut && (
          <View style={styles.qtyRow}>
            <Text style={styles.qtyLabel}>Quantity</Text>
            <View style={styles.stepper}>
              <Pressable onPress={() => setQuantity((q) => Math.max(1, q - 1))} style={styles.stepBtn} accessibilityLabel="Decrease quantity">
                <Text style={styles.stepText}>−</Text>
              </Pressable>
              <Text style={styles.qty}>{quantity}</Text>
              <Pressable onPress={() => setQuantity((q) => Math.min(product.stock, q + 1))} style={styles.stepBtn} accessibilityLabel="Increase quantity">
                <Text style={styles.stepText}>+</Text>
              </Pressable>
            </View>
          </View>
        )}

        <Button
          title={soldOut ? "Out of stock" : added ? "Added to cart" : "Add to cart"}
          onPress={handleAdd}
          disabled={soldOut}
          style={{ marginTop: 16 }}
        />
        <Button title="Go to cart" variant="outline" onPress={() => navigation.navigate("Cart")} style={{ marginTop: 10 }} />

        {isAdmin && (
          <Button title="Edit this product (admin)" variant="outline" onPress={() => navigation.navigate("ProductForm", { product })} style={{ marginTop: 24 }} />
        )}
        {isAdmin && (
          <Button title="Delete this product (admin)" variant="outline" onPress={confirmDelete} loading={deleting} style={{ marginTop: 10, borderColor: colors.error }} />
        )}

        <Reviews productId={product.id} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { paddingBottom: 40 },
  imageBox: { height: 340, backgroundColor: colors.ivory, alignItems: "center", justifyContent: "center" },
  image: { width: "100%", height: "100%" },
  noImage: { color: colors.muted },
  body: { padding: 20 },
  category: { color: colors.goldDark, fontSize: 14 },
  name: { fontFamily: serif, fontSize: 32, color: colors.ink, marginTop: 2 },
  price: { fontSize: 22, fontWeight: "700", color: colors.ink, marginTop: 6 },
  description: { color: colors.muted, fontSize: 16, lineHeight: 24, marginTop: 14 },
  stock: { color: colors.goldDark, marginTop: 12, fontSize: 15 },
  qtyRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16 },
  qtyLabel: { fontSize: 16, color: colors.ink },
  stepper: { flexDirection: "row", alignItems: "center", gap: 14 },
  stepBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: colors.gold, alignItems: "center", justifyContent: "center" },
  stepText: { fontSize: 22, color: colors.goldDark, lineHeight: 26 },
  qty: { fontSize: 18, minWidth: 24, textAlign: "center", color: colors.ink },
});
