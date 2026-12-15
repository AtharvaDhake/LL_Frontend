import { configureStore } from "@reduxjs/toolkit";
import auth from "./slice/authSlice";
import cart from "./slice/cartSlice";
export default configureStore({ reducer: { auth, cart } });
