import { useRef } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";

// Button/link with a restrained magnetic pull toward the pointer (desktop only).
// Falls back to a plain element on touch devices and under reduced-motion.
export default function MagneticButton({
  to,
  href,
  children,
  className = "",
  strength = 14,
  onClick,
  type,
  ...rest
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  const isTouch =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(hover: none)").matches;
  const magnetic = !reduced && !isTouch;

  const onMove = (e) => {
    if (!magnetic || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    ref.current.style.transform = `translate(${(x / r.width) * strength}px, ${
      (y / r.height) * strength
    }px)`;
  };

  const reset = () => {
    if (ref.current) ref.current.style.transform = "translate(0,0)";
  };

  const shared = {
    ref,
    className: `magnetic ${className}`.trim(),
    onMouseMove: onMove,
    onMouseLeave: reset,
    onClick,
    ...rest,
  };

  if (to) {
    return (
      <Link to={to} {...shared}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} {...shared}>
        {children}
      </a>
    );
  }
  return (
    <button type={type || "button"} {...shared}>
      {children}
    </button>
  );
}
