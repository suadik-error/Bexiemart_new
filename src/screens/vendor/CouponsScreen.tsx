import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { VendorButton, VendorHeader, vendorPalette } from "@/components/vendor/VendorUi";
import { useVendorCoupons } from "@/hooks/useVendor";
import type { SettingsStackParamList } from "@/navigation/vendorTypes";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";
import type { Coupon } from "@/types";

function formatCouponDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return `${date.getMonth() + 1}.${date.getDate()}.${String(date.getFullYear()).slice(-2)}`;
}

function CouponTicket({ coupon }: { coupon: Coupon }) {
  const title = coupon.code
    .toLowerCase()
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");

  return (
    <View style={styles.ticketWrap}>
      <View style={styles.ticket}>
        <View style={styles.ticketTop}>
          <Text style={styles.ticketLabel}>Coupon</Text>
          <Text style={styles.validBadge}>Valid Until {formatCouponDate(coupon.expiresAt)}</Text>
        </View>
        <View style={styles.dashLine} />
        <View style={styles.ticketBody}>
          <Ionicons color={vendorPalette.blue} name="gift" size={18} />
          <Text numberOfLines={1} style={styles.ticketTitle}>{title || coupon.code}</Text>
        </View>
        <Text style={styles.ticketCopy}>
          {coupon.discountType === "percentage"
            ? `${coupon.discountAmount}% off your next order`
            : `GHS ${coupon.discountAmount} off your next purchase`}
        </Text>
      </View>
      <View style={styles.ticketCutLeft} />
      <View style={styles.ticketCutRight} />
    </View>
  );
}

export default function CouponsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<SettingsStackParamList>>();
  const couponsQuery = useVendorCoupons();
  const coupons = couponsQuery.data ?? [];

  if (couponsQuery.isLoading && !couponsQuery.data) {
    return <LoadingSpinner fullScreen label="Loading coupons..." variant="light" />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.content}
        data={coupons}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyCopy}>You have not created any coupons</Text>
            <Text style={styles.emptyCopy}>yet. Use them to drive more sales!</Text>
          </View>
        }
        ListFooterComponent={
          coupons.length === 0 ? (
            <VendorButton
              onPress={() => navigation.navigate("AddEditCoupon")}
              style={styles.emptyButton}
              title="Create New Coupon"
            />
          ) : null
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <VendorHeader showBack title="My Coupons" />
            {coupons.length ? (
              <VendorButton
                onPress={() => navigation.navigate("AddEditCoupon")}
                title="Create New Coupon"
              />
            ) : null}
          </View>
        }
        refreshControl={
          <RefreshControl
            onRefresh={() => {
              void couponsQuery.refetch();
            }}
            refreshing={couponsQuery.isRefetching}
            tintColor={vendorPalette.blue}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.couponBlock}>
            <CouponTicket coupon={item} />
            <View style={styles.actions}>
              <TouchableOpacity style={[styles.smallAction, styles.deleteAction]}>
                <Text style={styles.smallActionText}>Delete</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate("AddEditCoupon", { couponId: item.id })}
                style={[styles.smallAction, styles.editAction]}
              >
                <Text style={styles.smallActionText}>Edit</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 120,
    backgroundColor: colors.white,
  },
  header: { gap: spacing.xl, marginBottom: spacing.lg },
  couponBlock: { marginBottom: spacing["2xl"] },
  ticketWrap: { position: "relative" },
  ticket: {
    minHeight: 98,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: vendorPalette.blue,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.white,
  },
  ticketTop: {
    height: 32,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ticketLabel: { ...typePresets.h4, color: vendorPalette.blue },
  validBadge: {
    ...typePresets.caption,
    color: colors.black,
    backgroundColor: vendorPalette.input,
    borderRadius: 4,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
  },
  dashLine: {
    height: 1,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: vendorPalette.blue,
    marginHorizontal: -spacing.lg,
  },
  ticketBody: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.lg,
  },
  ticketTitle: { ...typePresets.h4, color: vendorPalette.text, flex: 1 },
  ticketCopy: { ...typePresets.caption, color: colors.black, marginTop: spacing.xs },
  ticketCutLeft: {
    position: "absolute",
    left: -9,
    top: 40,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: vendorPalette.blue,
    backgroundColor: colors.white,
  },
  ticketCutRight: {
    position: "absolute",
    right: -9,
    top: 40,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: vendorPalette.blue,
    backgroundColor: colors.white,
  },
  actions: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.lg },
  smallAction: {
    minWidth: 58,
    height: 26,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteAction: { backgroundColor: "#222222" },
  editAction: { backgroundColor: vendorPalette.blue },
  smallActionText: { ...typePresets.body, color: colors.white },
  emptyState: {
    flex: 1,
    minHeight: 430,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  emptyCopy: { ...typePresets.bodyLg, color: vendorPalette.muted, textAlign: "center" },
  emptyButton: { marginTop: "auto" },
});
