import { createContext, useState } from 'react';
import products from './data/products.json';

export const CartContext = createContext(null);
const storageKey = 'ember-wick-demo-cart';

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) => item && Number.isInteger(item.quantity) && item.quantity > 0);
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart);

  // السلة بتحتفظ بالـ ID والكمية بس، والسعر دايمًا من ملف المنتجات.
  function saveCart(nextItems) {
    setItems(nextItems);
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextItems));
    } catch {
      // لو المتصفح مانع التخزين، السلة تشتغل لحد ما تقفل الصفحة.
    }
  }

  function addItem(id) {
    const hasItem = items.some((item) => item.id === id);
    const nextItems = hasItem
      ? items.map((item) => item.id === id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...items, { id, quantity: 1 }];
    saveCart(nextItems);
  }

  function removeItem(id) {
    saveCart(items.filter((item) => item.id !== id));
  }

  // لو الفريق شال منتج من الـ JSON، السلة تتجاهله بدل ما تعرض بيانات ناقصة.
  const lines = items.map((item) => ({
    ...item,
    product: products.find((product) => product.id === item.id),
  })).filter((item) => item.product);
  const total = lines.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const count = lines.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ lines, total, count, addItem, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}
