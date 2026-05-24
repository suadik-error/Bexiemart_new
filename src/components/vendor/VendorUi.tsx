import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { ReactNode } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { KeyboardTypeOptions, StyleProp, TextStyle, ViewStyle } from "react-native";

import { colors, radii, shadows } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";

export const vendorPalette = {
  blue: "#0B4F7A",
  blueDark: "#062C3F",
  text: "#202020",
  muted: "#747474",
  lightText: "#A6A6A6",
  input: "#F8F8F8",
  border: "#D9D9D9",
  divider: "#EEEEEE",
  tabInactive: "#91A5B3",
  success: "#49AE4E",
  warning: "#FFD36A",
  processing: "#3E6CFF",
  danger: "#FF3B3F",
  softBlue: "#DDF0FB",
  modalTop: "#F3F8FC",
} as const;

type VendorHeaderProps = {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function VendorHeader({
  title,
  subtitle,
  showBack = false,
  right,
  style,
}: VendorHeaderProps) {
  const navigation = useNavigation();

  return (
    <View style={[styles.header, style]}>
      <View style={styles.headerLeft}>
        {showBack ? (
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons color={vendorPalette.text} name="arrow-back" size={24} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        ) : null}
        {title ? <Text style={styles.pageTitle}>{title}</Text> : null}
        {subtitle ? <Text style={styles.pageSubtitle}>{subtitle}</Text> : null}
      </View>
      {right ? <View style={styles.headerRight}>{right}</View> : null}
    </View>
  );
}

type SearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function VendorSearchBar({
  value,
  onChangeText,
  placeholder,
  rightIcon,
  onRightPress,
  style,
}: SearchBarProps) {
  return (
    <View style={[styles.searchRow, style]}>
      <View style={styles.searchBox}>
        <TextInput
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#C9C9C9"
          style={styles.searchInput}
          value={value}
        />
      </View>
      {rightIcon ? (
        <TouchableOpacity activeOpacity={0.8} onPress={onRightPress} style={styles.searchIconBtn}>
          <Ionicons color={vendorPalette.text} name={rightIcon} size={24} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

type ActionButtonProps = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "dark" | "danger" | "outline";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function VendorButton({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  style,
  textStyle,
}: ActionButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.86}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        variant === "dark" && styles.buttonDark,
        variant === "danger" && styles.buttonDanger,
        variant === "outline" && styles.buttonOutline,
        disabled && styles.buttonDisabled,
        style,
      ]}
    >
      <Text
        style={[
          styles.buttonText,
          variant === "outline" && styles.buttonOutlineText,
          textStyle,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

type VendorInputProps = {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  editable?: boolean;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
};

export function VendorInput({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  keyboardType = "default",
  secureTextEntry = false,
  editable = true,
  style,
  inputStyle,
}: VendorInputProps) {
  return (
    <View style={style}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <View style={[styles.inputShell, multiline && styles.inputShellMultiline]}>
        <TextInput
          editable={editable}
          keyboardType={keyboardType}
          multiline={multiline}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#D3D3D3"
          secureTextEntry={secureTextEntry}
          style={[styles.inputText, multiline && styles.inputTextMultiline, inputStyle]}
          value={value}
        />
      </View>
    </View>
  );
}

type SelectBoxProps = {
  label?: string;
  value?: string;
  placeholder: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export function VendorSelectBox({
  label,
  value,
  placeholder,
  onPress,
  style,
}: SelectBoxProps) {
  return (
    <View style={style}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <Pressable onPress={onPress} style={styles.selectShell}>
        <Text style={value ? styles.selectValue : styles.selectPlaceholder}>
          {value || placeholder}
        </Text>
        <Ionicons color="#B8B8B8" name="chevron-down" size={22} />
      </Pressable>
    </View>
  );
}

export function VendorToggle({
  value,
  onValueChange,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={() => onValueChange(!value)}
      style={[styles.toggleTrack, value && styles.toggleTrackActive]}
    >
      <View style={[styles.toggleThumb, value && styles.toggleThumbActive]} />
    </TouchableOpacity>
  );
}

export function SuccessDialog({
  visible,
  title = "Successful!",
  message,
  onClose,
}: {
  visible: boolean;
  title?: string;
  message: string;
  onClose?: () => void;
}) {
  return (
    <Modal animationType="fade" transparent visible={visible}>
      <View style={styles.dialogBackdrop}>
        <View style={styles.successCard}>
          <View style={styles.successIconOuter}>
            <View style={styles.successIcon}>
              <Ionicons color={colors.white} name="checkmark" size={18} />
            </View>
          </View>
          {onClose ? (
            <TouchableOpacity onPress={onClose} style={styles.dialogClose}>
              <Ionicons color={vendorPalette.text} name="close" size={24} />
            </TouchableOpacity>
          ) : null}
          <Text style={styles.dialogTitle}>{title}</Text>
          <Text style={styles.dialogMessage}>{message}</Text>
        </View>
      </View>
    </Modal>
  );
}

export function RadioMark({ active }: { active: boolean }) {
  return (
    <View style={[styles.radio, active && styles.radioActive]}>
      {active ? <View style={styles.radioDot} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.lg,
  },
  headerLeft: {
    gap: spacing.sm,
  },
  headerRight: {
    position: "absolute",
    right: 0,
    top: 0,
  },
  backButton: {
    alignSelf: "flex-start",
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  backText: {
    ...typePresets.body,
    color: vendorPalette.text,
  },
  pageTitle: {
    ...typePresets.h1,
    color: vendorPalette.text,
  },
  pageSubtitle: {
    ...typePresets.bodyLg,
    color: vendorPalette.text,
  },
  searchRow: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  searchBox: {
    flex: 1,
    height: 44,
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: vendorPalette.input,
    paddingHorizontal: spacing.xl,
  },
  searchInput: {
    ...typePresets.bodyLg,
    color: vendorPalette.text,
    padding: 0,
  },
  searchIconBtn: {
    width: 32,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    minHeight: 52,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    backgroundColor: vendorPalette.blue,
  },
  buttonDark: {
    backgroundColor: "#222222",
  },
  buttonDanger: {
    backgroundColor: "#DF7474",
  },
  buttonOutline: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: vendorPalette.blue,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    ...typePresets.bodyLg,
    color: colors.white,
    textAlign: "center",
  },
  buttonOutlineText: {
    color: vendorPalette.blue,
  },
  fieldLabel: {
    ...typePresets.h5,
    color: vendorPalette.text,
    marginBottom: spacing.sm,
  },
  inputShell: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: vendorPalette.border,
    backgroundColor: vendorPalette.input,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  inputShellMultiline: {
    minHeight: 68,
    paddingVertical: spacing.md,
  },
  inputText: {
    ...typePresets.bodyLg,
    color: vendorPalette.text,
    padding: 0,
  },
  inputTextMultiline: {
    minHeight: 44,
    textAlignVertical: "top",
  },
  selectShell: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: vendorPalette.border,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
  },
  selectValue: {
    ...typePresets.bodyLg,
    color: vendorPalette.text,
  },
  selectPlaceholder: {
    ...typePresets.bodyLg,
    color: vendorPalette.text,
  },
  toggleTrack: {
    width: 40,
    height: 22,
    borderRadius: radii.full,
    padding: 2,
    backgroundColor: "#D8DDE1",
  },
  toggleTrackActive: {
    backgroundColor: vendorPalette.blue,
  },
  toggleThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.white,
  },
  toggleThumbActive: {
    marginLeft: "auto",
  },
  dialogBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    backgroundColor: "rgba(0, 0, 0, 0.72)",
  },
  successCard: {
    width: "100%",
    minHeight: 148,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.lg,
    backgroundColor: colors.white,
    ...shadows.lg,
  },
  successIconOuter: {
    position: "absolute",
    top: -40,
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    ...shadows.md,
  },
  successIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: vendorPalette.blue,
  },
  dialogClose: {
    position: "absolute",
    right: spacing.lg,
    top: spacing.lg,
  },
  dialogTitle: {
    ...typePresets.h3,
    color: vendorPalette.text,
    textAlign: "center",
    marginTop: spacing.lg,
  },
  dialogMessage: {
    ...typePresets.body,
    color: vendorPalette.text,
    textAlign: "center",
    marginTop: spacing.xs,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.2,
    borderColor: vendorPalette.blue,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  radioActive: {
    borderWidth: 1.5,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: vendorPalette.blue,
  },
});
