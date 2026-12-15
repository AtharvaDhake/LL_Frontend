import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { api } from "../../api";
import { money } from "../../catalog";
import { clearCart, cartRequest } from "../../redux/slice/cartSlice";
import { Items } from "../Layout/CartDrawer";
import { Notice } from "../UI";
const fields = [
  ["firstName", "First name", "given-name"],
  ["lastName", "Last name", "family-name"],
  ["address", "Street address", "street-address"],
  ["city", "City", "address-level2"],
  ["postalCode", "PIN code", "postal-code", "[0-9]{6}"],
  ["country", "Country", "country-name"],
  ["phone", "Mobile number", "tel", "[0-9]{10}"],
];
export default function Checkout() {
  const { products, totalPrice, loading, error } = useSelector((s) => s.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  if (loading && !products.length) return <p className="wrap block-space">Loading your cart…</p>;
  if (error)
    return (
      <Notice title={error}>
        <button className="btn" onClick={() => dispatch(cartRequest())}>
          Reload cart
        </button>
      </Notice>
    );
  if (!products.length) return <Notice title="Your cart is empty" />;
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setProblem("");
    setBusy(true);
    try {
      if (!session) {
        const shippingAddress = Object.fromEntries(new FormData(e.currentTarget));
        const data = await api("checkout", {
          auth: true,
          method: "POST",
          body: { checkoutItems: products, shippingAddress, paymentMethod: "COD" },
        });
        setSession(data);
      } else {
        const order = await api("checkout/" + session._id + "/finalize", { method: "POST", auth: true });
        dispatch(clearCart());
        navigate("/order-confirmation?id=" + order._id, { replace: true });
      }
    } catch (e) {
      setProblem(e.message);
    } finally {
      setBusy(false);
    }
  }
  const ready =
    session &&
    products.length === session.checkoutItems.length &&
    products.every((p) =>
      session.checkoutItems.some((i) => p.productId === i.productId && p.quantity === i.quantity),
    );
  return (
    <section className="wrap block-space">
      <h1>Checkout</h1>
      <form className="columns checkout" onSubmit={submit}>
        <div className="surface form">
          <h2>Delivery details</h2>
          <fieldset className="pair" disabled={!!session || busy}>
            {fields.map(([name, label, autoComplete, pattern]) => (
              <label key={name}>
                {label}
                <input
                  {...{ name, autoComplete, pattern }}
                  inputMode={pattern ? "numeric" : "text"}
                  title={pattern ? (name === "phone" ? "Enter 10 digits" : "Enter 6 digits") : undefined}
                  required
                  readOnly={name === "country"}
                  defaultValue={name === "country" ? "India" : ""}
                />
              </label>
            ))}
          </fieldset>
          {session && (
            <button type="button" className="text-link" disabled={busy} onClick={() => setSession(null)}>
              Edit details
            </button>
          )}
        </div>
        <div className="surface form">
          <h2>Order summary</h2>
          <Items items={ready ? session.checkoutItems : products} />
          <h3 className="spread">
            Total <span>{money(ready ? session.totalPrice : totalPrice)}</span>
          </h3>
          <p>Cash on delivery. Pay when your order arrives.</p>
          {session && !ready && (
            <p className="error">Cart changed. Edit details and review your updated order.</p>
          )}
          {problem && (
            <p className="error" role="alert">
              {problem}
            </p>
          )}
          <button className="btn" disabled={busy || loading || (!!session && !ready)}>
            {busy ? "Please wait…" : session ? "Place order" : "Review order"}
          </button>
        </div>
      </form>
    </section>
  );
}
