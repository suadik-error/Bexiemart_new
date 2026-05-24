import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { VendorButton, vendorPalette } from "@/components/vendor/VendorUi";
import { useVendorEarnings } from "@/hooks/useVendor";
import type { EarningsStackParamList } from "@/navigation/vendorTypes";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";
import { formatCurrency, formatDate } from "@/utils/format";

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

function SectionHeader({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <TouchableOpacity activeOpacity={0.82} onPress={onPress} style={styles.seeAll}>
        <Text style={styles.seeAllText}>See All</Text>
        <View style={styles.arrowCircle}>
          <Ionicons color={colors.white} name="arrow-forward" size={22} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

export default function EarningsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<EarningsStackParamList>>();
  const earningsQuery = useVendorEarnings();
  const earnings = earningsQuery.data;
  const transactions = earnings?.transactions ?? [];
  const available = earnings?.availableBalance ?? Math.max((earnings?.totalAmount ?? 0) - (earnings?.pendingCommission ?? 0), 0);
  const recentRows = transactions.slice(0, 2);
  const withdrawalRows = transactions
    .filter((transaction) => transaction.type === "debit")
    .slice(0, 2);

  if (earningsQuery.isLoading && !earnings) {
    return <LoadingSpinner fullScreen label="Loading earnings..." variant="light" />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              void earningsQuery.refetch();
            }}
            refreshing={earningsQuery.isRefetching}
            tintColor={vendorPalette.blue}
          />
        }
      >
        <Text style={styles.title}>Earnings</Text>
        <View style={styles.summaryGrid}>
          <SummaryCard label="Total Earnings" value={formatCurrency(earnings?.totalAmount ?? 0)} />
          <SummaryCard label="This Month's Earnings" value={formatCurrency(0)} />
          <SummaryCard label="Pending Balance" value={formatCurrency(earnings?.pendingCommission ?? 0)} />
          <SummaryCard label="Available Balance" value={formatCurrency(available)} />
        </View>

        <VendorButton
          onPress={() => navigation.navigate("RequestWithdrawal")}
          style={styles.withdrawButton}
          title="Request Withdrawal"
        />

        <SectionHeader onPress={() => navigation.navigate("RecentEarnings")} title="Recent Earnings" />
        {recentRows.length === 0 ? <Text style={styles.emptyText}>No recent earnings</Text> : null}
        {recentRows.map((row, index) => {
          const paid = row.type === "credit";
          return (
            <View key={`${row.id}-${index}`} style={styles.earningRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowId}>{row.id}</Text>
                <Text style={styles.amount}>{formatCurrency(row.amount)}</Text>
                <Text style={styles.items}>{row.description ?? row.orderRef ?? "Transaction"}</Text>
                <Text style={styles.dateChip}>{formatDate(row.date, { month: "long", day: "2-digit", year: "numeric" })}</Text>
              </View>
              <View style={[styles.statusPill, { backgroundColor: paid ? vendorPalette.success : vendorPalette.warning }]}>
                <Text style={styles.statusText}>{paid ? "Paid" : "Pending"}</Text>
              </View>
            </View>
          );
        })}

        <SectionHeader onPress={() => navigation.navigate("WithdrawalHistory")} title="Withdrawal History" />
        {withdrawalRows.length === 0 ? <Text style={styles.emptyText}>No withdrawal history</Text> : null}
        {withdrawalRows.map((row) => (
          <View key={row.id} style={styles.historyRow}>
            <Text style={styles.historyText}><Text style={styles.historyStrong}>Withdrawal ID:</Text> {row.id}</Text>
            <Text style={styles.historyText}><Text style={styles.historyStrong}>Amount:</Text> {formatCurrency(row.amount)}</Text>
            <Text style={styles.historyText}><Text style={styles.historyStrong}>Date:</Text> {formatDate(row.date)}</Text>
            <Text style={styles.historyText}><Text style={styles.historyStrong}>Note:</Text> {row.description ?? row.orderRef ?? "Withdrawal"}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing["4xl"],
    paddingBottom: 120,
    backgroundColor: colors.white,
  },
  title: { ...typePresets.h1, color: vendorPalette.text, marginBottom: spacing.xl },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.lg,
  },
  summaryCard: {
    width: "47%",
    minHeight: 74,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DDF0FB",
  },
  summaryLabel: { ...typePresets.body, color: vendorPalette.text, textAlign: "center" },
  summaryValue: { ...typePresets.h3, color: vendorPalette.text, marginTop: spacing.xs },
  withdrawButton: { marginTop: spacing["2xl"], marginBottom: spacing.xl },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  sectionTitle: { ...typePresets.h2, color: colors.black },
  seeAll: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  seeAllText: { ...typePresets.label, color: colors.black },
  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: vendorPalette.blue,
  },
  earningRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: vendorPalette.divider,
    paddingVertical: spacing.md,
  },
  rowId: { ...typePresets.label, color: vendorPalette.text },
  amount: { ...typePresets.h5, color: vendorPalette.text, marginTop: spacing.xs },
  items: { ...typePresets.caption, color: colors.black, marginTop: spacing.xs },
  dateChip: {
    ...typePresets.caption,
    alignSelf: "flex-start",
    color: vendorPalette.text,
    backgroundColor: vendorPalette.input,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
  },
  statusPill: {
    width: 104,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xs,
  },
  statusText: { ...typePresets.caption, color: colors.black },
  historyRow: {
    borderBottomWidth: 1,
    borderBottomColor: vendorPalette.divider,
    paddingVertical: spacing.md,
  },
  historyText: { ...typePresets.bodyLg, color: vendorPalette.muted, lineHeight: 23 },
  historyStrong: { color: colors.black },
  emptyText: {
    ...typePresets.body,
    color: vendorPalette.muted,
    marginBottom: spacing.md,
  },
});
