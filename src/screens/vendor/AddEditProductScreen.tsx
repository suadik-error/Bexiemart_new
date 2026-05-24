import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useEffect, useRef, useState } from "react";
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

import {
  RadioMark,
  SuccessDialog,
  VendorButton,
  VendorHeader,
  VendorInput,
  VendorSelectBox,
  VendorToggle,
  vendorPalette,
} from "@/components/vendor/VendorUi";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import {
  useCreateProduct,
  useUpdateProduct,
  useVendorCategories,
  useVendorProduct,
} from "@/hooks/useVendor";
import type { ProductsStackParamList } from "@/navigation/vendorTypes";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typePresets } from "@/theme/typography";
import type { DeliveryOptionInput } from "@/types";
import { uploadImage } from "@/utils/upload";

const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(2),
  categoryId: z.string().min(1),
  price: z.number().positive(),
  quantity: z.number().min(0),
});

const sizeOptions = ["S", "M", "L", "XL"];
const colorOptions = ["Pink", "Brown", "White", "Yellow"];
const stockOptions = [
  { label: "In Stock", value: "in_stock" },
  { label: "Out of Stock", value: "out_of_stock" },
];

type SheetMode = "category" | "stock" | null;

export default function AddEditProductScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<ProductsStackParamList>>();
  const route = useRoute();
  const productId = (route.params as { productId?: string } | undefined)?.productId;
  const isEditMode = Boolean(productId);
  const productQuery = useVendorProduct(productId);
  const categoriesQuery = useVendorCategories();
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [showDiscount, setShowDiscount] = useState(false);
  const [quantity, setQuantity] = useState("");
  const [stockStatus, setStockStatus] = useState("in_stock");
  const [sizes, setSizes] = useState<string[]>([]);
  const [color, setColor] = useState("");
  const [standardPeriod, setStandardPeriod] = useState("");
  const [standardPrice, setStandardPrice] = useState("");
  const [expressPeriod, setExpressPeriod] = useState("");
  const [expressPrice, setExpressPrice] = useState("");
  const [imageUri, setImageUri] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [sheetMode, setSheetMode] = useState<SheetMode>(null);
  const [successOpen, setSuccessOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => () => {
    if (successTimeoutRef.current) clearTimeout(successTimeoutRef.current);
  }, []);

  useEffect(() => {
    const product = productQuery.data;
    if (!product || hydrated) return;
    setHydrated(true);
    setName(product.name ?? "");
    setDescription(product.description ?? "");
    setCategoryId(product.categoryId ?? "");
    setPrice(product.price ? String(product.price) : "");
    setDiscountAmount(product.discountAmount ? String(product.discountAmount) : "");
    setShowDiscount(Boolean(product.discountAmount));
    setQuantity(typeof product.quantity === "number" ? String(product.quantity) : "");
    setStockStatus((product.quantity ?? 0) > 0 ? "in_stock" : "out_of_stock");
    setColor(product.color ?? "");
    setImages(product.images ?? product.imageUrls ?? (product.imageUrl ? [product.imageUrl] : []));
    const delivery = product.deliveryOptions ?? [];
    setStandardPeriod(delivery[0]?.duration ? `${delivery[0].duration} ${delivery[0].unit}` : "");
    setStandardPrice(delivery[0]?.fee ? String(delivery[0].fee) : "");
    setExpressPeriod(delivery[1]?.duration ? `${delivery[1].duration} ${delivery[1].unit}` : "");
    setExpressPrice(delivery[1]?.fee ? String(delivery[1].fee) : "");
  }, [hydrated, productQuery.data]);

  const categories = categoriesQuery.data ?? [];
  const selectedCategory = categories.find((category) => category.id === categoryId);
  const selectedCategoryName = selectedCategory?.name ?? "";
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const deliveryOptions: DeliveryOptionInput[] = [
    standardPeriod || standardPrice
      ? {
          type: "Standard",
          duration: Number.parseInt(standardPeriod, 10),
          unit: standardPeriod.toLowerCase().includes("hour") ? "hours" : "days",
          fee: Number(standardPrice),
        }
      : null,
    expressPeriod || expressPrice
      ? {
          type: "Express",
          duration: Number.parseInt(expressPeriod, 10),
          unit: expressPeriod.toLowerCase().includes("hour") ? "hours" : "days",
          fee: Number(expressPrice),
        }
      : null,
  ].filter((option): option is DeliveryOptionInput =>
    Boolean(
      option &&
        Number.isFinite(option.duration) &&
        option.duration > 0 &&
        Number.isFinite(option.fee) &&
        option.fee >= 0,
    ),
  );

  const submit = async () => {
    const resolvedQuantity = stockStatus === "out_of_stock" ? 0 : Number(quantity);
    const parsed = productSchema.safeParse({
      name,
      description,
      categoryId,
      price: Number(price),
      quantity: resolvedQuantity,
    });
    if (!parsed.success) {
      Alert.alert("Missing details", "Add a product name, description, category, price and quantity.");
      return;
    }

    try {
      const uploadedImages = await Promise.all(images.map((uri) => uploadImage(uri)));
      const payload = {
        name: name.trim(),
        description: description.trim(),
        categoryId,
        price: Number(price),
        quantity: resolvedQuantity,
        color: color || undefined,
        discountType: showDiscount ? ("fixed" as const) : ("none" as const),
        discountAmount: showDiscount && discountAmount ? Number(discountAmount) : undefined,
        images: uploadedImages,
        deliveryOptions,
      };
      if (isEditMode && productId) {
        await updateMutation.mutateAsync({ id: productId, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setSuccessOpen(true);
      successTimeoutRef.current = setTimeout(() => navigation.goBack(), 900);
    } catch (error) {
      Alert.alert("Unable to save", error instanceof Error ? error.message : "Please try again.");
    }
  };

  if (isEditMode && productQuery.isLoading && !productQuery.data) {
    return <LoadingSpinner fullScreen label="Loading product..." variant="light" />;
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <VendorHeader showBack title={isEditMode ? "Edit Products" : "Add Products"} />

        <View style={styles.mediaRow}>
          {isEditMode && images.length
            ? images.slice(0, 3).map((image) => <Image key={image} source={{ uri: image }} style={styles.previewImage} />)
            : (
              <>
                <TouchableOpacity
                  onPress={() => {
                    const nextUri = imageUri.trim();
                    if (!nextUri) {
                      Alert.alert("Image required", "Paste an image URL before adding it.");
                      return;
                    }
                    setImages((current) => [...current, nextUri].slice(0, 4));
                    setImageUri("");
                  }}
                  style={styles.uploadBox}
                >
                  <Ionicons color="#CFCFCF" name="cloud-upload-outline" size={18} />
                  <Text style={styles.uploadText}>Upload Picture</Text>
                </TouchableOpacity>
                <Text style={styles.uploadHint}>You can Upload up to four images</Text>
              </>
            )}
        </View>
        <VendorInput onChangeText={setImageUri} placeholder="Image URL" value={imageUri} />

        <VendorInput label="Product Name" onChangeText={setName} value={name} />
        <VendorInput label="Product Description" multiline onChangeText={setDescription} value={description} />
        <VendorSelectBox
          label="Category"
          onPress={() => setSheetMode("category")}
          placeholder="Category"
          value={selectedCategoryName || undefined}
        />

        <View style={styles.divider} />
        <Text style={styles.sectionTitle}>Pricing</Text>
        <View style={styles.twoCol}>
          <VendorInput keyboardType="numeric" label="Regular Price" onChangeText={setPrice} style={styles.col} value={price} />
          <VendorInput keyboardType="numeric" label="Discounted Price" onChangeText={setDiscountAmount} style={styles.col} value={discountAmount} />
        </View>
        <ToggleLine label="Show Discounted Bage" onChange={setShowDiscount} value={showDiscount} />

        <View style={styles.divider} />
        <Text style={styles.sectionTitle}>Stock & Inventory</Text>
        <View style={styles.twoCol}>
          <VendorInput keyboardType="numeric" label="Stock Quantity" onChangeText={setQuantity} style={styles.col} value={quantity} />
          <VendorSelectBox
            label="Stock Status"
            onPress={() => setSheetMode("stock")}
            placeholder="In Stock"
            style={styles.col}
            value={stockStatus === "in_stock" ? "In Stock" : "Out of Stock"}
          />
        </View>

        <View style={styles.divider} />
        <Text style={styles.sectionTitle}>Variations</Text>
        <Text style={styles.smallLabel}>Size</Text>
        <ChipRow
          items={sizeOptions}
          selected={sizes}
          onToggle={(size) =>
            setSizes((current) =>
              current.includes(size) ? current.filter((item) => item !== size) : [...current, size],
            )
          }
        />
        <Text style={styles.smallLabel}>Color</Text>
        <ChipRow items={colorOptions} selected={color ? [color] : []} onToggle={setColor} />

        <View style={styles.divider} />
        <Text style={styles.sectionTitle}>Delivery</Text>
        <DeliveryBlock
          label="Fast"
          period={expressPeriod}
          price={expressPrice}
          setPeriod={setExpressPeriod}
          setPrice={setExpressPrice}
        />
        <DeliveryBlock
          label="Standard"
          period={standardPeriod}
          price={standardPrice}
          setPeriod={setStandardPeriod}
          setPrice={setStandardPrice}
        />

        <View style={styles.actions}>
          <VendorButton onPress={() => navigation.goBack()} style={styles.actionButton} title="Cancel" variant="dark" />
          <VendorButton
            disabled={isSubmitting}
            onPress={() => {
              void submit();
            }}
            style={styles.actionButton}
            title="Save"
          />
        </View>
      </ScrollView>

      <SelectionSheet
        mode={sheetMode}
        categories={categories.map((category) => ({ label: category.name, value: category.id }))}
        selectedCategory={categoryId}
        selectedStock={stockStatus}
        onClose={() => setSheetMode(null)}
        onSelectCategory={setCategoryId}
        onSelectStock={setStockStatus}
      />
      <SuccessDialog
        message={isEditMode ? "Changes saved" : "Product has been added"}
        visible={successOpen}
      />
    </SafeAreaView>
  );
}

function ToggleLine({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <View style={styles.toggleLine}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <VendorToggle onValueChange={onChange} value={value} />
    </View>
  );
}

function ChipRow({ items, selected, onToggle }: { items: string[]; selected: string[]; onToggle: (value: string) => void }) {
  return (
    <View style={styles.chipRow}>
      <VendorInput onChangeText={() => undefined} style={styles.variationInput} value="" />
      <TouchableOpacity style={styles.addRound}>
        <Ionicons color={vendorPalette.blue} name="add-circle-outline" size={24} />
      </TouchableOpacity>
      <View style={styles.chipList}>
        {items.map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => onToggle(item)}
            style={[styles.chip, selected.includes(item) && styles.chipActive]}
          >
            <Text style={styles.chipText}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function DeliveryBlock({
  label,
  period,
  price,
  setPeriod,
  setPrice,
}: {
  label: string;
  period: string;
  price: string;
  setPeriod: (value: string) => void;
  setPrice: (value: string) => void;
}) {
  return (
    <View style={styles.deliveryBlock}>
      <View style={styles.deliveryOption}>
        <Text style={styles.deliveryLabel}>{label}</Text>
        <RadioMark active />
      </View>
      <View style={styles.twoCol}>
        <VendorInput label="Period" onChangeText={setPeriod} style={styles.col} value={period} />
        <VendorInput keyboardType="numeric" label="Price" onChangeText={setPrice} style={styles.col} value={price} />
      </View>
    </View>
  );
}

function SelectionSheet({
  mode,
  categories,
  selectedCategory,
  selectedStock,
  onClose,
  onSelectCategory,
  onSelectStock,
}: {
  mode: SheetMode;
  categories: { label: string; value: string }[];
  selectedCategory: string;
  selectedStock: string;
  onClose: () => void;
  onSelectCategory: (value: string) => void;
  onSelectStock: (value: string) => void;
}) {
  if (!mode) return null;
  const options = mode === "stock" ? stockOptions : categories;

  return (
    <Modal animationType="fade" transparent visible>
      <Pressable onPress={onClose} style={styles.sheetOverlay}>
        <Pressable style={styles.optionSheet}>
          {options.length === 0 ? (
            <Text style={styles.emptyOptionText}>No categories available</Text>
          ) : null}
          {options.map((option) => {
            const active = mode === "stock" ? selectedStock === option.value : selectedCategory === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                onPress={() => {
                  if (mode === "stock") onSelectStock(option.value);
                  else onSelectCategory(option.value);
                  onClose();
                }}
                style={styles.optionRow}
              >
                <Text style={styles.optionText}>{option.label}</Text>
                <RadioMark active={active} />
              </TouchableOpacity>
            );
          })}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: 120,
    gap: spacing.md,
    backgroundColor: colors.white,
  },
  mediaRow: {
    minHeight: 82,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  uploadBox: {
    width: 76,
    height: 76,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.black,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadText: { fontFamily: "Nunito_500Medium", fontSize: 8, color: "#CFCFCF" },
  uploadHint: { ...typePresets.caption, color: "#CFCFCF", flex: 1 },
  previewImage: {
    width: 74,
    height: 74,
    borderRadius: 5,
    backgroundColor: vendorPalette.input,
  },
  divider: { height: 1, backgroundColor: vendorPalette.divider, marginVertical: spacing.sm },
  sectionTitle: { ...typePresets.h5, color: vendorPalette.text },
  twoCol: { flexDirection: "row", gap: spacing["2xl"] },
  col: { flex: 1 },
  toggleLine: {
    minHeight: 34,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggleLabel: { ...typePresets.h5, color: colors.black },
  smallLabel: { ...typePresets.h5, color: "#A8A8A8" },
  chipRow: { gap: spacing.sm },
  variationInput: { width: 154 },
  addRound: { position: "absolute", left: 180, top: 44 },
  chipList: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  chip: {
    minWidth: 50,
    height: 25,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: vendorPalette.blue,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
    backgroundColor: "#E9F5FC",
  },
  chipActive: { backgroundColor: "#D9EDF9" },
  chipText: { ...typePresets.body, color: colors.black },
  deliveryBlock: { gap: spacing.md },
  deliveryOption: {
    height: 52,
    borderWidth: 1,
    borderColor: vendorPalette.border,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
  },
  deliveryLabel: { ...typePresets.bodyLg, color: colors.black },
  actions: {
    flexDirection: "row",
    gap: spacing.xl,
    marginTop: spacing["2xl"],
  },
  actionButton: { flex: 1 },
  sheetOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.08)",
  },
  optionSheet: {
    width: 272,
    backgroundColor: colors.white,
    paddingVertical: spacing.md,
  },
  optionRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
  },
  optionText: { ...typePresets.label, color: vendorPalette.text },
  emptyOptionText: {
    ...typePresets.body,
    color: vendorPalette.muted,
    padding: spacing.xl,
    textAlign: "center",
  },
});
