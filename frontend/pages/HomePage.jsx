import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import HeroPage from "../src/components/HeroPage.jsx";
import ProductCard from "../src/components/ProductCard.jsx";
import { money, products } from "../src/catalog.js";

const spotlight = products.find(product => product.id === "maison-delorme") || products[4];

export default function HomePage() {
  return (
    <>
      <HeroPage />
      <section className="container home-featured" aria-labelledby="picks-heading">
        <div className="section-heading">
          <div><p className="eyebrow">Featured wines</p><h2 id="picks-heading">From the cellar</h2></div>
          <Link className="text-link" to="/shop">View all wines <ArrowRightIcon /></Link>
        </div>
        <div className="home-grid">{products.slice(0, 4).map(product => <ProductCard key={product.id} product={product} />)}</div>
      </section>
      <section className="collection-band">
        <div className="container collection-inner">
          <h2>Shop by style</h2>
          <div className="collection-links">{["Red", "White", "Rosé", "Sparkling"].map(style => <Link key={style} to={"/shop?" + new URLSearchParams({style})}>{style} <ArrowRightIcon /></Link>)}</div>
        </div>
      </section>
      {spotlight && (
        <section className="container home-spotlight" aria-labelledby="spotlight-heading">
          <div className="spotlight-photo">
            <img src={spotlight.image} alt={`Bottle of ${spotlight.name}`} loading="lazy" />
          </div>
          <div className="spotlight-copy">
            <p className="eyebrow">Cellar spotlight · {spotlight.region}, {spotlight.country}</p>
            <h2 id="spotlight-heading">{spotlight.name}</h2>
            <p className="spotlight-meta">{spotlight.style} · {spotlight.vintage} · {money(spotlight.price)} / 750 ml</p>
            <p className="spotlight-desc">{spotlight.description}</p>
            <dl className="spotlight-notes">
              <div><dt>Tasting notes</dt><dd>{spotlight.notes}</dd></div>
              <div><dt>At the table</dt><dd>{spotlight.pairing}</dd></div>
            </dl>
            <div className="spotlight-actions">
              <Link className="button" to={`/wine/${spotlight.id}`}>View bottle <ArrowRightIcon /></Link>
              <Link className="text-link" to="/about">Read our cellar story <ArrowRightIcon /></Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
