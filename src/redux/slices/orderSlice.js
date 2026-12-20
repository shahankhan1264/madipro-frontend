import { createSlice } from "@reduxjs/toolkit";

// TODO: fill this in once the Orders backend module is built.

const initialState = {
  orders: [],
  selectedOrder: null,
  loading: false,
  error: null,
};

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {},
});

export default orderSlice.reducer;
