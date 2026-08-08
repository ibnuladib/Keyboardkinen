export type VendorRef = {
  name: string;
  url: string | null;
};

export type Keyboard = {
  slug: string;
  name: string;
  type: "Mechanical" | "HE" | string;
  size: string;
  case: string | null;
  colorway: string | null;
  mounting: string | null;
  plate: string | null;
  keycaps: string | null;
  triMode: boolean | null;
  sound: string | null;
  switchOptions: string | null;
  switchType: string | null;
  software: string | null;
  pollingHz: number | null;
  batteryMah: number | null;
  other: string | null;
  tier: "S" | "A" | "B" | "C" | null;
  mrp: number | null;
  price: number | null;
  priceChangePct: number | null;
  vendors: VendorRef[];
  comments: string | null;
  imageUrl: string | null;
};

export type Vendor = {
  slug: string;
  name: string;
  address: string | null;
  contact: string | null;
  facebook: string | null;
  website: string | null;
  social: string | null;
  hasPhysicalStore: boolean | null;
  importsCustom: boolean | null;
  distributorBrand: string | null;
  remarks: string | null;
};
