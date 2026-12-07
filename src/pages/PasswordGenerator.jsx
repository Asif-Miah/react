
import { useState } from "react";
import "../styles/Tools.css";

export default function PasswordGenerator() {
  const [length, setLength] = useState(16);
  const [count, setCount] = useState(5);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(false);
  const [passwords, setPasswords] = useState([]);
  const [message, setMessage] = useState("");

  function randomIndex(max) {
    const data = new Uint32Array(1);
    const limit = Math.floor(4294967296 / max) * max;

    do {
      crypto.getRandomValues(data);
    } while (data[0] >= limit);

    return data[0] % max;
  }

  function generate() {
    setMessage("");

    if (!Number.isInteger(count) || count < 1 || count > 500) {
      setMessage("Enter a password quantity between 1 and 500.");
      return;
    }

    const groups = [];

    if (upper) groups.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    if (lower) groups.push("abcdefghijklmnopqrstuvwxyz");
    if (numbers) groups.push("0123456789");
    if (symbols) groups.push("!@#$%^&*()_+-=[]{}?");

    if (!groups.length) {
      setMessage("Please select at least one character type.");
      return;
    }

    if (length < groups.length) {
      setMessage("Increase the password length.");
      return;
    }

    const all = groups.join("");
    const results = [];

    for (let i = 0; i < count; i++) {
      const chars = groups.map(
        group => group[randomIndex(group.length)]
      );

      while (chars.length < length) {
        chars.push(all[randomIndex(all.length)]);
      }

      for (let j = chars.length - 1; j > 0; j--) {
        const k = randomIndex(j + 1);
        [chars[j], chars[k]] = [chars[k], chars[j]];
      }

      results.push(chars.join(""));
    }

    setPasswords(results);
  }

  async function copyPassword(password) {
    try {
      await navigator.clipboard.writeText(password);
      setMessage("Password copied successfully!");
    } catch {
      setMessage("Copy failed. Please select and copy manually.");
    }
  }

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(passwords.join("\n"));
      setMessage("All passwords copied!");
    } catch {
      setMessage("Could not copy passwords.");
    }
  }

  function downloadPasswords() {
    const content = passwords.join("\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "passwords.txt";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="simple-password">

      <div className="simple-password-header">
        <div className="password-icon">🔐</div>
        <h1>Password Generator</h1>
        <p>Create strong and random passwords in seconds.</p>
      </div>

      <div className="simple-password-card">

        <h3>Password Settings</h3>

        <div className="simple-field">
          <label>
            Password Length
            <strong>{length} characters</strong>
          </label>

          <input
            type="range"
            min="4"
            max="128"
            value={length}
            onChange={e => setLength(Number(e.target.value))}
          />
        </div>

        <div className="simple-field">
          <label>Number of Passwords</label>
          <input
            type="number"
            min="1"
            max="500"
            value={count}
            onChange={e => setCount(Number(e.target.value))}
          />
        </div>

        <h3>Character Types</h3>

        <div className="simple-options">
          <label>
            <input
              type="checkbox"
              checked={upper}
              onChange={e => setUpper(e.target.checked)}
            />
            Uppercase (A-Z)
          </label>

          <label>
            <input
              type="checkbox"
              checked={lower}
              onChange={e => setLower(e.target.checked)}
            />
            Lowercase (a-z)
          </label>

          <label>
            <input
              type="checkbox"
              checked={numbers}
              onChange={e => setNumbers(e.target.checked)}
            />
            Numbers (0-9)
          </label>

          <label>
            <input
              type="checkbox"
              checked={symbols}
              onChange={e => setSymbols(e.target.checked)}
            />
            Symbols (!@#$)
          </label>
        </div>

        {message && (
          <p className="simple-message">{message}</p>
        )}

        <button className="simple-generate-btn" onClick={generate}>
          ✨ Generate Passwords
        </button>

      </div>

      {passwords.length > 0 && (
        <div className="simple-password-card">

          <div className="simple-result-header">
            <div>
              <h3>Your Passwords</h3>
              <p>{passwords.length} passwords generated</p>
            </div>

            <button onClick={generate}>↻ Regenerate</button>
          </div>

          <div className="simple-password-list">
            {passwords.map((password, index) => (
              <div className="simple-password-item" key={index}>
                <span>{index + 1}.</span>

                <code>{password}</code>

                <button
                  onClick={() => copyPassword(password)}
                  title="Copy password"
                >
                  📋 Copy
                </button>
              </div>
            ))}
          </div>

          <div className="simple-export">
            <button onClick={copyAll}>Copy All</button>
            <button onClick={downloadPasswords}>Download TXT</button>
          </div>

          <p className="simple-security">
            🔒 Passwords are generated in your browser. Keep them private.
          </p>

        </div>
      )}

    </div>
  );
}
