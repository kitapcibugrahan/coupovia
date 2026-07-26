export const categories = [
  { name: "Fashion", coupons: 142 },
  { name: "Electronics", coupons: 98 },
  { name: "Travel", coupons: 67 },
  { name: "Food", coupons: 54 },
  { name: "Beauty", coupons: 89 },
  { name: "Gaming", coupons: 43 },
  { name: "Mobile", coupons: 76 },
  { name: "Home", coupons: 61 },
] as const;

export const categoryNames = categories.map((c) => c.name);
