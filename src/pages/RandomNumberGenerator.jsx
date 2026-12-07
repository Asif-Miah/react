
import { useState } from "react";
import * as XLSX from "xlsx";
import "../styles/Tools.css";

export default function RandomNumberGenerator() {
  const [min, setMin] = useState("1");
  const [max, setMax] = useState("100");
  const [count, setCount] = useState("10");
  const [unique, setUnique] = useState(false);
  const [numbers, setNumbers] = useState([]);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Secure random integer generator
  const randomInt = (minimum, maximum) => {
    const range = maximum - minimum + 1;
    const MAX = 4294967296;

    if (
      !Number.isSafeInteger(range) ||
      range < 1 ||
      range > MAX
    ) {
      throw new Error("Invalid number range.");
    }

    const limit = Math.floor(MAX / range) * range;
    const data = new Uint32Array(1);
    let value;

    do {
      window.crypto.getRandomValues(data);
      value = data[0];
    } while (value >= limit);

    return minimum + (value % range);
  };

  // Generate unique numbers efficiently
  const generateUnique = (low, high, total) => {
    const range = high - low + 1;
    const selected = new Set();

    for (let j = range - total; j < range; j++) {
      const random = randomInt(0, j);

      if (selected.has(random)) {
        selected.add(j);
      } else {
        selected.add(random);
      }
    }

    return Array.from(selected, value => value + low);
  };

  // Generate numbers
  const generate = () => {
    const low = Number(min);
    const high = Number(max);
    const total = Number(count);

    if (
      min.trim() === "" ||
      max.trim() === "" ||
      count.trim() === "" ||
      !Number.isSafeInteger(low) ||
      !Number.isSafeInteger(high) ||
      !Number.isSafeInteger(total)
    ) {
      setError("Please enter valid whole numbers.");
      return;
    }

    if (low > high) {
      setError("Minimum must not be greater than maximum.");
      return;
    }

    const range = high - low + 1;

    if (
      !Number.isSafeInteger(range) ||
      range < 1 ||
      range > 4294967296
    ) {
      setError("The selected range is too large.");
      return;
    }

    if (total < 1 || total > 10000) {
      setError("Generate between 1 and 10,000 numbers.");
      return;
    }

    if (unique && total > range) {
      setError("Not enough unique numbers in this range.");
      return;
    }

    if (!window.crypto?.getRandomValues) {
      setError("Secure random generation is not supported.");
      return;
    }

    try {
      let result;

      if (unique) {
        result = generateUnique(low, high, total);
      } else {
        result = Array.from(
          { length: total },
          () => randomInt(low, high)
        );
      }

      setNumbers(result);
      setError("");
      setCopied(false);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  };

  // Copy results
  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(numbers.join(", "));
      setCopied(true);
      setError("");
    } catch {
      setError("Unable to copy. Check clipboard permissions.");
    }
  };

  // Download TXT
  const downloadText = () => {
    if (!numbers.length) return;

    const content = numbers
      .map((number, index) => `${index + 1}. ${number}`)
      .join("\n");

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "random-numbers.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Download Excel
  const downloadExcel = () => {
    if (!numbers.length) return;

    const data = numbers.map((number, index) => ({
      "Serial No.": index + 1,
      "Random Number": number
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);

    worksheet["!cols"] = [
      { wch: 15 },
      { wch: 22 }
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Random Numbers"
    );

    XLSX.writeFile(workbook, "random-numbers.xlsx");
  };

  return (
    <div className="tool-page random-generator">

      {/* Page Header */}
      <div className="tool-heading">
        <div className="tool-heading-icon green">
          <span className="rng-main-icon">⚄</span>
        </div>

        <div>
          <h1>Random Number Generator</h1>
          <p>
            Generate random numbers within your preferred range.
          </p>
        </div>
      </div>

      <div className="rng-layout">

        {/* Settings */}
        <section className="rng-card rng-settings">

          <h2>Generator Settings</h2>

          <div className="rng-field-grid">

            <div className="rng-field">
              <label htmlFor="rng-min">Minimum Number</label>

              <input
                id="rng-min"
                type="number"
                value={min}
                onChange={e => setMin(e.target.value)}
                placeholder="Minimum"
              />
            </div>

            <div className="rng-field">
              <label htmlFor="rng-max">Maximum Number</label>

              <input
                id="rng-max"
                type="number"
                value={max}
                onChange={e => setMax(e.target.value)}
                placeholder="Maximum"
              />
            </div>

          </div>

          <div className="rng-field">
            <label htmlFor="rng-count">Number of Results</label>

            <input
              id="rng-count"
              type="number"
              min="1"
              max="10000"
              value={count}
              onChange={e => setCount(e.target.value)}
              placeholder="How many numbers?"
            />
          </div>

          {/* Unique Numbers */}
          <label className="rng-check-option">

            <input
              type="checkbox"
              checked={unique}
              onChange={e => setUnique(e.target.checked)}
            />

            <span>
              <strong>Unique Numbers Only</strong>
              <small>
                Prevent duplicate numbers in the results.
              </small>
            </span>

          </label>

          {/* Error */}
          {error && (
            <div className="rng-error" role="alert">
              <span>!</span>
              {error}
            </div>
          )}

          {/* Generate Button */}
          <button
            type="button"
            className="rng-primary-btn rng-full-btn"
            onClick={generate}
          >
            <span>⟳</span>
            Generate Numbers
          </button>

        </section>

        {/* Results */}
        <section className="rng-card rng-results-card">

          <div className="rng-card-header">

            <div>
              <h2>Generated Results</h2>
              <small>
                {numbers.length.toLocaleString()} numbers generated
              </small>
            </div>

            <button
              type="button"
              className="rng-icon-btn"
              onClick={generate}
              title="Generate again"
              aria-label="Generate again"
            >
              ⟳
            </button>

          </div>

          {numbers.length === 0 ? (

            <div className="rng-empty">

              <div className="rng-empty-icon">⚄</div>

              <h3>No Numbers Yet</h3>

              <p>
                Your generated numbers will appear here.
              </p>

              <small>
                Customize your settings and click Generate.
              </small>

            </div>

          ) : (

            <>

              {/* Results Grid */}
              <div className="rng-number-results">

                {numbers.map((number, index) => (
                  <div className="rng-number-chip" key={index}>

                    <span className="rng-number-index">
                      {index + 1}
                    </span>

                    <strong>{number.toLocaleString()}</strong>

                  </div>
                ))}

              </div>

              {/* Export Buttons */}
              <div className="rng-export-row">

                <button
                  type="button"
                  className="rng-secondary-btn"
                  onClick={copyAll}
                >
                  <span>▣</span>
                  {copied ? "Copied!" : "Copy"}
                </button>

                <button
                  type="button"
                  className="rng-secondary-btn"
                  onClick={downloadText}
                >
                  <span>▤</span>
                  TXT
                </button>

                <button
                  type="button"
                  className="rng-primary-btn"
                  onClick={downloadExcel}
                >
                  <span>▦</span>
                  Excel
                </button>

              </div>

              {/* Information */}
              <div className="rng-security-note">
                <span>🔒</span>
                <p>
                  Numbers are generated using your browser's
                  cryptographic random number generator.
                </p>
              </div>

            </>

          )}

        </section>

      </div>
    </div>
  );
}
