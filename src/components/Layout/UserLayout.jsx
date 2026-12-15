import { Outlet, useLocation } from "react-router-dom";
import { Suspense, useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { api, read } from "../../api";
import { Store, catalog } from "../../catalog";
import { cartRequest } from "../../redux/slice/cartSlice";
import Navbar from "../Common/Navbar";
import Footer from "../Common/Footer";
import CartDrawer from "./CartDrawer";
import { Modal } from "../UI";

export default function UserLayout() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, retry] = useState(0);
  const [panel, setPanel] = useState("");
  const [preview, setPreview] = useState(null);
  const [list, setList] = useState(() => read("school-list", {}));
  const dispatch = useDispatch();
  const { user, guestId } = useSelector((s) => s.auth);
  const location = useLocation();
  useEffect(() => {
    setPanel("");
    setPreview(null);
  }, [location]);
  useEffect(() => {
    dispatch(cartRequest());
  }, [dispatch, user, guestId]);
  useEffect(() => {
    localStorage.setItem("school-list", JSON.stringify(list));
  }, [list]);
  useEffect(() => {
    let active = true;
    async function load() {
      setStatus("loading");
      const first = await api("products?limit=100");
      const items = [...first.products];
      for (let page = 2; page <= first.totalPages && active; page++) {
        const next = await api("products?limit=100&page=" + page);
        items.push(...next.products);
      }
      if (active) {
        setProducts(items);
        setStatus("ready");
      }
    }
    load().catch(() => {
      if (active) setStatus("offline");
    });
    return () => {
      active = false;
    };
  }, [attempt]);
  const kits = useMemo(() => catalog(products), [products]);
  return (
    <Store.Provider
      value={{
        kits,
        status,
        reload: () => retry((a) => a + 1),
        panel,
        setPanel,
        list,
        setList,
        setPreview,
      }}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Suspense
          fallback={
            <p role="status" className="wrap block-space">
              Loading…
            </p>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      {panel === "cart" && <CartDrawer />}
      {preview && (
        <Modal title={preview.title} close={() => setPreview(null)}>
          <img className="preview" src={preview.src} alt={preview.title} />
        </Modal>
      )}
    </Store.Provider>
  );
}
