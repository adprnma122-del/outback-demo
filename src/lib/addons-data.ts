import { AddOn, Category } from './types';

/**
 * Extra add-on per kategori menu.
 * Setiap item hanya boleh menampilkan extra yang relevan dengan kategorinya,
 * supaya customer tidak melihat "Extra Cheddar Cheese" saat memesan minuman.
 */
export const ADDONS_BY_CATEGORY: Record<Category, AddOn[]> = {
  'Smash Burgers': [
    { id: 'brg-cheese',  label: 'Extra Cheddar Cheese', price: 2.00 },
    { id: 'brg-bacon',   label: 'Crispy Bacon',         price: 3.50 },
    { id: 'brg-patty',   label: 'Extra Beef Patty',     price: 5.00 },
    { id: 'brg-sauce',   label: 'Special Outback Sauce', price: 1.00 },
    { id: 'brg-jalapeno', label: 'Jalapeños',           price: 1.00 },
    { id: 'brg-egg',     label: 'Fried Egg',            price: 2.00 },
  ],

  'Loaded Fries': [
    { id: 'fry-cheese',  label: 'Extra Cheese Sauce',   price: 2.00 },
    { id: 'fry-bacon',   label: 'Crispy Bacon Bits',    price: 3.00 },
    { id: 'fry-chilli',  label: 'Beef Chilli',          price: 4.50 },
    { id: 'fry-sourcream', label: 'Sour Cream',         price: 1.00 },
    { id: 'fry-truffle', label: 'Truffle Oil Drizzle',  price: 2.50 },
    { id: 'fry-onion',   label: 'Spring Onion',         price: 0.50 },
  ],

  'Cold Drinks': [
    { id: 'drk-lemon',   label: 'Extra Lemon Slice',    price: 0.50 },
    { id: 'drk-mint',    label: 'Fresh Mint',           price: 0.50 },
    { id: 'drk-syrup',   label: 'Extra Syrup Shot',     price: 0.70 },
    { id: 'drk-ice',     label: 'Sparkling Water Top-up', price: 0.50 },
  ],

  'Shakes': [
    { id: 'shk-cream',   label: 'Extra Whipped Cream',  price: 1.00 },
    { id: 'shk-fudge',   label: 'Extra Fudge Sauce',    price: 1.50 },
    { id: 'shk-oreo',    label: 'Crushed Oreo Crumble', price: 1.50 },
    { id: 'shk-scoop',   label: 'Extra Scoop Ice Cream', price: 2.50 },
    { id: 'shk-peanut',  label: 'Peanut Butter Swirl',  price: 2.00 },
  ],
};

/** Ambil daftar extra yang sesuai untuk sebuah kategori menu. */
export function getAddOnsFor(category: Category): AddOn[] {
  return ADDONS_BY_CATEGORY[category] ?? [];
}

/** Ambil satu add-on berdasarkan id, lintas semua kategori. */
export function findAddOn(id: string): AddOn | undefined {
  for (const list of Object.values(ADDONS_BY_CATEGORY)) {
    const found = list.find((a) => a.id === id);
    if (found) return found;
  }
  return undefined;
}
