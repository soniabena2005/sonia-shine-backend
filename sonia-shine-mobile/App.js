import { Text, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { CartProvider } from "./src/context/CartContext";
import { colors, serif } from "./src/theme";
import { AccountButton, CartButton, Loading } from "./src/components/ui";
import LoginScreen from "./src/screens/LoginScreen";
import ProductsScreen from "./src/screens/ProductsScreen";
import ProductDetailsScreen from "./src/screens/ProductDetailsScreen";
import CartScreen from "./src/screens/CartScreen";
import CheckoutScreen from "./src/screens/CheckoutScreen";
import OrdersScreen from "./src/screens/OrdersScreen";
import ProductFormScreen from "./src/screens/ProductFormScreen";

const Stack = createNativeStackNavigator();

function Navigation() {
  const { user, isAdmin, guest, loading } = useAuth();

  if (loading) return <Loading label="Starting..." />;

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.white },
          headerShadowVisible: false,
          headerTintColor: colors.goldDark,
          headerTitleStyle: { fontFamily: serif, fontSize: 22, color: colors.goldDark },
          contentStyle: { backgroundColor: colors.white },
        }}
      >
        {user || guest ? (
          <>
            <Stack.Screen
              name="Products"
              component={ProductsScreen}
              options={({ navigation }) => ({
                title: "",
                headerLeft: () => <Text style={{ fontFamily: serif, fontSize: 24, fontWeight: "700", color: colors.goldDark }}>Sonia Shine</Text>,
                headerRight: () => (
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <CartButton onPress={() => navigation.navigate("Cart")} />
                    <AccountButton />
                  </View>
                ),
              })}
            />
            <Stack.Screen
              name="ProductDetails"
              component={ProductDetailsScreen}
              options={({ navigation }) => ({
                title: "Product",
                headerRight: () => <CartButton onPress={() => navigation.navigate("Cart")} />,
              })}
            />
            <Stack.Screen name="Cart" component={CartScreen} options={{ title: "Your cart" }} />
            <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: "Delivery" }} />
            <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: isAdmin ? "Orders board" : "My orders" }} />
            <Stack.Screen name="ProductForm" component={ProductFormScreen} options={({ route }) => ({ title: route.params?.product ? "Edit product" : "Add product" })} />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <StatusBar style="dark" />
          <Navigation />
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
