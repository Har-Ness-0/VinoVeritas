import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@heroicons/react/24/outline";

export default function HeroPage() {
  return (
    <section className="heroSection" aria-labelledby="hero-title">
      <img className="heroImg" src="/images/cellar.webp" alt="" width="1800" height="690" fetchPriority="high" />
      <div className="hero-copy">
        <p className="heroTextDesc">Sip, savor, repeat</p>
        <h1 id="hero-title">The Best wine is here</h1>
        <Link className="button hero-button" to="/shop">Explore the wines <ArrowRightIcon /></Link>
      </div>
    </section>
  );
}
