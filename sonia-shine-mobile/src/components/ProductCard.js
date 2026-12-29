import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, serif } from "../theme";
import { formatPrice } from "../utils/format";
import { imageSrc } from "../api/client";

export default function ProductCard({ product, onPress }) {
  const uri = imageSrc(product.imageUrl);
  const soldOut = product.stock <= 0;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formatPrice(product.price)}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
    >
      <View style={styles.imageBox}>
        {uri ? <Image source={{ uri }} style={styles.image} resizeMode="cover" /> : <Text style={styles.noImage}>No photo</Text>}
        {soldOut && (
          <View style={styles.soldOut}>
            <Text style={styles.soldOutText}>Out of stock</Text>
          </View>
        )}
      </View>
      <View style={styles.body}>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        {product.reviewCount > 0 && (
          <Text style={styles.category}>★ {product.rating} ({product.reviewCount})</Text>
        )}
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: colors.line, overflow: "hidden" },
  imageBox: { height: 150, backgroundColor: colors.ivory, alignItems: "center", justifyContent: "center" },
  image: { width: "100%", height: "100%" },
  noImage: { color: colors.muted },
  soldOut: { position: "absolute", left: 8, top: 8, backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  soldOutText: { color: "#fff", fontSize: 11, fontWeight: "600" },
  body: { padding: 12 },
  category: { color: colors.goldDark, fontSize: 12 },
  name: { fontFamily: serif, fontSize: 18, lineHeight: 22, color: colors.ink, marginTop: 2, minHeight: 44 },
  price: { marginTop: 6, fontSize: 15, fontWeight: "700", color: colors.ink },
});
