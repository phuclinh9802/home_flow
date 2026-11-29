
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome home</Text>
        <Text style={styles.title}>HomeFlow</Text>
        <Text style={styles.subtitle}>
          Your home. Your finances.
        </Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.cardLabel}>
          Monthly net home cost
        </Text>
        <Text style={styles.amount}>$0.00</Text>
        <Text style={styles.cardDescription}>
          No transactions recorded yet
        </Text>
      </View>

      <View style={styles.metricsRow}>
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Expenses</Text>
          <Text style={styles.metricValue}>$0.00</Text>
        </View>

        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Rental income</Text>
          <Text style={styles.metricValue}>$0.00</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Recent activity</Text>

      <View style={styles.emptyState}>
        <Text style={styles.metricLabel}>
          Your transactions will appear here.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F3",
    paddingHorizontal: 24,
  },
  header: {
    marginTop: 24,
    marginBottom: 28,
  },
  greeting: {
    fontSize: 14,
    color: "#64748B",
  },
  title: {
    fontSize: 36,
    fontWeight: "700",
    color: "#194D3E",
    marginVertical: 4,
  },
  subtitle: {
    fontSize: 15,
    color: "#64748B",
  },
  summaryCard: {
    backgroundColor: "#194D3E",
    borderRadius: 24,
    padding: 24,
  },
  cardLabel: {
    fontSize: 14,
    color: "#C5DFD3",
  },
  amount: {
    fontSize: 42,
    fontWeight: "700",
    color: "#FFFFFF",
    marginVertical: 12,
  },
  cardDescription: {
    fontSize: 13,
    color: "#C5DFD3",
  },
  metricsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  metricCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
  },
  metricLabel: {
    fontSize: 13,
    color: "#64748B",
  },
  metricValue: {
    fontSize: 22,
    fontWeight: "600",
    color: "#194D3E",
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#194D3E",
    marginTop: 32,
    marginBottom: 12,
  },
  emptyState: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
  },
});
