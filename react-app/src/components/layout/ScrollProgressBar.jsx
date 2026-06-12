import { useScrollProgress } from "../../hooks/useScrollProgress.js";

export default function ScrollProgressBar() {
  const p = useScrollProgress();
  return (
    <div className="scroll-progress" style={{ transform: `scaleX(${p})` }} aria-hidden="true" />
  );
}
