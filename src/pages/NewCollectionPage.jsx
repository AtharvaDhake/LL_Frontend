import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { LuSlidersHorizontal } from "react-icons/lu";
import { adventures, matches, useShop, ages } from "../catalog";
import { KitGrid, Modal, Notice } from "../components/UI";

export default function Collection() {
  const { kits, status, reload } = useShop();
  const [params, set] = useSearchParams();
  const [open, setOpen] = useState(false);
  const get = (k) => params.get(k) || "";
  const unique = (key) => [...new Set(kits.flatMap((k) => k[key] || []))];
  const filters = [
    ["adventure", "Adventure", adventures],
    ["age", "Age group", [...new Set([...ages, ...unique("ages")])]],
    ["skill", "Skill", unique("skills")],
    ["activity", "Activity", unique("activities")],
  ];
  const search = get("search"),
    sort = get("sort");
  const items = kits.filter(
    (k) =>
      matches(k, search) &&
      (!get("adventure") || k.adventure === get("adventure")) &&
      ["age", "skill", "activity"].every(
        (f) =>
          !get(f) ||
          get(f)
            .split(",")
            .some((v) => k[f === "activity" ? "activities" : f + "s"]?.includes(v)),
      ) &&
      (!get("minPrice") || k.price >= +get("minPrice")) &&
      (!get("maxPrice") || k.price <= +get("maxPrice")),
  );
  if (sort.startsWith("price"))
    items.sort((a, b) =>
      a.price == null
        ? 1
        : b.price == null
          ? -1
          : (a.price - b.price) * (sort === "price_desc" ? -1 : 1),
    );
  if (sort.startsWith("name"))
    items.sort((a, b) => a.title.localeCompare(b.title) * (sort === "name_desc" ? -1 : 1));
  if (sort === "newest") items.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  function update(fields) {
    const p = new URLSearchParams(params);
    for (const [key, value] of Object.entries(fields)) value ? p.set(key, value) : p.delete(key);
    p.delete("page");
    set(p);
  }
  const panel = (
    <div className="filters">
      {filters.map(([key, title, values]) => (
        <label key={key}>
          {title}
          <select value={get(key)} onChange={(e) => update({ [key]: e.target.value })}>
            <option value="">All</option>
            {values.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      ))}
      <form
        key={get("minPrice") + "-" + get("maxPrice")}
        onSubmit={(e) => {
          e.preventDefault();
          update(Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        <label>Price range (₹)</label>
        <div className="price-range">
          {["min", "max"].map((v) => (
            <input
              key={v}
              name={v + "Price"}
              type="number"
              min="0"
              placeholder={v}
              aria-label={v + " price"}
              defaultValue={get(v + "Price")}
            />
          ))}
        </div>
        <button className="text-link">Apply price</button>
      </form>
      <button onClick={() => set({})} className="text-link">
        Clear all filters
      </button>
    </div>
  );
  return (
    <section className="wrap block-space">
      <Link className="text-link" to="/">
        Home
      </Link>
      <h1>
        {search
          ? "Results for “" + search + "”"
          : get("adventure") || get("age") || (sort === "newest" ? "New arrivals" : "All learning kits")}
      </h1>
      <div className="spread results-bar">
        <button className="btn outline filter-button" onClick={() => setOpen(true)}>
          <LuSlidersHorizontal />
          Filters
        </button>
        <b aria-live="polite">{items.length} kits</b>
        <select value={sort} aria-label="Sort kits" onChange={(e) => update({ sort: e.target.value })}>
          <option value="">Catalog order</option>
          <option value="newest">Newest first</option>
          <option value="price_asc">Price, low to high</option>
          <option value="price_desc">Price, high to low</option>
          <option value="name_asc">Name, A–Z</option>
          <option value="name_desc">Name, Z–A</option>
        </select>
      </div>
      {status === "offline" && (
        <p role="status">
          Showing the printed catalog. Live prices are unavailable.{" "}
          <button className="text-link" onClick={reload}>
            Retry
          </button>
        </p>
      )}
      <div className="collection">
        <aside>{panel}</aside>
        {open && (
          <Modal side title="Filter kits" close={() => setOpen(false)}>
            {panel}
            <button className="btn wide" onClick={() => setOpen(false)}>
              View {items.length} kits
            </button>
          </Modal>
        )}
        {items.length ? (
          <KitGrid items={items} />
        ) : status === "loading" ? (
          <p>Loading kits…</p>
        ) : (
          <Notice title="No kits match your filters">
            <button className="btn" onClick={() => set({})}>
              Show all kits
            </button>
          </Notice>
        )}
      </div>
    </section>
  );
}
