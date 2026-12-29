import { useState } from "react";
import { Alert, Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { colors } from "../theme";
import { imageSrc } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui";
import Field from "../components/Field";

// The first characters of base64 data tell the image type.
const mimeOf = (b64) => (b64.startsWith("iVBOR") ? "image/png" : b64.startsWith("UklGR") ? "image/webp" : "image/jpeg");

export default function ProductFormScreen({ navigation, route }) {
  const { authRequest } = useAuth();
  const product = route.params?.product;
  const [form, setForm] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product ? String(product.price) : "",
    category: product?.category || "",
    stock: product ? String(product.stock) : "1",
  });
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const update = (field) => (text) => setForm((f) => ({ ...f, [field]: text }));
  const preview = photo?.uri || imageSrc(product?.imageUrl);

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });
    if (!result.canceled) setPhoto(result.assets[0]);
  }

  async function save() {
    const price = Number(form.price.replace(",", "."));
    const stock = Number(form.stock);
    if (!preview) return Alert.alert("Photo missing", "Choose a picture for the product.");
    if (!form.name.trim() || !form.description.trim() || !form.category.trim()) {
      return Alert.alert("Missing information", "Fill in the name, description and category.");
    }
    if (!(price > 0)) return Alert.alert("Price", "Enter a price greater than 0.");
    if (!Number.isInteger(stock) || stock < 0) return Alert.alert("Stock", "Enter a whole number.");

    setSaving(true);
    try {
      let imageUrl = product?.imageUrl || "";
      if (photo) {
        const data = `data:${mimeOf(photo.base64)};base64,${photo.base64}`;
        const res = await authRequest("/upload", { method: "POST", body: { data }, timeout: 60000 });
        imageUrl = res.data.url;
      }
      const body = { name: form.name.trim(), description: form.description.trim(), category: form.category.trim(), price, stock, imageUrl };
      await authRequest(product ? `/products/${product.id}` : "/products", { method: product ? "PUT" : "POST", body });
      navigation.goBack();
    } catch (err) {
      Alert.alert("Could not save the product", err.message);
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding" keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Pressable onPress={pickPhoto} style={styles.photo} accessibilityRole="button">
          {preview ? <Image source={{ uri: preview }} style={styles.image} /> : <Text style={styles.hint}>+ Choose a picture</Text>}
        </Pressable>
        {preview && <Button title="Change the picture" variant="outline" onPress={pickPhoto} style={{ marginBottom: 16 }} />}
        <Field label="Name" value={form.name} onChangeText={update("name")} maxLength={100} />
        <Field label="Description" value={form.description} onChangeText={update("description")} multiline />
        <Field label="Category (Rings, Necklaces...)" value={form.category} onChangeText={update("category")} />
        <Field label="Price (DA)" value={form.price} onChangeText={update("price")} keyboardType="numeric" />
        <Field label="Quantity in stock" value={form.stock} onChangeText={update("stock")} keyboardType="number-pad" />
        <Button title={product ? "Save changes" : "Add the product"} onPress={save} loading={saving} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.white },
  photo: { alignSelf: "center", width: 220, height: 220, borderRadius: 16, borderWidth: 1, borderColor: colors.gold, borderStyle: "dashed", alignItems: "center", justifyContent: "center", overflow: "hidden", marginBottom: 16, backgroundColor: colors.ivory },
  image: { width: "100%", height: "100%" },
  hint: { color: colors.goldDark, fontWeight: "600" },
});
