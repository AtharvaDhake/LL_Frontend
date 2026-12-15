import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useState } from "react";
import { LuArrowRight } from "react-icons/lu";
import { money } from "../catalog";
import { api } from "../api";
import { logout } from "../redux/slice/authSlice";
import { useResource } from "../useResource";

export default function Profile() {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const { data, error, reload } = useResource("orders/my-orders");
  const [note, setNote] = useState("");
  async function change(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    if (body.newPassword !== body.confirm) return setNote("Passwords don’t match.");
    setNote("Saving…");
    try {
      await api("users/change-password", { method: "PUT", body, auth: true });
      form.reset();
      setNote("Password updated.");
    } catch (e) {
      setNote(e.message);
    }
  }
  return (
    <section className="wrap block-space">
      <h1>My account</h1>
      <div className="columns">
        <div className="surface form">
          <h3>{user.name}</h3>
          <p>{user.email}</p>
          {user.role === "admin" && (
            <Link className="btn" to="/admin">
              Admin dashboard
            </Link>
          )}
          <details>
            <summary>Change password</summary>
            <form className="form" onSubmit={change}>
              <label>
                Current password
                <input type="password" name="currentPassword" required autoComplete="current-password" />
              </label>
              <label>
                New password
                <input
                  type="password"
                  name="newPassword"
                  required
                  minLength="8"
                  autoComplete="new-password"
                />
              </label>
              <label>
                Confirm password
                <input type="password" name="confirm" required autoComplete="new-password" />
              </label>
              <button className="btn" disabled={note === "Saving…"}>
                Save password
              </button>
              <p role="status">{note}</p>
            </form>
          </details>
          <button className="btn outline" onClick={() => dispatch(logout())}>
            Sign out
          </button>
        </div>
        <div className="surface form">
          <h2>My orders</h2>
          {error ? (
            <p role="alert">
              {error}{" "}
              <button className="text-link" onClick={reload}>
                Retry
              </button>
            </p>
          ) : !data ? (
            <p>Loading orders…</p>
          ) : data.length === 0 ? (
            <p>
              No orders yet.{" "}
              <Link className="text-link" to="/collections/all">
                Explore kits
              </Link>
            </p>
          ) : (
            data.map((order) => (
              <Link className="order-row" key={order._id} to={"/order/" + order._id}>
                <div>
                  <b>#{order._id.slice(-8)}</b>
                  <p>{new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                <span>{order.status}</span>
                <b>{money(order.totalPrice)}</b>
                <LuArrowRight />
              </Link>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
