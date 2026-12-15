import { useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import {
  LuSearch,
  LuUserRound,
  LuShoppingBag,
  LuMenu,
  LuChevronDown,
  LuGift,
  LuArrowRight,
} from "react-icons/lu";
import { shop, detail, ages, adventures, useShop, matches } from "../../catalog";
import { Brand, Modal, Art } from "../UI";

function Search() {
  const { kits, setPanel } = useShop();
  const [term, setTerm] = useState("");
  const navigate = useNavigate();
  const results = term.trim() ? kits.filter((k) => matches(k, term)).slice(0, 5) : [];
  return (
    <Modal title="Find a kit" close={() => setPanel("")}>
      <form
        className="line-form"
        onSubmit={(e) => {
          e.preventDefault();
          navigate(shop("search", term.trim()));
          setPanel("");
        }}
      >
        <input
          aria-label="Search kits"
          placeholder="Search by name, skill or kit code"
          autoFocus
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <button aria-label="Search all" className="btn">
          <LuSearch />
        </button>
      </form>
      {term.trim() && !results.length && <p>No matches. Try “trace” or “colours”.</p>}
      <div className="quick-links">
        {results.map((k) => (
          <Link key={k._id || k.code} to={detail(k)}>
            {k.title}
            <small>{k.code}</small>
          </Link>
        ))}
        {!term.trim() && (
          <Link to="/collections/all">
            Browse all kits <LuArrowRight />
          </Link>
        )}
      </div>
    </Modal>
  );
}
function Menu({ type }) {
  const { kits } = useShop();
  if (type === "age")
    return (
      <div className="quick-links">
        {ages.map((a) => (
          <Link key={a} to={shop("age", a)}>
            {a} <LuArrowRight />
          </Link>
        ))}
      </div>
    );
  return (
    <div className="quick-links">
      <Link to="/collections/all">
        <b>Shop all kits</b>
        <LuArrowRight />
      </Link>
      {adventures.map((a, i) => (
        <Link key={a} to={shop("adventure", a)}>
          <Art n={i + 4} />
          {a}
        </Link>
      ))}
      <Link to={shop("sort", "newest")}>
        New arrivals <LuArrowRight />
      </Link>
      {["skills", "activities"].map((key) => (
        <details key={key}>
          <summary>Shop by {key === "skills" ? "skill" : "activity"}</summary>
          {[...new Set(kits.flatMap((k) => k[key] || []))].map((v) => (
            <Link key={v} to={shop(key === "skills" ? "skill" : "activity", v)}>
              {v}
            </Link>
          ))}
        </details>
      ))}
    </div>
  );
}
export default function Navbar() {
  const { user } = useSelector((s) => s.auth);
  const count = useSelector((s) => s.cart.products.reduce((n, p) => n + p.quantity, 0));
  const { panel, setPanel, list } = useShop();
  const nav = useRef();
  useEffect(() => {
    function outside(e) {
      if (e.key === "Escape" || (e.type === "pointerdown" && !nav.current?.contains(e.target)))
        setPanel("");
    }
    if (panel === "shop" || panel === "age") {
      document.addEventListener("pointerdown", outside);
      document.addEventListener("keydown", outside);
    }
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", outside);
    };
  }, [panel, setPanel]);
  const links = (
    <>
      <Link to="/worksheets">Worksheets</Link>
      <Link to="/schools">
        For Schools{Object.keys(list).length > 0 ? " (" + Object.keys(list).length + ")" : ""}
      </Link>
      <Link to="/about">Our Story</Link>
    </>
  );
  return (
    <header>
      <div className="promo">
        <LuGift />
        Two practice worksheets included with every kit
      </div>
      <div className="wrap nav-bar">
        <button aria-label="Open menu" className="icon hamburger" onClick={() => setPanel("menu")}>
          <LuMenu />
        </button>
        <Brand />
        <nav ref={nav}>
          {["shop", "age"].map((t) => (
            <div className="nav-menu" key={t}>
              <button aria-expanded={panel === t} onClick={() => setPanel(panel === t ? "" : t)}>
                {t === "shop" ? "Shop Kits" : "Shop by Age"} <LuChevronDown />
              </button>
              {panel === t && (
                <div className="drop">
                  <Menu type={t} />
                </div>
              )}
            </div>
          ))}
          {links}
        </nav>
        <div className="tools">
          <button className="icon" aria-label="Search" onClick={() => setPanel("search")}>
            <LuSearch />
          </button>
          <Link aria-label="My account" className="icon account" to={user ? "/profile" : "/login"}>
            <LuUserRound />
          </Link>
          <button
            className="icon bag"
            aria-label={"Shopping cart, " + count + " items"}
            onClick={() => setPanel("cart")}
          >
            <LuShoppingBag />
            <span>{count}</span>
          </button>
        </div>
      </div>
      {panel === "menu" && (
        <Modal side title="Menu" close={() => setPanel("")}>
          <div className="quick-links">
            <details>
              <summary>Shop Kits</summary>
              <Menu type="shop" />
            </details>
            <details>
              <summary>Shop by Age</summary>
              <Menu type="age" />
            </details>
            {links}
            <Link to={user ? "/profile" : "/login"}>My account</Link>
            {user?.role === "admin" && <Link to="/admin">Admin dashboard</Link>}
          </div>
        </Modal>
      )}
      {panel === "search" && <Search />}
    </header>
  );
}
