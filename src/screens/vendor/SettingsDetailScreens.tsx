import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  SuccessDialog,
  VendorButton,
  VendorHeader,
  VendorInput,
  VendorToggle,
  vendorPalette,
} from "@/components/vendor/VendorUi";
import { useAuthStore } from "@/stores/authStore";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";

function StaticTextScreen({ heading }: { heading: string }) {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader showBack title="Settings" subtitle={heading} />
        <Text style={styles.paragraph}>
          If you need help or you have any questions, feel free to contact me by email.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

export function ProfileSettingsScreen() {
  const user = useAuthStore((state) => state.user);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader showBack title="Profile Settings" subtitle="Your Profile" />
        <View style={styles.avatarWrap}>
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={styles.avatar}>
              <Ionicons color="#CFCFCF" name="person-outline" size={42} />
            </View>
          )}
          <View style={styles.editBadge}>
            <Ionicons color={colors.white} name="pencil" size={18} />
          </View>
        </View>
        <VendorInput onChangeText={() => undefined} placeholder="Name" value={user?.name ?? ""} />
        <VendorInput onChangeText={() => undefined} placeholder="Email" value={user?.email ?? ""} />
        <VendorInput secureTextEntry onChangeText={() => undefined} placeholder="Password" value="" />
        <VendorInput onChangeText={() => undefined} placeholder="Phone Number" value={user?.phone ?? ""} />
        <View style={styles.spacer} />
        <VendorButton onPress={() => undefined} title="Save Changes" />
      </ScrollView>
    </SafeAreaView>
  );
}

export function ChangePasswordScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader showBack title="Change Password" />
        <View style={{ height: 20 }} />
        <VendorInput secureTextEntry onChangeText={() => undefined} placeholder="Current Password" value="" />
        <VendorInput onChangeText={() => undefined} placeholder="New Password" value="" />
        <VendorInput onChangeText={() => undefined} placeholder="Confirm Password" value="" />
        <View style={styles.spacer} />
        <VendorButton onPress={() => undefined} title="Update Password" />
      </ScrollView>
    </SafeAreaView>
  );
}

export function ShopInformationScreen() {
  const [range, setRange] = useState(4);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader showBack title="Shop Information" />
        <View style={styles.uploadBox}>
          <Ionicons color="#CFCFCF" name="cloud-upload-outline" size={18} />
          <Text style={styles.uploadText}>Upload Logo</Text>
        </View>
        {["Name of Shop", "Shop Description", "Location", "Phone Number", "WhatsApp Number"].map((placeholder, index) => (
          <VendorInput
            key={placeholder}
            multiline={index === 1}
            onChangeText={() => undefined}
            placeholder={placeholder}
            value=""
          />
        ))}
        <Text style={styles.formTitle}>Set your delivery coverage</Text>
        <Text style={styles.coverageSub}>Maximum radius</Text>
        <Text style={styles.rangeValue}>{range} km</Text>
        <View style={styles.sliderTrack}>
          <View style={[styles.sliderActive, { width: `${((range - 2) / 3) * 100}%` }]} />
          <TouchableOpacity
            onPress={() => setRange((current) => (current === 5 ? 2 : current + 1))}
            style={[styles.sliderThumb, { left: `${((range - 2) / 3) * 100}%` }]}
          />
        </View>
        <View style={styles.rangeLabels}>
          <Text style={styles.coverageSub}>2 km</Text>
          <Text style={styles.coverageSub}>5 km</Text>
        </View>
        <Text style={styles.coverageSub}>Only customers within this range can order from you.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

export function PaymentMethodsScreen() {
  const [sheet, setSheet] = useState<"add-card" | "add-momo" | "edit-card" | "edit-momo" | null>(null);
  const [success, setSuccess] = useState("");

  const closeSuccess = (message: string) => {
    setSheet(null);
    setSuccess(message);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader showBack title="Settings" subtitle="Payment Methods" />
        <View style={styles.paymentRow}>
          <View style={styles.paymentEmptyCard}>
            <Text style={styles.paymentEmptyText}>No saved card</Text>
          </View>
          <TouchableOpacity onPress={() => setSheet("add-card")} style={styles.addPayment}>
            <Ionicons color={colors.white} name="add" size={24} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => setSheet("add-momo")} style={styles.momoRow}>
          <View style={styles.momoLogo} />
          <Text style={styles.momoText}>Mobile Money</Text>
          <Text style={styles.linkText}>Link</Text>
        </TouchableOpacity>
      </ScrollView>
      <PaymentSheet
        mode={sheet}
        onClose={() => setSheet(null)}
        onSubmit={() =>
          closeSuccess(sheet?.includes("momo") ? "You Momo has been linked successfully" : "You card has been added successfully")
        }
      />
      <SuccessDialog message={success} onClose={() => setSuccess("")} title="Done!" visible={Boolean(success)} />
    </SafeAreaView>
  );
}

