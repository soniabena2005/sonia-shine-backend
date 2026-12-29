import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, serif } from "../theme";
import { request } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Button } from "./ui";
import Field from "./Field";
import Stars from "./Stars";

export default function Reviews({ productId }) {
  const { user, isAdmin, authRequest, leaveGuest } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await request(`/products/${productId}/reviews`);
      setReviews(res.data);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, [productId]);

  useEffect(() => {
    load();
  }, [load]);

  async function send() {
    if (!rating) return Alert.alert("Choose your stars", "Tap from 1 to 5 stars first.");
    setSending(true);
    try {
      await authRequest(`/products/${productId}/reviews`, { method: "POST", body: { rating, comment } });
      setRating(0);
      setComment("");
      await load();
    } catch (err) {
      Alert.alert("Could not send your review", err.message);
    } finally {
      setSending(false);
    }
  }

  function confirmDelete(review) {
    Alert.alert("Delete this comment?", `Review by ${review.userName}`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await authRequest(`/reviews/${review.id}`, { method: "DELETE" });
            await load();
          } catch (err) {
            Alert.alert("Could not delete", err.message);
          }
        },
      },
    ]);
  }

  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <View style={styles.box}>
      <Text style={styles.title}>Reviews</Text>
      <View style={styles.row}>
        <Stars value={average} size={20} />
        <Text style={styles.muted}>
          {reviews.length ? `${average.toFixed(1)} / 5 (${reviews.length} ${reviews.length === 1 ? "review" : "reviews"})` : "No reviews yet"}
        </Text>
      </View>
      {error && <Text style={{ color: colors.error, marginTop: 8 }}>{error}</Text>}

      {reviews.map((r) => (
        <View key={r.id} style={styles.review}>
          <View style={styles.row}>
            <Text style={styles.name}>{r.userName}</Text>
            <Stars value={r.rating} size={14} />
            {isAdmin && (
              <Pressable onPress={() => confirmDelete(r)} style={{ marginLeft: "auto" }} hitSlop={8} accessibilityRole="button">
                <Text style={{ color: colors.error }}>Delete</Text>
              </Pressable>
            )}
          </View>
          {!!r.comment && <Text style={styles.comment}>{r.comment}</Text>}
        </View>
      ))}

      {!user ? (
        <Button title="Log in to leave a review" variant="outline" onPress={leaveGuest} style={{ marginTop: 16 }} />
      ) : (
        !isAdmin && (
          <View style={{ marginTop: 20 }}>
            <Text style={[styles.name, { marginBottom: 8 }]}>Your review</Text>
            <Stars value={rating} size={34} onChange={setRating} />
            <View style={{ height: 12 }} />
            <Field label="Comment (optional)" value={comment} onChangeText={setComment} multiline maxLength={500} />
            <Button title="Send my review" onPress={send} loading={sending} />
          </View>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 28, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 18 },
  title: { fontFamily: serif, fontSize: 24, color: colors.ink, marginBottom: 6 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  muted: { color: colors.muted },
  review: { marginTop: 14, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: "#fff" },
  name: { color: colors.ink, fontWeight: "600" },
  comment: { color: colors.muted, marginTop: 6, lineHeight: 20 },
});
