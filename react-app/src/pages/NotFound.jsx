import { Link } from "react-router-dom";
import PageTransition from "../components/layout/PageTransition.jsx";

export default function NotFound() {
  return (
    <PageTransition>
      <section className="section section-center">
        <div className="container empty-state">
          <h1 style={{ fontSize: "clamp(3rem,12vw,7rem)", margin: 0 }}>404</h1>
          <h2>Page not found</h2>
          <p>The page you're looking for doesn't exist or has moved.</p>
          <Link to="/" className="btn btn-primary">Back to Home</Link>
        </div>
      </section>
    </PageTransition>
  );
}
