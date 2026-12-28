export type Category = 'Smash Burgers' | 'Loaded Fries' | 'Cold Drinks' | 'Shakes';

export interface AddOn {
  id: string;
  key?: string;
  label: string;
  price: number;
  category?: string;
  available?: boolean;
  sortOrder?: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  popular?: boolean;
  available?: boolean;
}

export interface StoreSettings {
  name: string;
  address: string;
  hours: string;
  primaryColor: string;
  heroSubtitle: string;
}

export interface CartItem extends MenuItem {
  cartKey: string;        // unique per add-on combination — BERUBAH saat add-on diubah
  uid: string;            // ID stabil — TIDAK berubah seumur hidup item di cart
  quantity: number;
  addOns: AddOn[];
  note: string;
  unitTotal: number;      // price + addOns sum
}

export type OrderMode = 'pickup' | 'dine-in';
