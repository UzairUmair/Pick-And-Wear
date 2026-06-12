import Reveal from "./Reveal.jsx";

export default function SectionHeading({ eyebrow, title, subtitle, light = false }) {
  return (
    <Reveal className="section-head">
      {eyebrow && <span className={`eyebrow${light ? " light" : ""}`}>{eyebrow}</span>}
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </Reveal>
  );
}
