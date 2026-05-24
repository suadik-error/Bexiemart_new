import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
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
  VendorToggle,
  vendorPalette,
} from "@/components/vendor/VendorUi";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";

export function ReviewsScreen() {
  const reviews: { id: string; name: string; copy: string; avatarUrl?: string }[] = [];

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.pageContent}>
        <VendorHeader showBack title="Reviews" />
        {reviews.length === 0 ? (
          <View style={styles.emptyReviews}>
            <Text style={styles.emptyReviewsText}>No reviews yet</Text>
          </View>
        ) : null}
        <View style={styles.reviewList}>
          {reviews.map((review) => (
            <View key={review.id} style={styles.reviewRow}>
              {review.avatarUrl ? (
                <Image source={{ uri: review.avatarUrl }} style={styles.reviewAvatar} />
              ) : (
                <View style={styles.reviewAvatar} />
              )}
              <View style={styles.reviewBody}>
                <Text style={styles.reviewName}>{review.name}</Text>
                <View style={styles.stars}>
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Ionicons key={star} color="#F39C12" name="star" size={16} />
                  ))}
                </View>
                <Text style={styles.reviewCopy}>{review.copy}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function AddServiceScreen() {
  const [homeCalls, setHomeCalls] = useState(true);
  const [successOpen, setSuccessOpen] = useState(false);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.longFormContent}>
        <VendorHeader showBack title="Add Service" />

        <View style={styles.largeTopGap} />
        <VendorInput label="Service Title" onChangeText={() => undefined} value="" />
        <VendorInput label="Business /Provider Name" onChangeText={() => undefined} value="" />
        <VendorInput label="Service Description (Bio)" onChangeText={() => undefined} value="" />

        <View>
          <Text style={styles.formLabel}>Portfolio Gallery</Text>
          <View style={styles.uploadRow}>
            <View style={styles.uploadBox}>
              <Ionicons color="#CFCFCF" name="cloud-upload-outline" size={16} />
              <Text style={styles.uploadText}>Upload Picture</Text>
            </View>
            <Text style={styles.uploadHint}>Upload up to six images</Text>
          </View>
        </View>

        <VendorInput label="Location" onChangeText={() => undefined} value="" />
        <View style={styles.switchRow}>
          <Text style={styles.formLabel}>Do you do home calls?</Text>
          <VendorToggle onValueChange={setHomeCalls} value={homeCalls} />
        </View>
        <View style={styles.divider} />
        <VendorInput label="Starting  Price" keyboardType="numeric" onChangeText={() => undefined} value="" />
        <VendorInput label="Whatsapp Number" keyboardType="phone-pad" onChangeText={() => undefined} value="" />
        <VendorInput label="Phone Number" keyboardType="phone-pad" onChangeText={() => undefined} value="" />

        <View style={styles.bottomActions}>
          <VendorButton
            onPress={() => undefined}
            style={styles.halfButton}
            title="Cancel"
            variant="dark"
          />
          <VendorButton
            onPress={() => setSuccessOpen(true)}
            style={styles.halfButton}
            title="Save"
          />
        </View>
      </ScrollView>
      <SuccessDialog
        message="Service has been added"
        onClose={() => setSuccessOpen(false)}
        visible={successOpen}
      />
    </SafeAreaView>
  );
}

