import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ScreenPlaceholderProps = {
  title: string;
  description: string;
};

export function ScreenPlaceholder({
  title,
  description,
}: ScreenPlaceholderProps) {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#F4F6F3",
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: "#194D3E",
    marginTop: 24,
  },
  description: {
    fontSize: 15,
    color: "#64748B",
    marginTop: 8,
  },
});