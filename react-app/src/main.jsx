import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { CartProvider } from "./context/CartContext.jsx";
import App from "./App.jsx";
// app.css is the single source of truth for the redesign. The legacy global.css
// (the original site's 57KB stylesheet) is intentionally NOT imported — its
// class names collide with the new design system. It remains on disk only as a
// reference to the original look.
import "./styles/app.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <CartProvider>
        <App />
      </CartProvider>
    </BrowserRouter>
  </React.StrictMode>
);
