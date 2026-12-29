import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { Alert, FlatList, RefreshControl, ScrollView, StyleSheet, Text, TextInput, Pressable, View } from "react-native";
import { colors, serif } from "../theme";
import { request } from "../api/client";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import { Button, ErrorState, Loading } from "../components/ui";

export default function ProductsScreen({ navigation }) {
  const { user, isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await request("/products");
      setProducts(res.data);
      setStatus("ready");
    } catch (err) {
      if (isRefresh) Alert.alert("Could not refresh", err.message);
      setError(err.message);
      setStatus((s) => (s === "ready" ? s : "error"));
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Reload each time this screen is shown, so new products, stock and ratings appear.
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const categories = useMemo(() => ["All", ...new Set(products.map((p) => p.category))], [products]);

  const visible = products.filter(
    (p) => (category === "All" || p.category === category) && p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  if (status === "loading") return <Loading label="Loading the collection..." />;
  if (status === "error") return <ErrorState message={error} onRetry={() => { setStatus("loading"); load(); }} />;

  const header = (
    <View style={styles.header}>
      <Text style={styles.hello}>
        {user ? `Signed in as ${user.name}${isAdmin ? " (admin)" : ""}` : "Browsing as a guest"}
      </Text>
      {user && (
        <View style={styles.actions}>
          <Button title={isAdmin ? "Orders board" : "My orders"} variant="outline" onPress={() => navigation.navigate("Orders")} style={{ flex: 1 }} />
          {isAdmin && <Button title="+ Add product" onPress={() => navigation.navigate("ProductForm")} style={{ flex: 1 }} />}
        </View>
      )}
      <Text style={styles.title}>The collection</Text>
      <TextInput
        style={styles.search}
        placeholder="Search accessories"
        placeholderTextColor={colors.muted}
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
        {categories.map((c) => (
          <Pressable key={c} onPress={() => setCategory(c)} style={[styles.chip, c === category && styles.chipActive]} accessibilityRole="button">
            <Text style={[styles.chipText, c === category && styles.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <FlatList
      data={visible}
      keyExtractor={(item) => item.id}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.list}
      ListHeaderComponent={header}
      ListEmptyComponent={<Text style={styles.empty}>Nothing matches your search. Try another word or category.</Text>}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.gold} colors={[colors.gold]} />}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => (
        <ProductCard product={item} onPress={() => navigation.navigate("ProductDetails", { id: item.id, name: item.name })} />
      )}
      style={{ backgroundColor: colors.white }}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, paddingBottom: 32 },
  row: { gap: 12, marginBottom: 12 },
  header: { marginBottom: 14 },
  hello: { color: colors.muted, fontSize: 13 },
  actions: { flexDirection: "row", gap: 10, marginTop: 10, marginBottom: 6 },
  title: { fontFamily: serif, fontSize: 32, color: colors.ink, marginTop: 2, marginBottom: 12 },
  search: { borderWidth: 1, borderColor: colors.line, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10, fontSize: 16, color: colors.ink, backgroundColor: "#fff" },
  chips: { gap: 8, paddingVertical: 12 },
  chip: { borderWidth: 1, borderColor: colors.line, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7, backgroundColor: "#fff" },
  chipActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { color: colors.ink },
  chipTextActive: { color: "#fff", fontWeight: "600" },
  empty: { textAlign: "center", color: colors.muted, marginTop: 32 },
});
