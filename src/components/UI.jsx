import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LuMinus, LuPlus, LuX, LuArrowRight } from "react-icons/lu";
import { detail, money, useShop } from "../catalog";
export function Art({ n, className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={"art " + className}
      style={{ backgroundPosition: ((n % 4) * 100) / 3 + "% " + (Math.floor(n / 4) * 100) / 3 + "%" }}
    />
  );
}
export function Brand() {
  return (
    <Link className="brand" to="/">
      <img width="50" height="32" src="/logo.jpg" alt="" />
      Learning Lounge
    </Link>
  );
}
export function Notice({ title, children }) {
  return (
    <div className="wrap block-space centered">
      <Art n={9} />
      <h2>{title}</h2>
      {children || (
        <Link to="/collections/all" className="btn">
          Explore kits <LuArrowRight />
        </Link>
      )}
    </div>
  );
}
export function Modal({ title, close, children, side = false }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={side ? "side" : ""}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog-body">
        <div className="spread">
          <h2>{title}</h2>
          <button className="icon" onClick={close} aria-label="Close">
            <LuX />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Stepper({ value, onChange, max = 99, disabled }) {
  return (
    <div className="stepper">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <LuMinus />
      </button>
      {value}
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <LuPlus />
      </button>
    </div>
  );
}
// Limit speculative downloads on long catalog pages.
function LazyImage({ src, alt, ...props }) {
  const ref = useRef();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <img {...props} ref={ref} alt={alt} src={visible ? src : undefined} />;
}
export function Photo({ src, alt = "", eager = false }) {
  return (
    <img
      src={src && !src.includes("placehold.co") ? src : "/logo.jpg"}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={(e) => {
        if (!e.target.src.endsWith("/logo.jpg")) e.target.src = "/logo.jpg";
      }}
    />
  );
}
export function KitGrid({ items }) {
  return (
    <div className="kit-grid">
      {items.map((k) => (
        <Link className="kit" key={k._id || k.code} to={detail(k)}>
          <div className="kit-photo">
            <LazyImage
              src={k.photos[0] || "/logo.jpg"}
              alt=""
              onError={(e) => {
                if (!e.target.src.endsWith("/logo.jpg")) e.target.src = "/logo.jpg";
              }}
            />
          </div>
          <small>
            {k.code}
            {k.worksheets ? "  ·  2 worksheets included" : ""}
          </small>
          <h3>{k.title}</h3>
          <span className="spread">
            <b>{k.price != null ? money(k.price) : "View kit"}</b>
            <LuArrowRight />
          </span>
        </Link>
      ))}
    </div>
  );
}
export function WorksheetPair({ kit }) {
  const { setPreview } = useShop();
  return (
    <div className="worksheet-pair">
      {["Hands-on Practice", "Practice with Pip"].map((title, i) => {
        const src = "/worksheets/" + kit.code + "-" + i + ".webp";
        return (
          <button key={title} onClick={() => setPreview({ src, title: kit.worksheets[i] })}>
            <span>
              <small>{i ? "02   •   On their own" : "01   •   With the kit"}</small>
              <strong>{title}</strong>
              {kit.worksheets[i]}
              <u>Preview sheet</u>
            </span>
            <LazyImage src={src} width="112" height="159" alt="" />
          </button>
        );
      })}
    </div>
  );
}
