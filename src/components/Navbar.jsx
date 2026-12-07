
import { useState, useRef, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  const appsActive = location.pathname.startsWith("/apps") ||
    location.pathname === "/calculator" ||
    location.pathname === "/random-number-generator" ||
    location.pathname === "/password-generator";

  // Close dropdown when page changes
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClick = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    const handleKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <header className="navbar">
      <div className="nav-inner">

        {/* Logo */}
        <span className="logo">MyPortfolio</span>

        {/* Navigation */}
        <nav className="nav-links">

          <NavLink to="/" end>
            About Me
          </NavLink>

          {/* Necessary Apps Dropdown */}
          <div className="dropdown" ref={dropdownRef}>

            <button
              type="button"
              className={appsActive ? "dropdown-btn active" : "dropdown-btn"}
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              aria-haspopup="true"
            >
              Necessary Apps
              <span className={open ? "arrow up" : "arrow"}>
                ▾
              </span>
            </button>

            {open && (
              <div className="dropdown-menu">

                <NavLink to="/apps/bmi">
                  ⚖️ BMI Calculator
                </NavLink>

                <NavLink to="/apps/age">
                  🎂 Age Calculator
                </NavLink>

                <NavLink to="/calculator">
                  🧮 Calculator
                </NavLink>

                <NavLink to="/random-number-generator">
                  🎲 Random Number Generator
                </NavLink>

                <NavLink to="/password-generator">
                  🔐 Password Generator
                </NavLink>

              </div>
            )}
          </div>

          <NavLink to="/support" className="support-link">
            ❤️ Support Us
          </NavLink>

          <NavLink to="/contact">
            Contact
          </NavLink>

        </nav>
      </div>
    </header>
  );
}
