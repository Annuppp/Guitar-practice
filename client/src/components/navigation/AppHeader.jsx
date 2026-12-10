import React from "react";
import { AudioLines } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

const PAGES = [
  ["/", "Chord finder"],
  ["/gesture", "Gesture synth"],
  ["/practice", "Practice"],
  ["/learn", "Learn"],
];

export default function AppHeader() {
  return (
    <header className="topbar">
      <Link className="brand" to="/">
        <span className="brand-mark">
          <AudioLines size={20} />
        </span>
        <span>
          TONEWOOD<span className="brand-dot">.</span>
        </span>
      </Link>
      <nav>
        {PAGES.map(([path, label]) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) => (isActive ? "nav-active" : "")}
          >
            {label}
            {path === "/gesture" && <span className="new-pill">NEW</span>}
          </NavLink>
        ))}
      </nav>
      <button className="avatar">JD</button>
    </header>
  );
}
