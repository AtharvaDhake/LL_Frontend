import { useState } from "react";
import { Navigate, NavLink, Link, Route, Routes, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LuArrowUpRight, LuTrash2, LuPencil } from "react-icons/lu";
import { api } from "../../api";
import { money, listingPhoto } from "../../catalog";
import { Brand, Photo, Notice } from "../UI";
import { logout } from "../../redux/slice/authSlice";
import { useResource } from "../../useResource";

import ProductForm from "../../pages/Admin/EditProductPage";
import "./admin.css";

const routes = { orders: "Orders", products: "Products", users: "Users" };
const statuses = ["Processing", "Shipped", "Delivered", "Cancelled"];
export default function Admin() {
  const dispatch = useDispatch();
  return (
    <div className="admin">
      <header>
        <div className="wrap spread">
          <Brand />
          <Link className="arrow" to="/">
            Visit shop <LuArrowUpRight />
          </Link>
        </div>
      </header>
      <div className="wrap admin-frame">
        <aside>
          <NavLink end to="/admin">
            Overview
          </NavLink>
          {Object.entries(routes).map(([k, title]) => (
            <NavLink key={k} to={"/admin/" + k}>
              {title}
            </NavLink>
          ))}
          <button onClick={() => dispatch(logout())}>Sign out</button>
        </aside>
        <main>
          <Routes>
            <Route index element={<Dashboard />} />
            {Object.keys(routes).map((k) => (
              <Route path={k} key={k} element={<Management key={k} kind={k} />} />
            ))}
            <Route path="products/create" element={<ProductForm />} />
            <Route path="products/:id/edit" element={<Edit />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function Edit() {
  const { id } = useParams();
  const { data, error } = useResource("products/" + encodeURIComponent(id));
  if (!data) return <p role="status">{error || "Loading product…"}</p>;
  return <ProductForm item={data} />;
}
function Dashboard() {
  const orders = useResource("admin/orders");
  const products = useResource("admin/products");
  if (orders.error || products.error)
    return (
      <Notice title="Dashboard unavailable">
        <button
          className="btn"
          onClick={() => {
            orders.reload();
            products.reload();
          }}
        >
          Retry
        </button>
      </Notice>
    );
  if (!orders.data || !products.data) return <p>Loading overview…</p>;
  const recent = [...orders.data].sort(newest);
  const paid = recent
    .filter((o) => o.isPaid && o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.totalPrice, 0);
  return (
    <>
      <h1>Store overview</h1>
      <div className="stats">
        {[
          ["Collected", money(paid)],
          ["Orders", recent.length],
          ["Products", products.data.length],
          ["Processing", recent.filter((o) => o.status === "Processing").length],
        ].map(([label, value]) => (
          <div key={label}>
            {label}
            <h2>{value}</h2>
          </div>
        ))}
      </div>
      <div className="surface">
        <div className="spread">
          <h2>Recent orders</h2>
          <Link className="arrow" to="/admin/orders">
            View all
          </Link>
        </div>
        {recent.slice(0, 6).map((o) => (
          <Link key={o._id} className="order-row" to={"/order/" + o._id}>
            <b>#{o._id.slice(-8)}</b>
            {o.user?.name}
            <span>{o.status}</span>
            {money(o.totalPrice)}
          </Link>
        ))}
        {!recent.length && <p>No orders yet.</p>}
      </div>
    </>
  );
}
function newest(a, b) {
  return new Date(b.createdAt) - new Date(a.createdAt);
}
function Role({ value, onChange, disabled }) {
  return (
    <select aria-label="Role" name="role" value={value} onChange={onChange} disabled={disabled}>
      <option value="customer">Customer</option>
      <option value="admin">Admin</option>
    </select>
  );
}
function Management({ kind }) {
  const { data, error, reload } = useResource("admin/" + kind);
  const { user } = useSelector((s) => s.auth);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState(false);
  const products = kind === "products",
    orders = kind === "orders";
  const rows = (data || [])
    .filter(
      (r) =>
        [r.name, r.email, r.productCode, r._id, r.user?.name, r.user?.email].some((v) =>
          v?.toLowerCase().includes(search.trim().toLowerCase()),
        ) &&
        (!filter ||
          r.status === filter ||
          r.role === filter ||
          (filter === "low" && r.countInStock < 5)),
    )
    .sort(newest);
  async function save(id, body, method = "PUT") {
    if (busy) return;
    if (method === "DELETE" && !confirm("Permanently delete this record?")) return;
    setNote("");
    setBusy(true);
    try {
      await api("admin/" + kind + (id ? "/" + id : ""), { method, auth: true, body });
      setAdding(false);
      reload();
    } catch (e) {
      setNote(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="spread">
        <h1>{routes[kind]}</h1>
        {products ? (
          <Link className="btn" to="create">
            Add product
          </Link>
        ) : (
          !orders && (
            <button className="btn" onClick={() => setAdding(!adding)}>
              {adding ? "Cancel" : "Add user"}
            </button>
          )
        )}
      </div>
      {adding && (
        <form
          className="surface form"
          onSubmit={(e) => {
            e.preventDefault();
            save("", Object.fromEntries(new FormData(e.currentTarget)), "POST");
          }}
        >
          <label>
            Name
            <input name="name" required />
          </label>
          <label>
            Email
            <input type="email" name="email" required />
          </label>
          <label>
            Password
            <input type="password" autoComplete="new-password" name="password" minLength="8" required />
          </label>
          <label>
            Role
            <Role />
          </label>
          <button className="btn" disabled={busy}>
            Create user
          </button>
        </form>
      )}
      <div className="admin-search">
        <input
          type="search"
          aria-label="Search records"
          placeholder={"Search " + kind}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select aria-label="Filter records" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All {kind}</option>
          {orders ? (
            statuses.map((s) => <option key={s}>{s}</option>)
          ) : products ? (
            <option value="low">Low stock</option>
          ) : (
            <>
              <option value="admin">Admins</option>
              <option value="customer">Customers</option>
            </>
          )}
        </select>
      </div>
      {note && (
        <p className="error" role="alert">
          {note}
        </p>
      )}
      {error ? (
        <p role="alert">
          {error} <button onClick={reload}>Retry</button>
        </p>
      ) : !data ? (
        <p>Loading…</p>
      ) : (
        <div className="surface records">
          <p>
            {rows.length} {kind}
          </p>
          {rows.map((row) => (
            <div className="record" key={row._id}>
              {orders ? (
                <>
                  <div>
                    <Link className="text-link" to={"/order/" + row._id}>
                      #{row._id.slice(-8)}
                    </Link>
                    <p>
                      {row.user?.name || "Former customer"} ·{" "}
                      {new Date(row.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div>
                    {money(row.totalPrice)}
                    <p>
                      {row.isPaid
                        ? "Paid"
                        : row.status === "Cancelled"
                          ? "Cancelled"
                          : "Pending collection"}
                    </p>
                  </div>
                  <select
                    aria-label="Order status"
                    value={row.status}
                    disabled={busy}
                    onChange={(e) => save(row._id, { status: e.target.value })}
                  >
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  {row.status === "Delivered" && row.paymentMethod === "COD" && !row.isPaid && (
                    <button
                      className="text-link"
                      disabled={busy}
                      onClick={() => {
                        if (confirm("Confirm receipt of " + money(row.totalPrice) + " in cash?"))
                          save(row._id, { collected: true });
                      }}
                    >
                      Record cash
                    </button>
                  )}
                </>
              ) : (
                <>
                  {products && <Photo src={listingPhoto(row)} />}
                  <div>
                    <b>{row.name}</b>
                    <p>{products ? row.productCode : row.email}</p>
                  </div>
                  {products ? (
                    <>
                      <div>
                        {money(row.price)}
                        <p>{row.countInStock} left</p>
                      </div>
                      <Link className="icon" aria-label={"Edit " + row.name} to={row._id + "/edit"}>
                        <LuPencil />
                      </Link>
                    </>
                  ) : (
                    <Role
                      value={row.role}
                      onChange={(e) => save(row._id, { role: e.target.value })}
                      disabled={busy || row._id === user._id}
                    />
                  )}
                  <button
                    className="icon"
                    aria-label={"Delete " + row.name}
                    disabled={busy || row._id === user._id}
                    onClick={() => save(row._id, null, "DELETE")}
                  >
                    <LuTrash2 />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
