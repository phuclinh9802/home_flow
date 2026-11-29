
import { StyleSheet, Text, View } from "react-native";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.brand}>HomeFlow</Text>

      <Text style={styles.subtitle}>
        Your home. Your finances.
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>
          Monthly home expenses
        </Text>

        <Text style={styles.amount}>$0.00</Text>

        <Text style={styles.description}>
          Your financial journey starts here.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F3",
    padding: 24,
    justifyContent: "center",
  },
  brand: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#194D3E",
  },
  subtitle: {
    fontSize: 16,
    color: "#64748B",
    marginTop: 8,
    marginBottom: 32,
  },
  card: {
    backgroundColor: "#194D3E",
    padding: 24,
    borderRadius: 20,
  },
  label: {
    fontSize: 14,
    color: "#C5DFD3",
  },
  amount: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginVertical: 12,
  },
  description: {
    fontSize: 14,
    color: "#C5DFD3",
  },
});
