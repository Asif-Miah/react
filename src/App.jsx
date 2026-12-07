
import { Routes, Route, Navigate } from "react-router-dom";

// Components
import Navbar from "./components/Navbar";

// Existing pages
import BmiCalculator from "./components/BmiCalculator";
import AgeCalculator from "./components/AgeCalculator";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Support from "./pages/Support";

// New tools
import Calculator from "./pages/Calculator";
import RandomNumberGenerator from "./pages/RandomNumberGenerator";
import PasswordGenerator from "./pages/PasswordGenerator";

function App() {
  return (
    <>
      <Navbar />

      <main className="page">
        <Routes>
          {/* Home */}
          <Route path="/" element={<About />} />

          {/* Existing Apps */}
          <Route
            path="/apps"
            element={<Navigate to="/apps/bmi" replace />}
          />

          <Route path="/apps/bmi" element={<BmiCalculator />} />
          <Route path="/apps/age" element={<AgeCalculator />} />

          {/* New Tools */}
          <Route path="/calculator" element={<Calculator />} />

          <Route
            path="/random-number-generator"
            element={<RandomNumberGenerator />}
          />

          <Route
            path="/password-generator"
            element={<PasswordGenerator />}
          />

          {/* Other Pages */}
          <Route path="/support" element={<Support />} />
          <Route path="/contact" element={<Contact />} />

          {/* Unknown Routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="footer">
        © {new Date().getFullYear()} Your Name
      </footer>
    </>
  );
}

export default App;
