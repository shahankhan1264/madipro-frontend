import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getWishlistApi, addWishlistApi, removeWishlistApi } from "../../services/api";

const msg = (err, fallback) => err.response?.data?.message || fallback;

export const fetchWishlist = createAsyncThunk("wishlist/fetch", async (_, { rejectWithValue }) => {
  try {
    return (await getWishlistApi()).data.products;
  } catch (err) {
    return rejectWithValue(msg(err, "Failed to load wishlist"));
  }
});

export const addToWishlist = createAsyncThunk("wishlist/add", async (productId, { rejectWithValue }) => {
  try {
    return (await addWishlistApi(productId)).data.products;
  } catch (err) {
    return rejectWithValue(msg(err, "Could not add to wishlist"));
  }
});

export const removeFromWishlist = createAsyncThunk("wishlist/remove", async (productId, { rejectWithValue }) => {
  try {
    return (await removeWishlistApi(productId)).data.products;
  } catch (err) {
    return rejectWithValue(msg(err, "Could not remove from wishlist"));
  }
});

const initialState = { items: [], loading: false, error: null };

const setItems = (state, action) => {
  state.loading = false;
  state.items = action.payload;
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchWishlist.fulfilled, setItems)
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addToWishlist.fulfilled, setItems)
      .addCase(removeFromWishlist.fulfilled, setItems)
      .addCase("auth/logout/fulfilled", () => initialState); // clear on logout
  },
});

export default wishlistSlice.reducer;
