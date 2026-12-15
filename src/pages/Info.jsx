import { useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowRight, LuMail, LuTrash2 } from "react-icons/lu";
import { useShop, email, detail, matches } from "../catalog";
import { Art, Photo, Stepper, WorksheetPair } from "../components/UI";

function School() {
  const { kits, list, setList } = useShop();
  const [term, setTerm] = useState("");
  const [note, setNote] = useState("");
  const entries = Object.entries(list).map(([key, qty]) => ({
    key,
    qty,
    kit: kits.find((k) => (k.worksheets ? k.code === key : k._id === key)),
  }));
  const text =
    "Hello Learning Lounge,\n\nPlease share availability and pricing for our school.\n" +
    entries
      .map(({ kit, qty, key }) => qty + " × " + (kit ? kit.code + " " + kit.title : key))
      .join("\n") +
    "\n\nSchool name: \nCity: \nContact: ";
  const results = term.trim() ? kits.filter((k) => matches(k, term)) : [];
  return (
    <div className="school-tool">
      <div className="surface">
        <h2>Choose your kits</h2>
        <p>Search by name or printed code. You can also save a kit from its product page.</p>
        <input
          type="search"
          aria-label="Find school kits"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Try LLE01A or Trace Me"
        />
        <div className="quick-links">
          {results.map((k) => {
            const key = k.worksheets ? k.code : k._id;
            return (
              <button
                key={key}
                onClick={() => {
                  setList({ ...list, [key]: (list[key] || 0) + 1 });
                  setTerm("");
                }}
              >
                {k.code} · {k.title} <b>+ Add</b>
              </button>
            );
          })}
        </div>
        {term && !results.length && <p>No matches found.</p>}
        <Link to="/collections/all" className="arrow">
          Browse all kits <LuArrowRight />
        </Link>
      </div>
      <div className="surface">
        <h2>School list</h2>
        {!entries.length && <p>Save kits here to prepare an enquiry.</p>}
        {entries.map(({ key, qty, kit }) => (
          <div className="cart-line" key={key}>
            <Photo src={kit?.photos[0]} />
            <div>
              {kit ? <Link to={detail(kit)}>{kit.title}</Link> : key}
              <Stepper value={qty} onChange={(v) => setList({ ...list, [key]: v })} max={999} />
            </div>
            <button
              className="icon"
              aria-label="Remove kit"
              onClick={() => {
                const next = { ...list };
                delete next[key];
                setList(next);
              }}
            >
              <LuTrash2 />
            </button>
          </div>
        ))}
        <p>Request a quote by email. This won’t place an order.</p>
        <a
          className="btn"
          href={"mailto:" + email + "?subject=School%20enquiry&body=" + encodeURIComponent(text)}
        >
          <LuMail />
          Prepare email
        </a>
        {entries.length > 0 && (
          <button
            className="text-link"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                setNote("List copied");
              } catch {
                setNote("Use Prepare email to share your list.");
              }
            }}
          >
            Copy list
          </button>
        )}
        <p role="status">{note}</p>
      </div>
    </div>
  );
}
function Worksheets() {
  const { kits } = useShop();
  const [code, setCode] = useState("LLE01A");
  const kit = kits.find((k) => k.code === code);
  return (
    <>
      <p>
        Every catalog kit comes with two worksheets. Use Hands-on Practice alongside the kit, then let
        your child try a new challenge with Pip.
      </p>
      <label>
        Choose a kit
        <select value={code} onChange={(e) => setCode(e.target.value)}>
          {kits
            .filter((k) => k.worksheets)
            .map((k) => (
              <option value={k.code} key={k.code}>
                {k.code} · {k.title}
              </option>
            ))}
        </select>
      </label>
      <WorksheetPair kit={kit} />
      <Link className="btn" to={detail(kit)}>
        View kit <LuArrowRight />
      </Link>
    </>
  );
}
const titles = {
  schools: "For schools",
  worksheets: "Practice with Pip",
  support: "How can we help?",
  about: "Our story",
};
export default function Info({ page }) {
  return (
    <section className="wrap block-space centered info">
      <Art n={{ schools: 12, worksheets: 0, support: 9, about: 15 }[page]} />
      <h1>{titles[page]}</h1>
      {page === "worksheets" && <Worksheets />}
      {page === "schools" && <School />}
      {page === "about" && (
        <>
          <p>
            At Learning Lounge, we make wooden kits that help children learn through play. A row of beads
            becomes a counting game. A trail in a board becomes the first stroke of a letter.
          </p>
          <div className="story">
            <Photo src="/kits/LLN04.webp" alt="Counting and stacking kit" />
            <div>
              <h2>From the kit to the page</h2>
              <p>
                Our kits give little hands a chance to explore first. Families and teachers can try an
                activity together, then watch children use that skill in a fresh way with Pip, our
                butterfly guide.
              </p>
              <Link to="/worksheets" className="arrow">
                Meet Pip <LuArrowRight />
              </Link>
            </div>
          </div>
        </>
      )}
      {page === "support" && (
        <div className="faq">
          <details open>
            <summary>Shipping and returns</summary>
            <p>
              For delivery estimates, share your PIN code and the kits you’re considering. For a return
              or damaged item, email your order number and a description so we can help.
            </p>
          </details>
          <details>
            <summary>How do I pay?</summary>
            <p>
              Our checkout offers cash on delivery. Review your total before confirming and pay when the
              order arrives.
            </p>
          </details>
          <details>
            <summary>Can I order for a school?</summary>
            <Link className="arrow" to="/schools">
              Build a school list <LuArrowRight />
            </Link>
          </details>
          <details>
            <summary>How do I check my order?</summary>
            <Link className="arrow" to="/profile">
              View my orders <LuArrowRight />
            </Link>
          </details>
        </div>
      )}
      <p className="reach">
        Questions? <a href={"mailto:" + email}>{email}</a> ·{" "}
        <a href="tel:+919422928375">+91 94229 28375</a>
      </p>
    </section>
  );
}
