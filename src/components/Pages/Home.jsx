import { Link } from "react-router-dom";
import { LuArrowRight } from "react-icons/lu";
import { useShop, adventures, shop } from "../../catalog";
import { Art, KitGrid, WorksheetPair } from "../UI";
import Hero from "../Layout/Hero";

const colors = ["#ffe7d9", "#dcf3e8", "#fff0be", "#e4edff", "#e5f3d5", "#efe6ff", "#ffdfde"];
export default function Home() {
  const { kits } = useShop();
  const highlights = ["LLE01A", "LLG06", "LLN04", "LLG24C"].map((c) => kits.find((k) => k.code === c));
  return (
    <>
      <Hero />
      <section className="wrap adventures">
        <h2 className="marked">Choose an adventure</h2>
        <div className="adventure-row">
          {adventures.map((a, i) => (
            <Link key={a} style={{ background: colors[i] }} to={shop("adventure", a)}>
              <Art n={i + 4} />
              <span>{a}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="wrap block-space">
        <div className="spread">
          <h2>Featured kits</h2>
          <Link className="arrow" to="/collections/all">
            View all <LuArrowRight />
          </Link>
        </div>
        <KitGrid items={highlights} />
      </section>
      <section className="mint block-space centered">
        <div className="wrap">
          <Art n={0} />
          <h2>Two worksheets with every kit</h2>
          <p>Practise together with the kit, then take on a new challenge with Pip.</p>
          <WorksheetPair kit={highlights[0]} />
          <Link className="arrow" to="/worksheets">
            Explore the worksheets <LuArrowRight />
          </Link>
        </div>
      </section>
      <section className="wrap school-banner">
        <Art n={12} />
        <div>
          <h2>Learning together in class</h2>
          <p>Choose kits for your classroom and share your list with us.</p>
        </div>
        <Link to="/schools" className="btn">
          School orders <LuArrowRight />
        </Link>
      </section>
    </>
  );
}
