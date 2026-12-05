export type ProductSpecs = {
  range?: string;
  motor?: string;
  topSpeed?: string;
  battery?: string;
  chargingTime?: string;
  voltage?: string;
  controller?: string;
  storage?: string;
};

export const SPEC_LABELS: [keyof ProductSpecs, string][] = [
  ["topSpeed", "Top speed"],
  ["voltage", "Voltage"],
  ["controller", "Controller"],
  ["storage", "Under-seat storage"],
  ["range", "Range"],
  ["motor", "Motor"],
  ["battery", "Battery"],
  ["chargingTime", "Charging time"],
];

export type ProductColor = { name: string; note?: string; hex: string; images: string[] };
export type FeatureGroup = { title: string; items: string[] };
export type GalleryItem = { image: string; caption?: string };

export type Product = {
  _id: string;
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  image: string;
  alt: string;
  tag: string;
  category: string;
  specs: ProductSpecs;
  colors: ProductColor[];
  featureGroups: FeatureGroup[];
  gallery: GalleryItem[];
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export const ENQUIRY_STATUSES = ["new", "contacted", "qualified", "converted", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const ENQUIRY_TYPES = ["product", "dealership", "test-ride", "general", "b2b", "battery"] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export type Enquiry = {
  _id: string;
  type: EnquiryType;
  product?: string;
  productName: string;
  color?: string;
  name: string;
  email: string;
  phone: string;
  dealershipName: string;
  city: string;
  address: string;
  message: string;
  status: EnquiryStatus;
  notes: { _id: string; text: string; author?: string; createdAt: string }[];
  source: string;
  createdAt: string;
  updatedAt: string;
};

export type Message = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  isRead: boolean;
  isArchived: boolean;
  createdAt: string;
};

export type User = {
  _id: string;
  name: string;
  email: string;
  role: "admin" | "editor";
  lastLoginAt?: string;
};

export type Stats = {
  kpis: {
    totalEnquiries: number;
    periodEnquiries: number;
    periodChange: number;
    conversionRate: number;
    newEnquiries: number;
    totalProducts: number;
    activeProducts: number;
    unreadMessages: number;
  };
  byStatus: { status: EnquiryStatus; count: number }[];
  byType: { type: EnquiryType; count: number }[];
  timeline: { date: string; count: number }[];
  topProducts: { name: string; count: number }[];
  recent: Enquiry[];
};
