import { Pressable, Text, View } from "react-native";
import { colors } from "../theme";

export default function Stars({ value, size = 16, onChange }) {
  return (
    <View style={{ flexDirection: "row", gap: onChange ? 8 : 1 }} accessibilityLabel={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Pressable key={n} disabled={!onChange} onPress={() => onChange(n)} accessibilityLabel={`${n} stars`}>
          <Text style={{ fontSize: size, color: n <= Math.round(value) ? colors.gold : colors.line }}>★</Text>
        </Pressable>
      ))}
    </View>
  );
}
