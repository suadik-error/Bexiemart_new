export type DashboardStackParamList = {
  DashboardHome: undefined;
  DashboardOrderDetails: { orderId: string };
  AddService: undefined;
  PostReel: undefined;
  Reviews: undefined;
  Notifications: undefined;
};

export type ProductsStackParamList = {
  ProductsHome: undefined;
  AddEditProduct: { productId?: string } | undefined;
};

export type OrdersStackParamList = {
  OrdersHome: undefined;
  VendorOrderDetails: { orderId: string };
};

export type EarningsStackParamList = {
  EarningsHome: undefined;
  RequestWithdrawal: undefined;
  RecentEarnings: undefined;
  WithdrawalHistory: undefined;
};

export type SettingsStackParamList = {
  SettingsHome: undefined;
  ProfileSettings: undefined;
  ChangePassword: undefined;
  ShopInformation: undefined;
  CouponsHome: undefined;
  AddEditCoupon: { couponId?: string } | undefined;
  PaymentMethods: undefined;
  NotificationSettings: undefined;
  FAQSupport: undefined;
  TermsAndConditions: undefined;
  PrivacyPolicy: undefined;
  AboutBexiemart: undefined;
};
