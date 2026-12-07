import { useState } from "react";

function getCategory(bmi) {
  if (bmi < 18.5) return { label: "Underweight", color: "#2563eb" };
  if (bmi < 25) return { label: "Normal weight", color: "#16a34a" };
  if (bmi < 30) return { label: "Overweight", color: "#d97706" };
  return { label: "Obese", color: "#dc2626" };
}

export default function BmiCalculator() {
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculate = () => {
    const w = parseFloat(weight);
    const h = parseFloat(height);

    if (!w || !h || w <= 0 || h <= 0) {
      setError("Please enter valid weight and height.");
      setResult(null);
      return;
    }

    setError("");
    const bmi = w / Math.pow(h / 100, 2);
    setResult({ value: bmi.toFixed(1), ...getCategory(bmi) });
  };

  const reset = () => {
    setWeight("");
    setHeight("");
    setResult(null);
    setError("");
  };

  return (
    <div className="card">
      <h2>BMI Calculator</h2>

      <label>Weight (kg)</label>
      <input
        type="number"
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
        placeholder="e.g. 65"
      />

      <label>Height (cm)</label>
      <input
        type="number"
        value={height}
        onChange={(e) => setHeight(e.target.value)}
        placeholder="e.g. 170"
      />

      <div className="btn-row">
        <button className="btn" onClick={calculate}>Calculate</button>
        <button className="btn secondary" onClick={reset}>Reset</button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="result">
          <div className="big" style={{ color: result.color }}>{result.value}</div>
          <div style={{ color: result.color, fontWeight: 600 }}>{result.label}</div>
        </div>
      )}
    </div>
  );
}