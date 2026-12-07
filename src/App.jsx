import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import BmiCalculator from "./components/BmiCalculator";
import AgeCalculator from "./components/AgeCalculator";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Support from "./pages/Support";

function App() {
  return (
    <>
      <Navbar />
      <main className="page">
        <Routes>
          <Route path="/" element={<About />} />
          <Route path="/apps" element={<Navigate to="/apps/bmi" replace />} />
          <Route path="/apps/bmi" element={<BmiCalculator />} />
          <Route path="/apps/age" element={<AgeCalculator />} />
          <Route path="/support" element={<Support />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </main>
      <footer className="footer">© {new Date().getFullYear()} Your Name</footer>
    </>
  );
}

export default App;