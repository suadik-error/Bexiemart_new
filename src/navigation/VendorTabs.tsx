import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StyleSheet } from "react-native";

import AddEditCouponScreen from "../screens/vendor/AddEditCouponScreen";
import AddEditProductScreen from "../screens/vendor/AddEditProductScreen";
import {
  AddServiceScreen,
  PostReelScreen,
  ReviewsScreen,
} from "../screens/vendor/DashboardUtilityScreens";
import CouponsScreen from "../screens/vendor/CouponsScreen";
import DashboardScreen from "../screens/vendor/DashboardScreen";
import NotificationsScreen from "../screens/shared/NotificationsScreen";
import {
  RecentEarningsScreen,
  RequestWithdrawalScreen,
  WithdrawalHistoryScreen,
} from "../screens/vendor/EarningsDetailScreens";
import EarningsScreen from "../screens/vendor/EarningsScreen";
import OrderDetailsScreen from "../screens/vendor/OrderDetailsScreen";
import OrdersScreen from "../screens/vendor/OrdersScreen";
import ProductsScreen from "../screens/vendor/ProductsScreen";
import SettingsScreen from "../screens/vendor/SettingsScreen";
import {
  AboutBexiemartScreen,
  ChangePasswordScreen,
  FAQSupportScreen,
  NotificationSettingsScreen,
  PaymentMethodsScreen,
  PrivacyPolicyScreen,
  ProfileSettingsScreen,
  ShopInformationScreen,
  TermsAndConditionsScreen,
} from "../screens/vendor/SettingsDetailScreens";
import type {
  DashboardStackParamList,
  EarningsStackParamList,
  OrdersStackParamList,
  ProductsStackParamList,
  SettingsStackParamList,
} from "./vendorTypes";
import { colors } from "../theme/colors";
import { vendorPalette } from "../components/vendor/VendorUi";

const Tab = createBottomTabNavigator();
const DashboardStack = createNativeStackNavigator<DashboardStackParamList>();
const ProductsStack = createNativeStackNavigator<ProductsStackParamList>();
const OrdersStack = createNativeStackNavigator<OrdersStackParamList>();
const EarningsStack = createNativeStackNavigator<EarningsStackParamList>();
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

const stackOptions = {
  headerShown: false,
} as const;

function DashboardStackNavigator() {
  return (
    <DashboardStack.Navigator screenOptions={stackOptions}>
      <DashboardStack.Screen component={DashboardScreen} name="DashboardHome" />
      <DashboardStack.Screen component={OrderDetailsScreen} name="DashboardOrderDetails" />
      <DashboardStack.Screen component={AddServiceScreen} name="AddService" />
      <DashboardStack.Screen component={PostReelScreen} name="PostReel" />
      <DashboardStack.Screen component={ReviewsScreen} name="Reviews" />
      <DashboardStack.Screen component={NotificationsScreen} name="Notifications" />
    </DashboardStack.Navigator>
  );
}

function ProductsStackNavigator() {
  return (
    <ProductsStack.Navigator screenOptions={stackOptions}>
      <ProductsStack.Screen component={ProductsScreen} name="ProductsHome" />
      <ProductsStack.Screen component={AddEditProductScreen} name="AddEditProduct" />
    </ProductsStack.Navigator>
  );
}

function OrdersStackNavigator() {
  return (
    <OrdersStack.Navigator screenOptions={stackOptions}>
      <OrdersStack.Screen component={OrdersScreen} name="OrdersHome" />
      <OrdersStack.Screen component={OrderDetailsScreen} name="VendorOrderDetails" />
    </OrdersStack.Navigator>
  );
}

function EarningsStackNavigator() {
  return (
    <EarningsStack.Navigator screenOptions={stackOptions}>
      <EarningsStack.Screen component={EarningsScreen} name="EarningsHome" />
      <EarningsStack.Screen component={RequestWithdrawalScreen} name="RequestWithdrawal" />
      <EarningsStack.Screen component={RecentEarningsScreen} name="RecentEarnings" />
      <EarningsStack.Screen component={WithdrawalHistoryScreen} name="WithdrawalHistory" />
    </EarningsStack.Navigator>
  );
}

function SettingsStackNavigator() {
  return (
    <SettingsStack.Navigator screenOptions={stackOptions}>
      <SettingsStack.Screen component={SettingsScreen} name="SettingsHome" />
      <SettingsStack.Screen component={ProfileSettingsScreen} name="ProfileSettings" />
      <SettingsStack.Screen component={ChangePasswordScreen} name="ChangePassword" />
      <SettingsStack.Screen component={ShopInformationScreen} name="ShopInformation" />
      <SettingsStack.Screen component={CouponsScreen} name="CouponsHome" />
      <SettingsStack.Screen component={AddEditCouponScreen} name="AddEditCoupon" />
      <SettingsStack.Screen component={PaymentMethodsScreen} name="PaymentMethods" />
      <SettingsStack.Screen component={NotificationSettingsScreen} name="NotificationSettings" />
      <SettingsStack.Screen component={FAQSupportScreen} name="FAQSupport" />
      <SettingsStack.Screen component={TermsAndConditionsScreen} name="TermsAndConditions" />
      <SettingsStack.Screen component={PrivacyPolicyScreen} name="PrivacyPolicy" />
      <SettingsStack.Screen component={AboutBexiemartScreen} name="AboutBexiemart" />
    </SettingsStack.Navigator>
  );
}

export default function VendorTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: vendorPalette.blue,
        tabBarInactiveTintColor: vendorPalette.tabInactive,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
        tabBarIcon: ({ color, focused }) => {
          const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
            Dashboard: focused ? "grid" : "grid-outline",
            Products: focused ? "cube" : "cube-outline",
            Orders: focused ? "cart" : "cart-outline",
            Earnings: focused ? "wallet" : "wallet-outline",
            Settings: focused ? "settings" : "settings-outline",
          };

          return <Ionicons color={color} name={iconMap[route.name]} size={24} />;
        },
      })}
    >
      <Tab.Screen component={DashboardStackNavigator} name="Dashboard" />
      <Tab.Screen component={ProductsStackNavigator} name="Products" />
      <Tab.Screen component={OrdersStackNavigator} name="Orders" />
      <Tab.Screen component={EarningsStackNavigator} name="Earnings" />
      <Tab.Screen component={SettingsStackNavigator} name="Settings" />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 82,
    paddingTop: 8,
    paddingBottom: 18,
    borderTopWidth: 1,
    borderTopColor: "#ECECEC",
    backgroundColor: colors.white,
    elevation: 0,
    shadowOpacity: 0,
  },
  tabItem: {
    paddingVertical: 2,
  },
  tabLabel: {
    fontFamily: "Nunito_500Medium",
    fontSize: 11,
  },
});
