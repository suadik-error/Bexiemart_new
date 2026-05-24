import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

import {
  RadioMark,
  VendorButton,
  VendorHeader,
  VendorInput,
  VendorSelectBox,
  VendorToggle,
  vendorPalette,
} from "@/components/vendor/VendorUi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useCreateCoupon, useUpdateCoupon, useVendorCoupon } from "@/hooks/useVendor";
import type { SettingsStackParamList } from "@/navigation/vendorTypes";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";
import { formatCurrency } from "@/utils/format";

type CouponDiscountType = "percentage" | "fixed";

const couponSchema = z.object({
  code: z.string().trim().min(3),
  discountType: z.enum(["percentage", "fixed"]),
  discountAmount: z.number().positive(),
  expiresAt: z.string().min(3),
});

function toDateInput(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getMonth() + 1}.${date.getDate()}.${String(date.getFullYear()).slice(-2)}`;
}

function toExpiryIso(value: string) {
  const parts = value.split(/[./-]/).map(Number);
  if (parts.length < 3 || parts.some((part) => Number.isNaN(part))) {
    return null;
  }
  const [month, day, year] = parts;
  return new Date(year < 100 ? 2000 + year : year, month - 1, day, 23, 59, 59).toISOString();
}

export default function AddEditCouponScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<SettingsStackParamList>>();
  const route = useRoute();
  const couponId = (route.params as { couponId?: string } | undefined)?.couponId;
  const isEditMode = Boolean(couponId);
  const couponQuery = useVendorCoupon(couponId);
  const createMutation = useCreateCoupon();
  const updateMutation = useUpdateCoupon();

  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<CouponDiscountType>("percentage");
  const [discountAmount, setDiscountAmount] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [description, setDescription] = useState("");
  const [firstPurchaseOnly, setFirstPurchaseOnly] = useState(true);
  const [typeSheetOpen, setTypeSheetOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const coupon = couponQuery.data;
    if (!coupon || hydrated) return;
    setHydrated(true);
    setTitle(coupon.code);
    setCode(coupon.code);
    setDiscountType(coupon.discountType);
    setDiscountAmount(String(coupon.discountAmount));
    setExpiryDate(toDateInput(coupon.expiresAt));
    setUsageLimit("5");
    setDescription(
      coupon.discountType === "percentage"
        ? `${coupon.discountAmount}% off of your next order`
        : `${formatCurrency(coupon.discountAmount)} off of your next order`,
    );
  }, [couponQuery.data, hydrated]);

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const submit = async () => {
    const amount = Number(discountAmount || "5");
    const parsed = couponSchema.safeParse({
      code: code || title,
      discountType,
      discountAmount: amount,
      expiresAt: expiryDate,
    });
    if (!parsed.success) {
      Alert.alert("Missing details", "Fill in the coupon title, code, discount and expiry date.");
      return;
    }

    const expiresAt = toExpiryIso(expiryDate);
    if (!expiresAt) {
      Alert.alert("Invalid date", "Enter a valid expiry date.");
      return;
    }

    const payload = {
      code: (code || title).trim().toUpperCase().replace(/\s+/g, ""),
      discountType,
      discountAmount: amount,
      expiresAt,
    };

    try {
      if (isEditMode && couponId) {
        await updateMutation.mutateAsync({ id: couponId, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert("Unable to save", error instanceof Error ? error.message : "Please try again.");
    }
  };

  if (isEditMode && couponQuery.isLoading && !couponQuery.data) {
    return <LoadingSpinner fullScreen label="Loading coupon..." variant="light" />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader showBack title={isEditMode ? "Edit Coupon" : "Create Coupon"} />
        <VendorInput onChangeText={setTitle} placeholder="Coupon Title" value={title} />
        <VendorInput onChangeText={(value) => setCode(value.toUpperCase())} placeholder="Coupon Code" value={code} />
        <VendorSelectBox
          onPress={() => setTypeSheetOpen(true)}
          placeholder="Discount Type"
          value={discountType === "percentage" ? "Percentage" : "Fixed Amount"}
        />
        <View style={styles.twoCol}>
          <VendorInput
            label="Valid Until"
            onChangeText={setExpiryDate}
            placeholder="MM.DD.YY"
            style={styles.col}
            value={expiryDate}
          />
          <VendorInput
            keyboardType="numeric"
            label="Usage Limit"
            onChangeText={setUsageLimit}
            placeholder="5"
            style={styles.col}
            value={usageLimit}
          />
        </View>
        <VendorInput onChangeText={setDescription} placeholder="Description" value={description} />
        <View style={styles.toggleRow}>
          <Text style={styles.toggleText}>First Purchase Only</Text>
          <VendorToggle onValueChange={setFirstPurchaseOnly} value={firstPurchaseOnly} />
        </View>
        <View style={styles.spacer} />
        <VendorButton
          disabled={isSubmitting}
          onPress={() => {
            void submit();
          }}
          title={isEditMode ? "Save Changes" : "Create Coupon"}
        />
      </ScrollView>
      <Modal animationType="fade" transparent visible={typeSheetOpen}>
        <Pressable onPress={() => setTypeSheetOpen(false)} style={styles.overlay}>
          <Pressable style={styles.typeSheet}>
            {[
              ["percentage", "Percentage"],
              ["fixed", "Fixed Amount"],
            ].map(([value, label]) => {
              const active = discountType === value;
              return (
                <TouchableOpacity
                  key={value}
                  onPress={() => {
                    setDiscountType(value as CouponDiscountType);
                    setTypeSheetOpen(false);
                  }}
                  style={styles.typeRow}
                >
                  <Text style={styles.typeLabel}>{label}</Text>
                  <RadioMark active={active} />
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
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
    gap: spacing.md,
    backgroundColor: colors.white,
  },
  twoCol: { flexDirection: "row", gap: spacing["2xl"] },
  col: { flex: 1 },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.sm,
  },
  toggleText: { ...typePresets.h5, color: colors.black },
  spacer: { flex: 1, minHeight: 104 },
  overlay: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing["2xl"],
    backgroundColor: "rgba(0,0,0,0.08)",
  },
  typeSheet: {
    alignSelf: "flex-start",
    width: 248,
    backgroundColor: colors.white,
    paddingVertical: spacing.md,
  },
  typeRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
  },
  typeLabel: { ...typePresets.label, color: vendorPalette.text },
});
