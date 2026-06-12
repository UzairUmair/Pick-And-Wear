import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import SearchOverlay from "./SearchOverlay.jsx";
import ScrollProgressBar from "./ScrollProgressBar.jsx";
import Toast from "./Toast.jsx";
import ScrollToTop from "./ScrollToTop.jsx";

export default function Layout() {
  const [searchOpen, setSearchOpen] = useState(false);
  return (
    <>
      <ScrollToTop />
      <ScrollProgressBar />
      <Navbar onSearch={() => setSearchOpen(true)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <main>
        <Outlet />
      </main>
      <Footer />
      <Toast />
    </>
  );
}
