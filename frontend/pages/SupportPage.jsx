import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRightIcon, CheckCircleIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { contact } from "../src/commerce/model.js";

const questions = [
  ["What happens when I place an order?", <>Checkout creates a demonstration order on this browser. Payment and delivery are simulated. You can review your total before confirming.</>],
  ["Where can I find my orders?", <>Open <Link to="/account">your account</Link> to see the order history available to your local profile. Keep your confirmation number for reference.</>],
  ["How do I find a wine or pairing?", <>Search for a bottle, grape, or region in <Link to="/shop">the shop</Link>. Open a bottle to read its tasting notes and suggested food pairing.</>],
  ["Can I save a bottle for later?", <>Select the heart on any bottle. Your <Link to="/wishlist">wishlist</Link> is saved in this browser for your next visit.</>],
  ["Can I change my cart?", <>Visit <Link to="/cart">your cart</Link> to change the number of bottles or remove a wine before checkout.</>],
];

const topics = ["Wine & food pairing", "Order inquiry", "Cellar recommendation", "General question"];

export default function SupportPage() {
  const [form, setForm] = useState({ name: "", email: "", topic: topics[0], message: "" });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(null);

  function submit(event) {
    event.preventDefault();
    try {
      const sender = contact(form);
      const message = form.message.trim();
      if (!message || message.length > 600) {
        throw new Error("Enter a message of up to 600 characters.");
      }
      setError("");
      setSent({ ...sender, topic: form.topic });
      setForm({ name: "", email: "", topic: topics[0], message: "" });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container page support-page">
      <p className="eyebrow">Support</p><h1>Cellar help</h1>
      <p className="lede">Answers to questions about choosing a bottle, your cart, and demo orders.</p>
      <div className="questions">{questions.map(([q, a]) => <details key={q}><summary>{q}<ChevronDownIcon /></summary><p>{a}</p></details>)}</div>

      <section className="support-inquiry" aria-labelledby="inquiry-heading">
        <h2 id="inquiry-heading">Ask the cellar</h2>
        <p className="support-inquiry-copy">Looking for a dinner pairing or a note on one of our bottles? Send a demo inquiry below.</p>
        {sent ? (
          <div className="support-sent" role="status">
            <CheckCircleIcon aria-hidden="true" />
            <div>
              <strong>Inquiry received</strong>
              <p>Thank you, {sent.name}. Your note about “{sent.topic}” was logged in this demo session (no email was sent).</p>
              <button type="button" className="text-link" onClick={() => setSent(null)}>Send another note</button>
            </div>
          </div>
        ) : (
          <form className="support-form" onSubmit={submit} noValidate autoComplete="off">
            <div className="support-fields">
              <label>
                <span>Full name</span>
                <input type="text" name="name" maxLength={100} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </label>
              <label>
                <span>Email address</span>
                <input type="email" name="email" maxLength={254} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </label>
              <label className="support-wide">
                <span>Topic</span>
                <select name="topic" value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })}>
                  {topics.map(topic => <option key={topic} value={topic}>{topic}</option>)}
                </select>
              </label>
              <label className="support-wide">
                <span>Message</span>
                <textarea name="message" rows="4" maxLength={600} placeholder="Tell us what you’re cooking or what flavors you enjoy"
                  value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
              </label>
            </div>
            {error && <p role="alert" className="support-error">{error}</p>}
            <button type="submit" className="button">Send inquiry <ArrowRightIcon aria-hidden="true" /></button>
          </form>
        )}
      </section>

      <Link to="/shop" className="text-link">Back to the shop <ArrowRightIcon aria-hidden="true" /></Link>
    </div>
  );
}
