import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getProducts, getProductById } from "../../services/api";

// GET /api/products?search=&category=&minPrice=&maxPrice=&minRating=&inStock=&sort=&page=&limit=
// page 1 (or no page) replaces the list, page 2, 3... adds to it (infinite scroll)
export const fetchProducts = createAsyncThunk(
  "product/fetchProducts",
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await getProducts(params);
      return res.data; // { products, total, page, pages, hasMore }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to load products");
    }
  }
);

// GET /api/products/:id
export const fetchProductById = createAsyncThunk(
  "product/fetchProductById",
  async (id, { rejectWithValue }) => {
    try {
      const res = await getProductById(id);
      return res.data.product;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to load product");
    }
  }
);

// identifies a search (everything except the page number),
// so a slow answer to an old search cannot overwrite the newer one
const keyOf = (arg) => {
  const { page, ...rest } = arg || {};
  return JSON.stringify(rest);
};
const isMore = (arg) => (Number(arg?.page) || 1) > 1;

const initialState = {
  products: [],
  total: 0,
  page: 1,
  pages: 1,
  hasMore: false,
  queryKey: null,
  selectedProduct: null,
  loading: false, // first page of a search
  loadingMore: false, // next pages
  error: null,
};

const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {
    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state, action) => {
        state.error = null;
        if (isMore(action.meta.arg)) {
          state.loadingMore = true;
        } else {
          state.loading = true;
          state.loadingMore = false;
          state.queryKey = keyOf(action.meta.arg);
        }
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        if (keyOf(action.meta.arg) !== state.queryKey) return; // answer to an older search: ignore

        const { products, total, page, pages, hasMore } = action.payload;
        if (isMore(action.meta.arg)) {
          const seen = new Set(state.products.map((p) => p._id));
          state.products.push(...products.filter((p) => !seen.has(p._id)));
          state.loadingMore = false;
        } else {
          state.products = products;
          state.loading = false;
        }
        state.total = total;
        state.page = page;
        state.pages = pages;
        state.hasMore = Boolean(hasMore);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        if (keyOf(action.meta.arg) !== state.queryKey) return;
        state.loading = false;
        state.loadingMore = false;
        state.error = action.payload;
      })
      .addCase(fetchProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSelectedProduct } = productSlice.actions;
export default productSlice.reducer;
