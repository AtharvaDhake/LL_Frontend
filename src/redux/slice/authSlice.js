import { createSlice } from "@reduxjs/toolkit";
import { api, read } from "../../api";

function guest() {
  const guestId = "guest_" + crypto.randomUUID();
  localStorage.setItem("guestId", guestId);
  return guestId;
}
const initialState = {
  user: localStorage.getItem("token") ? read("userInfo") : null,
  guestId: localStorage.getItem("guestId") || guest(),
};
const auth = createSlice({
  name: "auth",
  initialState,
  reducers: {
    signedIn(state, { payload }) {
      state.user = payload;
      state.expired = false;
    },
    signedOut(state, { payload }) {
      state.user = null;
      state.guestId = payload.guestId;
      state.expired = payload.expired;
    },
  },
});
export const signIn = (mode, input) => async (dispatch, getState) => {
  const { user, token } = await api("users/" + mode, { method: "POST", body: input });
  localStorage.setItem("userInfo", JSON.stringify(user));
  localStorage.setItem("token", token);
  // Merge before the signed-in cart is requested. An absent guest cart is normal.
  let warning = "";
  try {
    const { products, loading, error } = getState().cart;
    if (products.length || loading || error)
      await api("cart/merge", {
        auth: true,
        method: "POST",
        body: { guestId: getState().auth.guestId },
      });
  } catch (e) {
    if (e.status !== 404)
      warning = "Could not merge your guest cart. Please check your cart before ordering.";
  }
  dispatch(auth.actions.signedIn(user));
  return warning;
};
export const logout =
  (expired = false) =>
  (dispatch) => {
    for (const key of ["userInfo", "token", "cart"]) localStorage.removeItem(key);
    dispatch(auth.actions.signedOut({ guestId: guest(), expired }));
  };
export default auth.reducer;
