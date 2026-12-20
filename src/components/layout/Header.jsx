import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SearchBar from "../common/SearchBar";
import Logo from "../common/Logo";
import Navbar from "./Navbar";

export default function Header() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleSearch = (query, category) => {
  const params = new URLSearchParams();
  if (query) params.set("search", query);
  if (category) params.set("category", category);
  navigate(`/products${params.toString() ? `?${params}` : ""}`);
  setOpen(false);
};

  return (
    <header className="sticky top-0 z-40 border-b border-sky-100 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <div className="ml-auto hidden flex-1 justify-center md:flex">
          <SearchBar onSearch={handleSearch} />
        </div>

        <button
          className="ml-auto rounded-md p-2 text-gray-700 hover:bg-primary-soft md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      <Navbar open={open} onNavigate={() => setOpen(false)} onSearch={handleSearch} />
    </header>
  );
}
