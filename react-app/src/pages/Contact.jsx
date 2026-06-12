import { useState } from "react";
import PageTransition from "../components/layout/PageTransition.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { useCart } from "../context/CartContext.jsx";
import { WHATSAPP_NUMBER, CONTACT_EMAIL } from "../lib/config.js";
import { saveMessageLocal } from "../lib/orders.js";

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };

export default function Contact() {
  const { showToast } = useCart();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Please enter your name.";
    if (!form.message.trim()) e.message = "Please enter a message.";
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = "Enter a valid email.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const now = new Date();
    saveMessageLocal({
      type: "contact",
      id: `MSG-${now.getTime()}`,
      ...form,
      status: "New",
      date: now.toLocaleDateString("en-PK"),
      time: now.toLocaleTimeString("en-PK"),
    });
    showToast("Thanks! Your message has been sent.");
    setForm(EMPTY);
  };

  const waText = encodeURIComponent(
    `Hi Pick & Wear! ${form.message || "I have a question."}${form.name ? ` — ${form.name}` : ""}`
  );

  return (
    <PageTransition>
      <section className="page-head">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Get in Touch</span>
            <h1>Contact Us</h1>
            <p>We usually reply within a few hours.</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container contact-layout">
          <div className="contact-cards">
            <a className="contact-card" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener">
              <span className="contact-icon">💬</span>
              <div><strong>WhatsApp</strong><span>Chat with us instantly</span></div>
            </a>
            <a className="contact-card" href={`mailto:${CONTACT_EMAIL}`}>
              <span className="contact-icon">✉️</span>
              <div><strong>Email</strong><span>{CONTACT_EMAIL}</span></div>
            </a>
            <div className="contact-card">
              <span className="contact-icon">🚚</span>
              <div><strong>Delivery</strong><span>Nationwide across Pakistan</span></div>
            </div>
          </div>

          <form className="contact-form" onSubmit={submit} noValidate>
            <h3>Send a Message</h3>
            <div className="field-grid">
              <div className={`field${errors.name ? " has-error" : ""}`}>
                <label htmlFor="name">Name <span className="req">*</span></label>
                <input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>
              <div className={`field${errors.email ? " has-error" : ""}`}>
                <label htmlFor="email">Email</label>
                <input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>
              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input id="phone" type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="subject">Subject</label>
                <input id="subject" value={form.subject} onChange={(e) => set("subject", e.target.value)} />
              </div>
            </div>
            <div className={`field${errors.message ? " has-error" : ""}`}>
              <label htmlFor="message">Message <span className="req">*</span></label>
              <textarea id="message" rows={4} value={form.message} onChange={(e) => set("message", e.target.value)} />
              {errors.message && <span className="field-error">{errors.message}</span>}
            </div>
            <div className="checkout-actions">
              <button type="submit" className="btn btn-primary">Send Message</button>
              <a className="btn btn-gold" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`} target="_blank" rel="noopener">
                Send on WhatsApp
              </a>
            </div>
          </form>
        </div>
      </section>
    </PageTransition>
  );
}
