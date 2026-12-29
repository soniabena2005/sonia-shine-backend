import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, serif } from "../theme";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { login, register, continueAsGuest } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";
  const update = (field) => (text) => setForm((f) => ({ ...f, [field]: text }));

  function switchMode() {
    setMode(isRegister ? "login" : "register");
    setErrors({});
    setApiError(null);
    setNotice(null);
  }

  function validate() {
    const found = {};
    if (isRegister && form.name.trim().length < 2) found.name = "Enter your name (at least 2 characters).";
    if (!EMAIL_RE.test(form.email.trim())) found.email = "Enter a valid email address.";
    if (form.password.length < 6) found.password = "The password needs at least 6 characters.";
    return found;
  }

  async function handleSubmit() {
    const found = validate();
    setErrors(found);
    setApiError(null);
    setNotice(null);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      if (isRegister) {
        await register(form.name.trim(), form.email.trim(), form.password);
        setMode("login");
        setNotice("Account created. You can log in now.");
      } else {
        await login(form.email.trim(), form.password);
      }
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.logo}>Sonia Shine</Text>
        <Text style={styles.tagline}>Gold-finish stainless steel accessories</Text>

        <Text style={styles.title}>{isRegister ? "Create your account" : "Welcome back"}</Text>

        {notice && <Text style={styles.notice}>{notice}</Text>}
        {apiError && <Text style={styles.alert}>{apiError}</Text>}

        {isRegister && (
          <View style={styles.field}>
            <Text style={styles.label}>Full name</Text>
            <TextInput style={styles.input} value={form.name} onChangeText={update("name")} autoComplete="name" textContentType="name" />
            {errors.name && <Text style={styles.error}>{errors.name}</Text>}
          </View>
        )}

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={form.email}
            onChangeText={update("email")}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
          />
          {errors.email && <Text style={styles.error}>{errors.email}</Text>}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={form.password}
            onChangeText={update("password")}
            secureTextEntry
            autoCapitalize="none"
            autoComplete={isRegister ? "new-password" : "current-password"}
          />
          {errors.password && <Text style={styles.error}>{errors.password}</Text>}
        </View>

        <Button title={isRegister ? "Create my account" : "Log in"} onPress={handleSubmit} loading={loading} style={{ marginTop: 8 }} />

        <Pressable onPress={switchMode} style={styles.linkRow} accessibilityRole="button">
          <Text style={styles.muted}>
            {isRegister ? "Already have an account? " : "New here? "}
            <Text style={styles.link}>{isRegister ? "Log in" : "Create an account"}</Text>
          </Text>
        </Pressable>

        <Button title="Continue as a guest" variant="outline" onPress={continueAsGuest} style={{ marginTop: 8 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.white },
  container: { paddingHorizontal: 24 },
  logo: { fontFamily: serif, fontSize: 40, fontWeight: "700", color: colors.goldDark, textAlign: "center" },
  tagline: { color: colors.muted, textAlign: "center", marginTop: 4, marginBottom: 32 },
  title: { fontFamily: serif, fontSize: 28, color: colors.ink, marginBottom: 16 },
  field: { marginBottom: 14 },
  label: { color: colors.ink, fontSize: 14, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: colors.ink, backgroundColor: "#fff" },
  error: { color: colors.error, fontSize: 13, marginTop: 4 },
  alert: { backgroundColor: colors.errorBg, color: colors.error, borderRadius: 8, padding: 12, marginBottom: 14, overflow: "hidden" },
  notice: { color: colors.goldDark, marginBottom: 14, fontSize: 15 },
  linkRow: { alignItems: "center", paddingVertical: 16 },
  muted: { color: colors.muted },
  link: { color: colors.goldDark, fontWeight: "600" },
});
