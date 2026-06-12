import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Reset scroll position on navigation (skips hash links). Browser back/forward
// still works because this only fires on pathname change, not on popstate alone.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash]);
  return null;
}
