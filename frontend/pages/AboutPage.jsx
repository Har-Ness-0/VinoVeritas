import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@heroicons/react/24/outline";

export default function AboutPage() {
  return (
    <div className="container page about-page">
      <div className="about-intro">
        <div>
          <p className="eyebrow">About VinoVeritas</p>
          <h1>A place for wine <br />at the table.</h1>
          <p className="lede">A bottle is easier to choose when you can picture the meal, the people, and the first sip.</p>
          <p>Our cellar brings together wines by style and place. Each bottle has a short tasting note and a food pairing, so you can find something for a familiar recipe or try a grape you’ve never poured.</p>
          <Link to="/shop" className="button">Explore the wines <ArrowRightIcon /></Link>
        </div>
        <figure className="about-photo"><img src="/images/wine-table.webp" alt="Wine glasses, grapes, and bottles beside an oak barrel" width="800" height="766" /></figure>
      </div>
      <div className="about-guide">
        <h2>Finding your bottle</h2>
        <div><h3>Start with a style</h3><p>Browse reds, whites, rosés, or sparkling wines. Narrow the selection to a region or grape using search.</p></div>
        <div><h3>Read the tasting notes</h3><p>Look for flavors you enjoy, from red cherry to crisp citrus. Save bottles to your wishlist for the next time you gather.</p></div>
      </div>
    </div>
  );
}