export function PostReelScreen() {
  const [visibilityOpen, setVisibilityOpen] = useState(false);
  const [audience, setAudience] = useState("Status (Followers)");

  return (
    <SafeAreaView edges={["top"]} style={styles.reelScreen}>
      <View style={styles.reelToolbar}>
        <TouchableOpacity style={styles.reelIcon}>
          <Ionicons color={colors.white} name="close-circle-outline" size={26} />
        </TouchableOpacity>
        <View style={styles.reelToolGroup}>
          {["crop-outline", "water-outline", "text", "pencil-outline"].map((name) => (
            <TouchableOpacity key={name} style={styles.reelRoundIcon}>
              <Ionicons color={colors.white} name={name as keyof typeof Ionicons.glyphMap} size={22} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.reelPreview}>
        <Ionicons color="rgba(255,255,255,0.55)" name="image-outline" size={44} />
      </View>

      <View style={styles.captionBox}>
        <Ionicons color={colors.white} name="add-circle-outline" size={24} />
        <Text style={styles.captionText}>Add a caption</Text>
      </View>

      <View style={styles.reelFooter}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setVisibilityOpen(true)}
          style={styles.audiencePill}
        >
          <Ionicons color={colors.white} name="ellipse-outline" size={18} />
          <Text style={styles.audienceText}>{audience}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.sendButton}>
          <Ionicons color={colors.white} name="send-outline" size={20} />
        </TouchableOpacity>
      </View>

      <Modal animationType="slide" transparent visible={visibilityOpen}>
        <Pressable onPress={() => setVisibilityOpen(false)} style={styles.sheetBackdrop}>
          <Pressable style={styles.audienceSheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Who can see my Status</Text>
            {["My Followers", "Everyone"].map((option) => {
              const active = audience.includes(option === "My Followers" ? "Followers" : option);
              return (
                <TouchableOpacity
                  key={option}
                  activeOpacity={0.85}
                  onPress={() => setAudience(option === "My Followers" ? "Status (Followers)" : "Status (Everyone)")}
                  style={styles.sheetOption}
                >
                  <Text style={styles.sheetOptionText}>{option}</Text>
                  {active ? <Ionicons color={vendorPalette.blue} name="checkmark" size={24} /> : null}
                </TouchableOpacity>
              );
            })}
            <VendorButton
              onPress={() => setVisibilityOpen(false)}
              style={styles.doneButton}
              title="Done"
            />
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

export function CameraComposerPreview() {
  return (
    <SafeAreaView edges={["top"]} style={styles.cameraScreen}>
      <View style={styles.cameraTop}>
        <TouchableOpacity style={styles.cameraRound}>
          <Ionicons color={colors.white} name="close-circle-outline" size={24} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.cameraRound}>
          <Ionicons color={colors.white} name="flash-outline" size={24} />
        </TouchableOpacity>
      </View>
      <View style={styles.cameraControls}>
        <TouchableOpacity style={styles.cameraRound}>
          <Ionicons color={colors.white} name="image-outline" size={22} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.shutter}>
          <Ionicons color={colors.white} name="aperture-outline" size={76} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.cameraRound}>
          <Ionicons color={colors.white} name="refresh-outline" size={22} />
        </TouchableOpacity>
      </View>
      <View style={styles.cameraModeBar}>
        <Text style={styles.cameraModeInactive}>VIDEO</Text>
        <Text style={styles.cameraModeActive}>PHOTO</Text>
        <Text style={styles.cameraModeActive}>TEXT</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  pageContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 110,
    backgroundColor: colors.white,
  },
  longFormContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 140,
    gap: spacing.lg,
    backgroundColor: colors.white,
  },
  largeTopGap: {
    height: 92,
  },
  reviewList: {
    gap: spacing.xl,
    marginTop: spacing.xl,
  },
  emptyReviews: {
    minHeight: 420,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyReviewsText: {
    ...typePresets.bodyLg,
    color: vendorPalette.muted,
  },
  reviewRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  reviewAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: vendorPalette.input,
  },
  reviewBody: {
    flex: 1,
  },
  reviewName: {
    ...typePresets.bodyLg,
    color: vendorPalette.text,
  },
  stars: {
    flexDirection: "row",
    marginTop: 2,
  },
  reviewCopy: {
    ...typePresets.bodySm,
    color: vendorPalette.text,
    marginTop: spacing.xs,
  },
  formLabel: {
    ...typePresets.h5,
    color: vendorPalette.text,
  },
  uploadRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    marginTop: spacing.sm,
  },
  uploadBox: {
    width: 75,
    height: 75,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: vendorPalette.text,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadText: {
    fontFamily: "Nunito_500Medium",
    fontSize: 8,
    color: "#CFCFCF",
    marginTop: 2,
  },
  uploadHint: {
    ...typePresets.caption,
    color: "#CFCFCF",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  divider: {
    height: 1,
    backgroundColor: vendorPalette.divider,
  },
  bottomActions: {
    flexDirection: "row",
    gap: spacing.xl,
    marginTop: spacing.xl,
  },
  halfButton: {
    flex: 1,
    borderRadius: 15,
  },
  reelScreen: {
    flex: 1,
    backgroundColor: "#101010",
  },
  reelToolbar: {
    height: 118,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
  },
  reelIcon: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  reelToolGroup: {
    flexDirection: "row",
    gap: spacing.lg,
  },
  reelRoundIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  reelPreview: {
    width: "100%",
    aspectRatio: 0.77,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#242424",
  },
  captionBox: {
    height: 42,
    marginHorizontal: spacing.xl,
    marginTop: spacing.xl,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  captionText: {
    ...typePresets.body,
    color: colors.white,
  },
  reelFooter: {
    marginTop: "auto",
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing["4xl"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  audiencePill: {
    minHeight: 28,
    borderRadius: 14,
    backgroundColor: colors.black,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  audienceText: {
    ...typePresets.labelSm,
    color: colors.white,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: vendorPalette.blue,
  },
  sheetBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.15)",
  },
  audienceSheet: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing["4xl"],
  },
  sheetHandle: {
    width: 40,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#BFBFBF",
    alignSelf: "center",
    marginBottom: spacing.xl,
  },
  sheetTitle: {
    ...typePresets.h5,
    color: colors.black,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  sheetOption: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetOptionText: {
    ...typePresets.body,
    color: colors.black,
  },
  doneButton: {
    marginTop: spacing.md,
    borderRadius: 18,
  },
  cameraScreen: {
    flex: 1,
    backgroundColor: "#2B292A",
  },
  cameraTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: spacing.xl,
  },
  cameraRound: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  cameraControls: {
    marginTop: "auto",
    height: 120,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
  },
  shutter: {
    width: 86,
    height: 86,
    borderRadius: 43,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraModeBar: {
    height: 88,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing["3xl"],
    backgroundColor: "#101010",
  },
  cameraModeInactive: {
    ...typePresets.bodyLg,
    color: "#93B1C3",
  },
  cameraModeActive: {
    ...typePresets.bodyLg,
    color: colors.white,
  },
});
