import { Link } from "react-router-dom";
import { LuArrowRight, LuSchool } from "react-icons/lu";
import { Art } from "../UI";

export default function Hero() {
  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div className="intro">
          <h1>
            Little Hands
            <br />
            <span>
              at Work
              <svg viewBox="0 0 300 22" aria-hidden="true">
                <path d="M4 16Q118 -4 294 9Q297 10 293 12Q144 9 20 21Z" fill="#ffbd38" />
              </svg>
            </span>
          </h1>
          <p>Hands-on wooden learning kits that spark curiosity and build real skills through play.</p>
          <div className="actions">
            <Link className="btn" to="/collections/all">
              Shop all kits <LuArrowRight />
            </Link>
            <Link className="btn outline" to="/schools">
              <LuSchool /> For schools
            </Link>
          </div>
        </div>
        <div className="hero-art">
          <svg aria-hidden="true" width="0" height="0">
            <defs>
              <clipPath id="organic" clipPathUnits="objectBoundingBox">
                <path d="M.04 .42 C.064 .26 .15 .126 .33 .073 S.65 -.035 .806 .054 S1.006 .307 .984 .514 S.927 .867 .768 .925 S.522 .932 .385 .975 S.081 .961 .031 .812 S.019 .589 .04 .42" />
              </clipPath>
            </defs>
          </svg>
          <img
            src="/play-1380.webp"
            srcSet="/play-720.webp 720w, /play-1380.webp 1380w"
            sizes="(max-width: 760px) 94vw, 52vw"
            width="1380"
            height="920"
            fetchPriority="high"
            alt="A child enjoying a counting activity with a wooden stacking board"
          />
          <div className="flight" aria-hidden="true">
            <Art n={1} />
            <svg viewBox="0 0 164 93" fill="none">
              <path
                d="M2 71 C58 118 114 6 62 34 C29 56 117 98 158 5"
                stroke="#369688"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeDasharray="5 7"
              />
            </svg>
          </div>
          <svg className="rays" viewBox="0 0 90 90" aria-hidden="true">
            <path
              d="M14 39L25 5M38 55L69 24M51 78L83 70"
              stroke="#ffac31"
              strokeWidth="9"
              strokeLinecap="round"
            />
          </svg>
          <svg className="twinkle" viewBox="0 0 100 100" aria-hidden="true">
            <path
              d="M41 15Q43 48 76 54Q45 57 37 94Q34 60 4 54Q37 48 41 15"
              fill="#ffca46"
              stroke="#fff"
              strokeWidth="4"
            />
            <path d="M78 1Q80 19 98 21Q81 25 77 42Q74 24 58 21Q76 18 78 1" fill="#ff8169" />
          </svg>
        </div>
      </div>
      <svg className="wave" viewBox="0 0 1440 55" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 17 Q175 63 393 30 T760 24 T1142 28 T1440 17V55H0Z" fill="white" />
      </svg>
    </section>
  );
}
