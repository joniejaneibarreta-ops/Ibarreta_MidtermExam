import { useRouter } from "expo-router";
import { useContext } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { CDContext } from "../context/CDContext";

export default function Return() {
  const { borrowed, returnCD } = useContext(CDContext);
  const router = useRouter();

  const handleReturn = (id: string) => {
    const penalty = returnCD(id);
    Alert.alert(
      "Returned",
      penalty > 0
        ? `CD Returned. Total Penalty: PHP ${penalty}`
        : "Returned on time. No penalty!",
      [{ text: "OK", onPress: () => router.back() }],
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Tap to Return CD</Text>
      {borrowed.length === 0 ? (
        <Text style={styles.empty}>No active loans to return.</Text>
      ) : (
        <FlatList
          data={borrowed}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const now = new Date();
            const due = new Date(item.dueDate);
            const borrowDate = new Date(item.borrowDate);
            const isOverdue = now > due;

            let penalty = 0;
            if (isOverdue) {
              const diffMinutes = Math.ceil(
                (now.getTime() - due.getTime()) / (1000 * 60),
              );
              penalty = diffMinutes * 2;
            }

            return (
              <View style={[styles.card, isOverdue && styles.overdueCard]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardSub}>👤 {item.borrower}</Text>

                  <Text style={styles.dateText}>
                    Borrowed:{" "}
                    {borrowDate.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>

                  <Text
                    style={[
                      styles.dateText,
                      isOverdue && { color: "#ef4444", fontWeight: "bold" },
                    ]}
                  >
                    Due:{" "}
                    {due.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>

                  {isOverdue && (
                    <Text style={styles.overdueLabel}>⛔ OVERDUE</Text>
                  )}
                </View>

                <View style={styles.actionColumn}>
                  {penalty > 0 && (
                    <View style={styles.penaltyBadge}>
                      <Text style={styles.penaltyText}>PHP {penalty}</Text>
                    </View>
                  )}
                  <TouchableOpacity
                    style={[
                      styles.returnBtn,
                      { marginTop: penalty > 0 ? 8 : 0 },
                    ]}
                    onPress={() => handleReturn(item.id)}
                  >
                    <Text style={styles.btnText}>Return</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc", padding: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#1e293b",
  },
  card: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  overdueCard: {
    borderRightWidth: 5,
    borderRightColor: "#ef4444",
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#1e293b" },
  cardSub: { color: "#64748b", fontSize: 13, marginVertical: 2 },
  dateText: { fontSize: 12, color: "#94a3b8", marginTop: 2 },
  overdueLabel: {
    color: "#ef4444",
    fontWeight: "bold",
    marginTop: 4,
    fontSize: 12,
  },
  actionColumn: {
    alignItems: "flex-end",
    justifyContent: "center",
    marginLeft: 10,
  },
  returnBtn: {
    backgroundColor: "#f59e0b",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  btnText: { color: "white", fontWeight: "bold", fontSize: 14 },
  penaltyBadge: {
    backgroundColor: "#fee2e2",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  penaltyText: { color: "#ef4444", fontWeight: "bold", fontSize: 12 },
  empty: { textAlign: "center", color: "#94a3b8", marginTop: 40, fontSize: 16 },
});
