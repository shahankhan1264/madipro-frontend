import { createSlice } from "@reduxjs/toolkit";

const KEY = "madipro_cart";
const MAX_QTY = 10;

const load = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};
const save = (items) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* private mode: ignore */
  }
};

const limitFor = (stock) => Math.max(1, Math.min(stock || 1, MAX_QTY));

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: load() },
  reducers: {
    // payload: { product, qty }
    addToCart(state, { payload: { product, qty = 1 } }) {
      const found = state.items.find((i) => i.productId === product._id);
      const max = limitFor(product.stock);
      if (found) {
        found.qty = Math.min(found.qty + qty, max);
        found.stock = product.stock;
        found.price = product.price;
      } else {
        state.items.push({
          productId: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          stock: product.stock,
          requiresPrescription: product.requiresPrescription,
          qty: Math.min(qty, max),
        });
      }
      save(state.items);
    },
    setQty(state, { payload: { productId, qty } }) {
      const item = state.items.find((i) => i.productId === productId);
      if (item) item.qty = Math.max(1, Math.min(qty, limitFor(item.stock)));
      save(state.items);
    },
    removeFromCart(state, { payload }) {
      state.items = state.items.filter((i) => i.productId !== payload);
      save(state.items);
    },
    clearCart(state) {
      state.items = [];
      save(state.items);
    },
  },
  extraReducers: (builder) => {
    // empty the cart when the user logs out
    builder.addCase("auth/logout/fulfilled", (state) => {
      state.items = [];
      save(state.items);
    });
  },
});

export const { addToCart, setQty, removeFromCart, clearCart } = cartSlice.actions;
export const selectCartCount = (s) => s.cart.items.reduce((n, i) => n + i.qty, 0);
export default cartSlice.reducer;
