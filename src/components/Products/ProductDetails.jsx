import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LuShoppingBag, LuSchool, LuCheck } from "react-icons/lu";
import { cartRequest } from "../../redux/slice/cartSlice";
import { Art, Photo, Notice, KitGrid, Stepper, WorksheetPair } from "../UI";
import { email, money, useShop, shop } from "../../catalog";

export default function Details() {
  const { id } = useParams();
  const { kits, status, reload } = useShop();
  const k = kits.find((item) => item._id === id) || kits.find((item) => item.code === id);
  if (!k && status === "loading") return <p className="wrap block-space">Loading kit…</p>;
  if (!k && status === "offline")
    return (
      <Notice title="Kit details are unavailable">
        <button className="btn" onClick={reload}>
          Retry
        </button>
      </Notice>
    );
  if (!k) return <Notice title="Kit not found" />;
  return <Product key={id} kit={k} />;
}

function Product({ kit: k }) {
  const { kits, status, reload, setPanel, list, setList, setPreview } = useShop();
  const dispatch = useDispatch();
  const [quantity, setQuantity] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [error, setError] = useState("");
  const { products, loading } = useSelector((s) => s.cart);
  const available = k.countInStock - (products.find((p) => p.productId === k._id)?.quantity || 0);
  const related = kits.filter((p) => p !== k && p.adventure && p.adventure === k.adventure).slice(0, 4);
  const key = k.worksheets ? k.code : k._id;
  async function add() {
    setError("");
    const result = await dispatch(cartRequest({ method: "POST", productId: k._id, quantity }));
    if (result.error) setError(result.error.message);
    else {
      setQuantity(1);
      setPanel("cart");
    }
  }
  return (
    <section className="wrap block-space">
      <div className="crumb">
        <Link to="/collections/all">All kits</Link>
        {k.adventure && (
          <>
            {" "}
            / <Link to={shop("adventure", k.adventure)}>{k.adventure}</Link>
          </>
        )}{" "}
        / {k.code}
      </div>
      <div className="product">
        <div>
          <button
            className="product-image"
            disabled={!k.photos.length}
            aria-label="Enlarge product image"
            onClick={() => setPreview({ title: k.title, src: k.photos[photo] })}
          >
            <Photo src={k.photos[photo]} alt={k.title} eager />
          </button>
          {k.photos.length > 1 && (
            <div className="thumbs">
              {k.photos.map((src, i) => (
                <button aria-pressed={i === photo} key={i} onClick={() => setPhoto(i)}>
                  <Photo src={src} alt={"View " + (i + 1)} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="product-info">
          <small>
            {k.code}
            {k.ages?.length ? "  ·  " + k.ages.join(" / ") : ""}
          </small>
          <h1>{k.title}</h1>
          {k.price != null && <h3>{money(k.price)}</h3>}
          <p>{k.description || k.question}</p>
          <div className="tags">
            {(k.learn || k.skills)?.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
          {k.worksheets && (
            <p className="arrow">
              <LuCheck /> Includes two practice worksheets
            </p>
          )}
          {k._id ? (
            <div className="purchase">
              {available > 0 && <Stepper max={available} value={quantity} onChange={setQuantity} />}
              <button className="btn" disabled={loading || available < quantity} onClick={add}>
                <LuShoppingBag />
                {!k.countInStock
                  ? "Out of stock"
                  : available <= 0
                    ? "All available units in cart"
                    : "Add to cart"}
              </button>
            </div>
          ) : status === "loading" ? (
            <p>Checking availability…</p>
          ) : (
            <a
              className="btn"
              href={
                "mailto:" +
                email +
                "?subject=" +
                encodeURIComponent("Availability of " + k.code + " " + k.title)
              }
            >
              Enquire about this kit
            </a>
          )}
          {status === "offline" && (
            <p>
              Live prices unavailable.{" "}
              <button className="text-link" onClick={reload}>
                Retry
              </button>
            </p>
          )}
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {list[key] ? (
            <Link to="/schools" className="arrow">
              <LuCheck /> Saved · View school list
            </Link>
          ) : (
            <button className="arrow" onClick={() => setList({ ...list, [key]: quantity })}>
              <LuSchool />
              Save to school list
            </button>
          )}
        </div>
      </div>
      {k.idea && (
        <div className="try">
          <Art n={0} />
          <div>
            <h3>Try it in class</h3>
            <p>{k.idea}</p>
          </div>
        </div>
      )}
      {k.worksheets && (
        <div className="centered block-space">
          <h2>Inside this kit</h2>
          <p>Start with the wooden kit, then practise with Pip.</p>
          <WorksheetPair kit={k} />
        </div>
      )}
      {related.length > 0 && (
        <>
          <h2>More to explore</h2>
          <KitGrid items={related} />
        </>
      )}
    </section>
  );
}
