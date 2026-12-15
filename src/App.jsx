import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "./redux/slice/authSlice";
import UserLayout from "./components/Layout/UserLayout";
import Home from "./components/Pages/Home";
import { Notice } from "./components/UI";
const Collection = lazy(() => import("./pages/NewCollectionPage"));
const Details = lazy(() => import("./components/Products/ProductDetails"));
const Login = lazy(() => import("./pages/Login"));
const Profile = lazy(() => import("./pages/Profile"));
const Checkout = lazy(() => import("./components/Cart/Checkout"));
const Order = lazy(() => import("./pages/OrderDetailsPage"));
const Info = lazy(() => import("./pages/Info"));
const Admin = lazy(() => import("./components/Admin/AdminLayout"));
function Private({ admin }) {
  const user = useSelector((s) => s.auth.user);
  const location = useLocation();
  if (!user)
    return <Navigate replace to="/login" state={{ from: location.pathname + location.search }} />;
  if (admin && user.role !== "admin") return <Navigate replace to="/profile" />;
  return <Outlet />;
}
function Navigation() {
  const { pathname, hash } = useLocation();
  const dispatch = useDispatch();
  useEffect(() => {
    const end = () => dispatch(logout(true));
    window.addEventListener("session-ended", end);
    return () => window.removeEventListener("session-ended", end);
  }, [dispatch]);
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
    const page = pathname.split("/")[1];
    document.title = page
      ? page[0].toUpperCase() + page.slice(1).replaceAll("-", " ") + " • Learning Lounge"
      : "Learning Lounge • Little Hands at Work";
  }, [pathname, hash]);
  return (
    <Routes>
      <Route element={<UserLayout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login key="login" />} />
        <Route path="register" element={<Login key="register" register />} />
        <Route path="collections/:collection" element={<Collection />} />
        <Route path="product/:id" element={<Details />} />
        {["schools", "about", "support", "worksheets"].map((path) => (
          <Route key={path} path={path} element={<Info page={path} />} />
        ))}
        <Route element={<Private />}>
          <Route path="profile" element={<Profile />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order-confirmation" element={<Order confirmed />} />
          <Route path="order/:id" element={<Order />} />
        </Route>
        <Route path="*" element={<Notice title="Page not found" />} />
      </Route>
      <Route element={<Private admin />}>
        <Route path="/admin/*" element={<Admin />} />
      </Route>
    </Routes>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <p className="wrap block-space" role="status">
            Loading…
          </p>
        }
      >
        <Navigation />
      </Suspense>
    </BrowserRouter>
  );
}
