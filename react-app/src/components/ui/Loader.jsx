// Lightweight suspense fallback for lazy routes and the 3D scene.
export default function Loader({ label = "Loading" }) {
  return (
    <div className="pw-loader" role="status" aria-live="polite">
      <span className="pw-loader-ring" aria-hidden="true" />
      <span className="pw-loader-label">{label}…</span>
    </div>
  );
}
