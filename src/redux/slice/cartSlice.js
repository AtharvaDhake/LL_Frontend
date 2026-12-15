import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../api";

export const cartRequest = createAsyncThunk(
  "cart/request",
  async ({ method = "GET", ...values } = {}, { getState }) => {
    const { user, guestId } = getState().auth;
    const owner = user ? { userId: user._id } : { guestId };
    if (method === "GET") return api("cart?" + new URLSearchParams(owner), { auth: !!user });
    return api("cart", { auth: !!user, method, body: { ...owner, ...values } });
  },
);
const empty = { products: [], totalPrice: 0, loading: false, error: null };
const cart = createSlice({
  name: "cart",
  initialState: empty,
  reducers: { clearCart: () => empty },
  extraReducers: (b) =>
    b
      .addCase(cartRequest.pending, (s, a) => {
        s.loading = true;
        s.requestId = a.meta.requestId;
        s.error = null;
      })
      .addCase(cartRequest.fulfilled, (s, a) => {
        if (a.meta.requestId === s.requestId)
          return { ...empty, products: a.payload.products, totalPrice: a.payload.totalPrice };
      })
      .addCase(cartRequest.rejected, (s, a) => {
        if (a.meta.requestId === s.requestId) {
          s.loading = false;
          s.error = a.error.message;
        }
      })
      .addCase("auth/signedOut", () => empty),
});
export const { clearCart } = cart.actions;
export default cart.reducer;
