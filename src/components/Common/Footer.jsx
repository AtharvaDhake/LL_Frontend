import { Link } from "react-router-dom";
import { email, shop } from "../../catalog";
import { Brand } from "../UI";
import { useState } from "react";
import { api } from "../../api";
import { LuArrowRight } from "react-icons/lu";

export default function Footer() {
  const [note, setNote] = useState("");
  async function subscribe(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setNote("Joining…");
    try {
      await api("subscribe", {
        method: "POST",
        body: { email: form.elements.namedItem("email").value },
      });
      setNote("Thanks for joining!");
      form.reset();
    } catch (err) {
      setNote(err.message);
    }
  }
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Brand />
            <p>Little Hands at Work</p>
            <a href={"mailto:" + email}>{email}</a>
          </div>
          <div>
            <b>Explore</b>
            <Link to="/collections/all">All kits</Link>
            <Link to={shop("sort", "newest")}>New arrivals</Link>
            <Link to="/worksheets">Worksheets</Link>
            <Link to="/schools">School orders</Link>
          </div>
          <div>
            <b>Help</b>
            <Link to="/about">Our story</Link>
            <Link to="/profile">My orders</Link>
            <Link to="/support">FAQs &amp; contact</Link>
            <Link to="/support">Shipping &amp; returns</Link>
          </div>
          <div>
            <b>Stay in the loop</b>
            <p>New kits and ideas for playful learning.</p>
            <form className="line-form" onSubmit={subscribe}>
              <input
                type="email"
                required
                aria-label="Newsletter email"
                name="email"
                placeholder="Your email"
              />
              <button aria-label="Subscribe" disabled={note === "Joining…"} className="btn">
                <LuArrowRight />
              </button>
            </form>
            <span role="status">{note}</span>
          </div>
        </div>
        <div className="copyright">
          © {new Date().getFullYear()} Learning Lounge. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
