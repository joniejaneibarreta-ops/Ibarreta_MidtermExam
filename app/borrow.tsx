import { useRouter } from "expo-router";
import { useContext, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { CDContext } from "../context/CDContext";

export default function Borrow() {
  const { cds, borrowCD } = useContext(CDContext);
  const [borrower, setBorrower] = useState("");
  const router = useRouter();

  const handleBorrow = (id: string, title: string) => {
    if (!borrower.trim()) {
      Alert.alert("Required", "Please enter the borrower's name.");
      return;
    }
    borrowCD(id, borrower);
    Alert.alert("Success", `Borrowed ${title}!`);
    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Borrower Full Name</Text>
      <TextInput
        placeholder="e.g. Juan Dela Cruz"
        value={borrower}
        onChangeText={setBorrower}
        style={styles.input}
      />

      <Text style={styles.sectionTitle}>Select a CD</Text>
      <FlatList
        data={cds}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isAvailable = item.copies > 0;
          return (
            <View style={[styles.card, !isAvailable && { opacity: 0.6 }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={isAvailable ? styles.stockOk : styles.stockLow}>
                  {isAvailable ? `${item.copies} available` : "Out of Stock"}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.actionBtn, !isAvailable && styles.disabledBtn]}
                onPress={() => isAvailable && handleBorrow(item.id, item.title)}
              >
                <Text style={styles.btnText}>Borrow</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc", padding: 20 },
  label: { fontSize: 14, fontWeight: "600", color: "#64748b", marginBottom: 8 },
  input: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 20,
    fontSize: 16,
  },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 15 },
  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  cardTitle: { fontSize: 16, fontWeight: "600" },
  stockOk: { color: "#10b981", fontSize: 13, fontWeight: "bold" },
  stockLow: { color: "#ef4444", fontSize: 13, fontWeight: "bold" },
  actionBtn: {
    backgroundColor: "#6366f1",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  disabledBtn: { backgroundColor: "#cbd5e1" },
  btnText: { color: "white", fontWeight: "bold" },
});
