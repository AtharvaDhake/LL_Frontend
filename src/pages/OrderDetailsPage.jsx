import { Link, useParams, useSearchParams } from "react-router-dom";
import { money } from "../catalog";
import { useResource } from "../useResource";
import { Items } from "../components/Layout/CartDrawer";
import { Notice, Art } from "../components/UI";

export default function Order({ confirmed }) {
  const { id } = useParams();
  const [params] = useSearchParams();
  const key = id || params.get("id");
  const { data: o, error, reload } = useResource(key ? "orders/" + encodeURIComponent(key) : null);
  if (!key)
    return (
      <Notice title="Find this order in your account">
        <Link to="/profile" className="btn">
          My orders
        </Link>
      </Notice>
    );
  if (error)
    return (
      <Notice title={error}>
        <button className="btn" onClick={reload}>
          Retry
        </button>
      </Notice>
    );
  if (!o)
    return (
      <p role="status" className="wrap block-space">
        Loading order…
      </p>
    );
  const a = o.shippingAddress;
  return (
    <section className="wrap block-space receipt">
      {confirmed && <Art n={0} />}
      <h1>{confirmed ? "Thank you for your order!" : "Order details"}</h1>
      <div className="surface form">
        <div className="spread">
          <b>#{o._id.slice(-8)}</b>
          <b>{o.status}</b>
        </div>
        <p>{new Date(o.createdAt).toLocaleDateString("en-IN")}</p>
        <Items items={o.orderItems} />
        <h3 className="spread">
          Total <span>{money(o.totalPrice)}</span>
        </h3>
        <p>
          {o.paymentMethod === "COD" ? "Cash on delivery" : o.paymentMethod} ·{" "}
          {o.isPaid ? "Paid" : o.status === "Cancelled" ? "Cancelled" : "Payment pending"}
        </p>
        <h3>Delivery address</h3>
        <p>
          {a.firstName} {a.lastName}
          <br />
          {a.address}, {a.city} {a.postalCode}, {a.country}
          <br />
          {a.phone}
        </p>
        <Link to="/profile" className="text-link">
          View all orders
        </Link>
      </div>
    </section>
  );
}
