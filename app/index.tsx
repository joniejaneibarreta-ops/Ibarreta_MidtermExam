import { useRouter } from "expo-router";
import { useContext, useEffect, useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { CDContext } from "../context/CDContext";

export default function Home() {
  const { cds, borrowed, totalIncome, totalBorrowed } = useContext(CDContext);
  const router = useRouter();

  //Timer update pag 10 secs na
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 10000);
    return () => clearInterval(interval);
  }, []);

  const renderStat = (label: string, value: string | number, color: string) => (
    <View style={[styles.statBox, { borderLeftColor: color }]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.statsRow}>
        {renderStat("Total Borrowed", totalBorrowed, "#6366f1")}
        {renderStat("Total Income", `₱${totalIncome}`, "#10b981")}
      </View>

      <View style={styles.navRow}>
        <TouchableOpacity
          style={styles.mainBtn}
          onPress={() => router.push("/borrow")}
        >
          <Text style={styles.btnText}>Borrow a CD</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.mainBtn, { backgroundColor: "#f59e0b" }]}
          onPress={() => router.push("/return")}
        >
          <Text style={styles.btnText}>Return a CD</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>💿 Available Inventory</Text>
      <FlatList
        scrollEnabled={false}
        data={cds}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSub}>{item.artist}</Text>
            </View>
            <View
              style={[
                styles.badge,
                { backgroundColor: item.copies > 0 ? "#dcfce7" : "#fee2e2" },
              ]}
            >
              <Text
                style={{
                  color: item.copies > 0 ? "#166534" : "#991b1b",
                  fontWeight: "bold",
                }}
              >
                {item.copies} Left
              </Text>
            </View>
          </View>
        )}
      />

      <Text style={styles.sectionTitle}>⏳ Currently Borrowed</Text>
      {borrowed.length === 0 ? (
        <Text style={styles.emptyText}>No active loans.</Text>
      ) : (
        <FlatList
          scrollEnabled={false}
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
                  <Text style={styles.cardSub}>Borrower: {item.borrower}</Text>
                  <Text style={styles.dateText}>
                    Borrowed: {borrowDate.toLocaleDateString()}{" "}
                    {borrowDate.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                  <Text
                    style={[styles.dateText, isOverdue && { color: "#ef4444" }]}
                  >
                    Due: {due.toLocaleTimeString()}
                  </Text>
                  {isOverdue && (
                    <Text
                      style={{
                        color: "#ef4444",
                        fontWeight: "bold",
                        marginTop: 4,
                      }}
                    >
                      ⛔ OVERDUE
                    </Text>
                  )}
                </View>
                {penalty > 0 && (
                  <View style={styles.penaltyBadge}>
                    <Text style={styles.penaltyText}>PHP {penalty}</Text>
                  </View>
                )}
              </View>
            );
          }}
        />
      )}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc", padding: 16 },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    marginTop: 10,
  },
  statBox: {
    flex: 0.48,
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    borderLeftWidth: 5,
    elevation: 2,
  },
  statLabel: { fontSize: 12, color: "#64748b", fontWeight: "bold" },
  statValue: { fontSize: 18, fontWeight: "800", marginTop: 4 },
  navRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 25,
  },
  mainBtn: {
    flex: 0.48,
    backgroundColor: "#6366f1",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  btnText: { color: "white", fontWeight: "bold" },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 12,
    marginTop: 10,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 1,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: "#1e293b" },
  cardSub: { fontSize: 14, color: "#64748b" },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  overdueCard: { borderRightWidth: 5, borderRightColor: "#ef4444" },
  dateText: { fontSize: 12, marginTop: 4, color: "#64748b" },
  penaltyBadge: { backgroundColor: "#fee2e2", padding: 8, borderRadius: 8 },
  penaltyText: { color: "#ef4444", fontWeight: "bold", fontSize: 12 },
  emptyText: { color: "#94a3b8", textAlign: "center", marginTop: 10 },
});
