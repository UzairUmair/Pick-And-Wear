import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import PageTransition from "../components/layout/PageTransition.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { WHATSAPP_NUMBER } from "../lib/config.js";

const FAQS = [
  { q: "How do I place an order?", a: "Browse the shop, add items to your cart, then go to checkout and fill in your delivery details. We'll confirm your order shortly after." },
  { q: "What payment methods do you accept?", a: "We offer Cash on Delivery (COD) only — you pay in cash when your order arrives at your doorstep. No advance payment or card details are required." },
  { q: "How long does delivery take?", a: "Orders are typically delivered within 3–5 business days across Pakistan, depending on your city and area." },
  { q: "How much is shipping?", a: "Shipping is a flat Rs. 200, and it's free on orders over Rs. 3,000." },
  { q: "Can I track my order?", a: "Yes. Visit the Track Order page and enter your Order ID (it starts with PW-) to see your latest delivery status." },
  { q: "How do I change or cancel my order?", a: "Contact us on WhatsApp as soon as possible with your Order ID and we'll help adjust or cancel before dispatch." },
  { q: "What if an item arrives damaged?", a: "Message us on WhatsApp with your Order ID and a photo, and our support team will make it right." },
];

function FaqItem({ item, open, onToggle }) {
  return (
    <div className={`faq-item${open ? " open" : ""}`}>
      <button className="faq-q" aria-expanded={open} onClick={onToggle}>
        <span>{item.q}</span>
        <span className="faq-icon" aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="faq-a"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <p>{item.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Help() {
  const [open, setOpen] = useState(0);
  return (
    <PageTransition>
      <section className="page-head">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Support</span>
            <h1>Help &amp; FAQs</h1>
            <p>Answers to the questions we hear most often.</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container narrow">
          <div className="faq-wrap">
            {FAQS.map((f, i) => (
              <FaqItem key={f.q} item={f} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
            ))}
          </div>
          <Reveal className="help-cta">
            <p>Still need help?</p>
            <a className="btn btn-primary" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener">
              Chat on WhatsApp
            </a>
            <Link className="btn btn-ghost" to="/contact">Contact Us</Link>
          </Reveal>
        </div>
      </section>
    </PageTransition>
  );
}