function PaymentSheet({
  mode,
  onClose,
  onSubmit,
}: {
  mode: "add-card" | "add-momo" | "edit-card" | "edit-momo" | null;
  onClose: () => void;
  onSubmit: () => void;
}) {
  if (!mode) return null;
  const isCard = mode.includes("card");
  const isEdit = mode.includes("edit");
  const title = `${isEdit ? "Edit" : "Add"} ${isCard ? "Card" : "Mobile Money Account"}`;

  return (
    <Modal animationType="slide" transparent visible>
      <Pressable onPress={onClose} style={styles.sheetBackdrop}>
        <Pressable style={styles.bottomSheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{title}</Text>
            {isEdit ? (
              <TouchableOpacity style={styles.deleteRound}>
                <Ionicons color="#FF7E83" name="trash-outline" size={20} />
              </TouchableOpacity>
            ) : null}
          </View>
          <View style={styles.sheetBody}>
            <VendorInput onChangeText={() => undefined} placeholder={isCard ? "Name on card" : "Mobile Money Name"} value="" />
            <VendorInput onChangeText={() => undefined} placeholder={isCard ? "Card Number" : "Mobile Money Number"} value="" />
            {isCard ? (
              <View style={styles.twoCol}>
                <VendorInput style={styles.col} onChangeText={() => undefined} placeholder="Date" value="" />
                <VendorInput style={styles.col} onChangeText={() => undefined} placeholder="CVV" value="" />
              </View>
            ) : null}
            <View style={{ height: 44 }} />
            <VendorButton onPress={onSubmit} title={isCard ? "Save Changes" : "Link"} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function NotificationSettingsScreen() {
  const [values, setValues] = useState([true, true, true, true]);
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader showBack title="Notification Settings" />
        <View style={{ height: 20 }} />
        {["Order Updates", "Promotions", "New Product Alerts", "Wallet Activities"].map((item, index) => (
          <View key={item} style={styles.settingToggleRow}>
            <Text style={styles.settingToggleText}>{item}</Text>
            <VendorToggle
              onValueChange={(next) =>
                setValues((current) => current.map((value, currentIndex) => (currentIndex === index ? next : value)))
              }
              value={values[index]}
            />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export function TermsAndConditionsScreen() {
  return <StaticTextScreen heading="Terms and Conditions" />;
}

export function PrivacyPolicyScreen() {
  return <StaticTextScreen heading="Privacy Policy" />;
}

export function FAQSupportScreen() {
  return <StaticTextScreen heading="FAQ and Contact Support" />;
}

export function AboutBexiemartScreen() {
  return <StaticTextScreen heading="About Bexiemart" />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 100,
    gap: spacing.md,
    backgroundColor: colors.white,
  },
  paragraph: {
    ...typePresets.bodyLg,
    color: vendorPalette.text,
    lineHeight: 28,
    marginTop: spacing.xl,
  },
  avatarWrap: {
    width: 104,
    height: 104,
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  avatar: { width: 94, height: 94, borderRadius: 47 },
  editBadge: {
    position: "absolute",
    right: 6,
    top: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: vendorPalette.blue,
  },
  spacer: { flex: 1, minHeight: 120 },
  uploadBox: {
    width: 75,
    height: 75,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.black,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: spacing.md,
  },
  uploadText: { fontFamily: "Nunito_500Medium", fontSize: 8, color: "#CFCFCF" },
  formTitle: { ...typePresets.h5, color: colors.black, marginTop: spacing.sm },
  coverageSub: { ...typePresets.bodyLg, color: colors.black },
  rangeValue: { ...typePresets.h5, color: colors.black, textAlign: "center", marginTop: spacing.xl },
  sliderTrack: {
    height: 2,
    backgroundColor: "#CDCDCD",
    marginTop: spacing.md,
    position: "relative",
  },
  sliderActive: { height: 2, backgroundColor: vendorPalette.blue },
  sliderThumb: {
    position: "absolute",
    top: -6,
    width: 14,
    height: 14,
    marginLeft: -7,
    borderRadius: 7,
    backgroundColor: vendorPalette.blue,
  },
  rangeLabels: { flexDirection: "row", justifyContent: "space-between", marginTop: spacing.md },
  paymentRow: { flexDirection: "row", gap: spacing.md, marginTop: spacing.xl },
  creditCard: {
    flex: 1,
    height: 154,
    borderRadius: 8,
    backgroundColor: "#DDF0FB",
    padding: spacing.lg,
  },
  paymentEmptyCard: {
    flex: 1,
    height: 154,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: vendorPalette.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: vendorPalette.input,
  },
  paymentEmptyText: {
    ...typePresets.body,
    color: vendorPalette.muted,
  },
  cardCircles: { flexDirection: "row" },
  cardCircle: { width: 36, height: 36, borderRadius: 18 },
  cardGear: { position: "absolute", right: spacing.xl, top: spacing.xl },
  cardDigits: {
    fontFamily: "Nunito_700Bold",
    letterSpacing: 4,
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
  cardDate: { position: "absolute", right: spacing.xl, bottom: spacing["2xl"], ...typePresets.caption },
  addPayment: {
    width: 46,
    height: 154,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#062C3F",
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
  },
  momoLogo: { width: 28, height: 14, backgroundColor: "#E6462E" },
  momoText: { ...typePresets.label, color: colors.black, flex: 1 },
  linkText: { ...typePresets.body, color: vendorPalette.blue },
  sheetBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.7)" },
  bottomSheet: { backgroundColor: colors.white, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  sheetHeader: { minHeight: 80, padding: spacing.xl, backgroundColor: "#F3F8FC", flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sheetTitle: { ...typePresets.h3, color: colors.black },
  deleteRound: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  sheetBody: { padding: spacing.lg, paddingBottom: spacing.xl },
  twoCol: { flexDirection: "row", gap: spacing.lg },
  col: { flex: 1 },
  settingToggleRow: {
    height: 52,
    borderWidth: 1,
    borderColor: vendorPalette.border,
    borderRadius: 13,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  settingToggleText: { ...typePresets.body, color: colors.black },
});
