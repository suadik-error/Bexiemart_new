import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  SuccessDialog,
  VendorButton,
  VendorHeader,
  VendorInput,
  VendorSearchBar,
  VendorSelectBox,
  vendorPalette,
} from "@/components/vendor/VendorUi";
import { useVendorEarnings, useWithdraw } from "@/hooks/useVendor";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";
import { formatCurrency, formatDate } from "@/utils/format";

export function RequestWithdrawalScreen() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [destination, setDestination] = useState("");
  const withdrawMutation = useWithdraw();

  const submitWithdrawal = async () => {
    await withdrawMutation.mutateAsync({
      amount: Number(amount),
      destination: destination.trim(),
    });
    setAmount("");
    setDestination("");
    setSuccessOpen(true);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader
          right={<Ionicons color={vendorPalette.text} name="notifications-outline" size={24} />}
          showBack
          title="Request Withdrawal"
        />
        <VendorInput
          keyboardType="numeric"
          onChangeText={setAmount}
          placeholder="Enter Amount to Withdrawal"
          value={amount}
        />
        <VendorSelectBox
          onPress={() => setSheetOpen(true)}
          placeholder="Choose Withdrawal Method"
          value={destination || undefined}
        />
        <View style={styles.spacer} />
        <VendorButton
          disabled={withdrawMutation.isPending}
          onPress={() => {
            void submitWithdrawal();
          }}
          title="Submit Withdrawal"
        />
      </ScrollView>

      <Modal animationType="slide" transparent visible={sheetOpen}>
        <Pressable onPress={() => setSheetOpen(false)} style={styles.modalBackdrop}>
          <Pressable style={styles.sheet}>
            <Text style={styles.sheetTitle}>Payment Methods</Text>
            <TouchableOpacity
              onPress={() => {
                setDestination("Mobile Money");
                setSheetOpen(false);
              }}
              style={styles.momoRow}
            >
              <View style={styles.momoLogo} />
              <Text style={styles.momoText}>Mobile Money</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
      <SuccessDialog
        message="Withdrawals processed within 24-48 hours"
        onClose={() => setSuccessOpen(false)}
        visible={successOpen}
      />
    </SafeAreaView>
  );
}

export function RecentEarningsScreen() {
  const [query, setQuery] = useState("");
  const earningsQuery = useVendorEarnings();
  const rows = (earningsQuery.data?.transactions ?? []).filter((row) =>
    [row.id, row.description ?? "", row.orderRef ?? ""]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader
          right={<Ionicons color={vendorPalette.text} name="notifications-outline" size={24} />}
          showBack
        />
        <VendorSearchBar
          onChangeText={setQuery}
          placeholder="Search"
          rightIcon="options-outline"
          value={query}
        />
        <Text style={styles.title}>Recent Earnings</Text>
        {rows.length === 0 ? <Text style={styles.emptyText}>No recent earnings</Text> : null}
        {rows.map((row) => (
          <View key={row.id} style={styles.earningRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowId}>{row.id}</Text>
              <Text style={styles.rowAmount}>{formatCurrency(row.amount)}</Text>
              <Text style={styles.rowItems}>{row.description ?? row.orderRef ?? "Transaction"}</Text>
              <Text style={styles.dateChip}>{formatDate(row.date)}</Text>
            </View>
            <View
              style={[
                styles.statusPill,
                { backgroundColor: row.type === "credit" ? vendorPalette.success : vendorPalette.warning },
              ]}
            >
              <Text style={styles.statusText}>{row.type === "credit" ? "Paid" : "Pending"}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export function WithdrawalHistoryScreen() {
  const [query, setQuery] = useState("");
  const earningsQuery = useVendorEarnings();
  const rows = (earningsQuery.data?.transactions ?? [])
    .filter((row) => row.type === "debit")
    .filter((row) =>
      [row.id, row.description ?? "", row.orderRef ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader
          right={<Ionicons color={vendorPalette.text} name="notifications-outline" size={24} />}
          showBack
        />
        <VendorSearchBar
          onChangeText={setQuery}
          placeholder="Search"
          rightIcon="options-outline"
          value={query}
        />
        <Text style={styles.title}>Withdrawal History</Text>
        {rows.length === 0 ? <Text style={styles.emptyText}>No withdrawal history</Text> : null}
        {rows.map((item) => (
          <View key={item.id} style={styles.withdrawalRow}>
            <Text style={styles.historyText}><Text style={styles.historyStrong}>Withdrawal ID:</Text> {item.id}</Text>
            <Text style={styles.historyText}><Text style={styles.historyStrong}>Amount:</Text> {formatCurrency(item.amount)}</Text>
            <Text style={styles.historyText}><Text style={styles.historyStrong}>Date:</Text> {formatDate(item.date)}</Text>
            <Text style={styles.historyText}><Text style={styles.historyStrong}>Note:</Text> {item.description ?? item.orderRef ?? "Withdrawal"}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 100,
    backgroundColor: colors.white,
  },
  spacer: {
    flex: 1,
    minHeight: 430,
  },
  title: {
    ...typePresets.h1,
    color: vendorPalette.text,
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  earningRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: vendorPalette.divider,
    paddingBottom: spacing.lg,
    marginBottom: spacing.md,
  },
  rowId: {
    ...typePresets.label,
    color: vendorPalette.text,
  },
  rowAmount: {
    ...typePresets.h5,
    color: vendorPalette.text,
    marginTop: spacing.sm,
  },
  rowItems: {
    ...typePresets.caption,
    color: vendorPalette.text,
    marginTop: spacing.sm,
  },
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
  },
  statusText: {
    ...typePresets.caption,
    color: colors.black,
  },
  withdrawalRow: {
    borderBottomWidth: 1,
    borderBottomColor: vendorPalette.divider,
    paddingBottom: spacing.md,
    marginBottom: spacing.md,
  },
  historyText: {
    ...typePresets.bodyLg,
    color: vendorPalette.muted,
    lineHeight: 22,
  },
  historyStrong: {
    color: colors.black,
  },
  emptyText: {
    ...typePresets.body,
    color: vendorPalette.muted,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  sheet: {
    minHeight: 334,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    backgroundColor: colors.white,
    padding: spacing.xl,
  },
  sheetTitle: {
    ...typePresets.h3,
    color: colors.black,
    marginBottom: spacing["2xl"],
  },
  creditCard: {
    width: 280,
    height: 154,
    alignSelf: "center",
    borderRadius: 8,
    backgroundColor: "#DDF0FB",
    padding: spacing.lg,
  },
  cardCircles: {
    flexDirection: "row",
  },
  cardCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  cardGear: {
    position: "absolute",
    right: spacing.xl,
    top: spacing.xl,
  },
  cardDigits: {
    fontFamily: "Nunito_700Bold",
    letterSpacing: 5,
    color: vendorPalette.text,
    marginTop: spacing["3xl"],
  },
  cardName: {
    fontFamily: "Nunito_500Medium",
    fontSize: 10,
    letterSpacing: 2,
    color: vendorPalette.text,
    marginTop: spacing.md,
  },
  cardDate: {
    position: "absolute",
    right: spacing.xl,
    bottom: spacing["2xl"],
    ...typePresets.caption,
    color: vendorPalette.text,
  },
  momoRow: {
    height: 52,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: vendorPalette.border,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing["2xl"],
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  momoLogo: {
    width: 28,
    height: 14,
    backgroundColor: "#E6462E",
  },
  momoText: {
    ...typePresets.label,
    color: colors.black,
  },
});
