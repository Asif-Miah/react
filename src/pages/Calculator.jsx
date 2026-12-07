import { useState, useMemo, useEffect, useRef } from "react";

import * as XLSX from "xlsx"; // npm install xlsx
import "../styles/Tools.css";
import "../styles/Calculator.css";

/* ---------- Inline icons (no lucide-react dependency) ---------- */

const Icon = ({ size = 24, children }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const CalculatorIcon = (props) => (
  <Icon {...props}>
    <rect width="16" height="20" x="4" y="2" rx="2" />
    <line x1="8" x2="16" y1="6" y2="6" />
    <line x1="16" x2="16" y1="14" y2="18" />
    <path d="M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01" />
  </Icon>
);

const History = (props) => (
  <Icon {...props}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l4 2" />
  </Icon>
);

const Delete = (props) => (
  <Icon {...props}>
    <path d="M20 5H9l-7 7 7 7h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z" />
    <line x1="18" x2="12" y1="9" y2="15" />
    <line x1="12" x2="18" y1="9" y2="15" />
  </Icon>
);

const Trash2 = (props) => (
  <Icon {...props}>
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    <line x1="10" x2="10" y1="11" y2="17" />
    <line x1="14" x2="14" y1="11" y2="17" />
  </Icon>
);

const FileText = (props) => (
  <Icon {...props}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="M10 9H8M16 13H8M16 17H8" />
  </Icon>
);

const FileSpreadsheet = (props) => (
  <Icon {...props}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="M8 13h2M14 13h2M8 17h2M14 17h2" />
  </Icon>
);

/* ---------- Expression engine (no eval / Function) ---------- */

const FUNCS = ["asin", "acos", "atan", "sin", "cos", "tan", "log", "ln", "√"];
const OPS = ["+", "−", "×", "÷", "^"];

function tokenize(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }

    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      const raw = src.slice(i, j);
      if (raw === "." || (raw.match(/\./g) || []).length > 1) throw new Error("Invalid number");
      tokens.push({ type: "num", value: parseFloat(raw) });
      i = j;
      continue;
    }

    const fn = FUNCS.find((f) => src.startsWith(f, i));
    if (fn) { tokens.push({ type: "fn", value: fn }); i += fn.length; continue; }

    if (c === "π") { tokens.push({ type: "num", value: Math.PI }); i++; continue; }
    if (c === "e") { tokens.push({ type: "num", value: Math.E }); i++; continue; }

    if ("+−-×÷*/^%!()".includes(c)) { tokens.push({ type: "op", value: c }); i++; continue; }

    throw new Error("Invalid character");
  }
  return tokens;
}

function factorial(n) {
  if (!Number.isInteger(n) || n < 0 || n > 170) throw new Error("Invalid factorial");
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function evaluate(src, angle) {
  const tokens = tokenize(src);
  let pos = 0;

  const peek = () => tokens[pos];
  const isOp = (...vals) => peek()?.type === "op" && vals.includes(peek().value);
  const startsOperand = () => {
    const p = peek();
    return p && (p.type === "num" || p.type === "fn" || (p.type === "op" && p.value === "("));
  };

  const toRad = (x) => (angle === "DEG" ? (x * Math.PI) / 180 : x);
  const fromRad = (x) => (angle === "DEG" ? (x * 180) / Math.PI : x);

  const applyFn = (name, x) => {
    switch (name) {
      case "sin": return Math.sin(toRad(x));
      case "cos": return Math.cos(toRad(x));
      case "tan": return Math.tan(toRad(x));
      case "asin": return fromRad(Math.asin(x));
      case "acos": return fromRad(Math.acos(x));
      case "atan": return fromRad(Math.atan(x));
      case "log": return Math.log10(x);
      case "ln": return Math.log(x);
      case "√": return Math.sqrt(x);
      default: throw new Error("Unknown function");
    }
  };

  function expr() {
    let v = term();
    while (isOp("+", "−", "-")) {
      const op = tokens[pos++].value;
      const r = term();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }

  function term() {
    let v = unary();
    for (;;) {
      if (isOp("×", "*")) { pos++; v *= unary(); }
      else if (isOp("÷", "/")) { pos++; v /= unary(); }
      else if (startsOperand()) { v *= unary(); } // implicit multiplication: 2π, 3(4)
      else break;
    }
    return v;
  }

  function unary() {
    if (isOp("−", "-")) { pos++; return -unary(); }
    if (isOp("+")) { pos++; return unary(); }
    return power();
  }

  function power() {
    const base = postfix();
    if (isOp("^")) { pos++; return Math.pow(base, unary()); }
    return base;
  }

  function postfix() {
    let v = primary();
    for (;;) {
      if (isOp("%")) { pos++; v /= 100; }
      else if (isOp("!")) { pos++; v = factorial(v); }
      else break;
    }
    return v;
  }

  function primary() {
    const tok = tokens[pos++];
    if (!tok) throw new Error("Incomplete expression");

    if (tok.type === "num") return tok.value;

    if (tok.type === "fn") {
      if (!isOp("(")) throw new Error("Expected (");
      pos++;
      const inner = expr();
      if (isOp(")")) pos++; // auto-close
      return applyFn(tok.value, inner);
    }

    if (tok.type === "op" && tok.value === "(") {
      const inner = expr();
      if (isOp(")")) pos++; // auto-close
      return inner;
    }

    throw new Error("Unexpected symbol");
  }

  const result = expr();
  if (pos < tokens.length) throw new Error("Unexpected symbol");
  if (!Number.isFinite(result)) throw new Error("Math error");
  return result;
}

function format(n) {
  if (Math.abs(n) < 1e-12) return "0";
  return Number(n.toPrecision(12)).toString();
}

/* ---------- Keypad layouts ---------- */

const SCI_KEYS = [
  "sin", "cos", "tan", "√",
  "asin", "acos", "atan", "^",
  "log", "ln", "π", "e",
  "(", ")", "!", "%",
];

const MAIN_KEYS = [
  { k: "AC", cls: "clear" }, { k: "DEL", cls: "fn" }, { k: "%", cls: "fn", std: true }, { k: "÷", cls: "op" },
  { k: "7" }, { k: "8" }, { k: "9" }, { k: "×", cls: "op" },
  { k: "4" }, { k: "5" }, { k: "6" }, { k: "−", cls: "op" },
  { k: "1" }, { k: "2" }, { k: "3" }, { k: "+", cls: "op" },
  { k: "0" }, { k: "." }, { k: "=", cls: "equal wide" },
];

/* ---------- Helpers ---------- */

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");

/* ---------- Component ---------- */

export default function Calculator() {
  const [expr, setExpr] = useState("0");
  const [lastLine, setLastLine] = useState("");
  const [isNew, setIsNew] = useState(false);
  const [angle, setAngle] = useState("DEG");
  const [mode, setMode] = useState("Standard");
  const [history, setHistory] = useState([]);

  const scientific = mode === "Scientific";

  // Live preview of the result while typing
  const preview = useMemo(() => {
    if (isNew || expr === "Error") return "";
    try {
      const value = format(evaluate(expr, angle));
      return value === expr ? "" : value;
    } catch {
      return "";
    }
  }, [expr, angle, isNew]);

  const equals = () => {
    if (expr === "Error") return;
    try {
      const result = format(evaluate(expr, angle));
      if (result !== expr) {
        setHistory((h) =>
          [{ id: Date.now() + Math.random(), time: new Date(), mode, angle, expression: expr, result }, ...h].slice(0, 100)
        );
      }
      setLastLine(`${expr} =`);
      setExpr(result);
    } catch (err) {
      setLastLine(err.message);
      setExpr("Error");
    }
    setIsNew(true);
  };

  const press = (v) => {
    if (v === "AC") { setExpr("0"); setLastLine(""); setIsNew(false); return; }
    if (v === "=") { equals(); return; }

    if (v === "DEL") {
      setIsNew(false);
      setExpr((p) => {
        if (p === "Error") return "0";
        const fn = FUNCS.find((f) => p.endsWith(f + "("));
        return p.slice(0, -(fn ? fn.length + 1 : 1)) || "0";
      });
      return;
    }

    const isFn = FUNCS.includes(v);
    const text = isFn ? v + "(" : v;
    const isDigit = /^[0-9]$/.test(v);
    const isOperator = OPS.includes(v);
    const isPostfix = v === "%" || v === "!";

    setExpr((prev) => {
      // Continue from a finished result, or start fresh
      if (isNew || prev === "Error") {
        const base = prev === "Error" ? "0" : prev;
        if (isOperator || isPostfix) return base + v;
        if (v === ".") return "0.";
        return text;
      }

      if (prev === "0") {
        if (isDigit) return v;
        if (v === ".") return "0.";
        if (isOperator || isPostfix) return prev + v;
        return text;
      }

      if (v === ".") {
        const segment = prev.match(/[0-9.]*$/)[0];
        return segment.includes(".") ? prev : prev + ".";
      }

      if (isOperator) {
        const last = prev.slice(-1);
        if (OPS.includes(last)) {
          if (v === "−" && ["×", "÷", "^"].includes(last)) return prev + v;
          return prev.slice(0, -1) + v;
        }
        if (last === "(" && v !== "−") return prev;
      }

      return prev + text;
    });
    setIsNew(false);
  };

  // Keyboard support (always calls the latest press handler)
  const pressRef = useRef(press);
  pressRef.current = press;

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const map = { "*": "×", "/": "÷", "-": "−", Enter: "=", "=": "=", Backspace: "DEL", Escape: "AC", Delete: "AC" };
      let key = map[e.key] ?? e.key;
      if (/^[0-9.+()^%!]$/.test(key) || ["×", "÷", "−", "=", "DEL", "AC"].includes(key)) {
        e.preventDefault();
        pressRef.current(key);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ---------- Export ---------- */

  const exportTxt = () => {
    if (!history.length) return;
    const lines = [
      "Calculator History",
      `Exported: ${new Date().toLocaleString()}`,
      "=".repeat(40),
      "",
      ...[...history].reverse().map(
        (h, i) =>
          `${i + 1}. [${h.time.toLocaleTimeString()}] (${h.mode}${h.mode === "Scientific" ? ", " + h.angle : ""})\n   ${h.expression} = ${h.result}`
      ),
    ];
    download(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }), `calculator-${stamp()}.txt`);
  };

  const exportExcel = () => {
    if (!history.length) return;
    const rows = [...history].reverse().map((h, i) => ({
      "#": i + 1,
      Date: h.time.toLocaleDateString(),
      Time: h.time.toLocaleTimeString(),
      Mode: h.mode,
      Angle: h.mode === "Scientific" ? h.angle : "—",
      Expression: h.expression,
      Result: Number.isFinite(Number(h.result)) ? Number(h.result) : h.result,
    }));
    const sheet = XLSX.utils.json_to_sheet(rows);
    sheet["!cols"] = [{ wch: 5 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 8 }, { wch: 34 }, { wch: 18 }];
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "History");
    XLSX.writeFile(book, `calculator-${stamp()}.xlsx`);
  };

  /* ---------- Render ---------- */

  const sizeClass = expr.length > 22 ? "xs" : expr.length > 14 ? "sm" : "";
  const mainKeys = MAIN_KEYS.filter((b) => !(scientific && b.std)); // % lives in the scientific block

  return (
    <div className="tool-page">
      <div className="tool-heading">
        <div className="tool-heading-icon purple">
          <CalculatorIcon size={26} />
        </div>
        <div>
          <h1>Calculator</h1>
          <p>Standard and scientific calculations, with exportable history.</p>
        </div>
      </div>

      <div className="cx-layout">
        <section className="cx-card cx-calc" aria-label="Calculator">
          <div className="cx-top">
            <div className="cx-segment" role="tablist" aria-label="Calculator mode">
              {["Standard", "Scientific"].map((m) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  className={mode === m ? "active" : ""}
                  onClick={() => setMode(m)}
                >
                  {m}
                </button>
              ))}
            </div>

            {scientific && (
              <button
                className="cx-angle"
                onClick={() => setAngle((a) => (a === "DEG" ? "RAD" : "DEG"))}
                title="Toggle degrees / radians"
              >
                {angle}
              </button>
            )}
          </div>

          <div className="cx-screen" aria-live="polite">
            <div className="cx-last">{lastLine || "\u00A0"}</div>
            <div className={`cx-value ${sizeClass} ${expr === "Error" ? "error" : ""}`}>{expr}</div>
            <div className="cx-preview">{preview ? `= ${preview}` : "\u00A0"}</div>
          </div>

          {scientific && (
            <div className="cx-grid cx-sci">
              {SCI_KEYS.map((k) => (
                <button key={k} className="cx-key sci" onClick={() => press(k)}>
                  {k}
                </button>
              ))}
            </div>
          )}

          <div className="cx-grid">
            {mainKeys.map(({ k, cls = "" }) => (
              <button
                key={k}
                className={`cx-key ${cls}`}
                onClick={() => press(k)}
                aria-label={k === "DEL" ? "Delete" : k}
              >
                {k === "DEL" ? <Delete size={20} /> : k}
              </button>
            ))}
          </div>

          <p className="cx-hint">Keyboard works too: digits, + − × ÷, Enter, Backspace, Esc.</p>
        </section>

        <section className="cx-card cx-history" aria-label="History">
          <div className="cx-history-head">
            <h2>
              <History size={19} /> History
              {history.length > 0 && <span className="cx-count">{history.length}</span>}
            </h2>
            <button
              className="cx-icon-btn"
              onClick={() => setHistory([])}
              disabled={!history.length}
              title="Clear history"
              aria-label="Clear history"
            >
              <Trash2 size={17} />
            </button>
          </div>

          <div className="cx-export">
            <button onClick={exportTxt} disabled={!history.length}>
              <FileText size={17} /> Export TXT
            </button>
            <button onClick={exportExcel} disabled={!history.length}>
              <FileSpreadsheet size={17} /> Export Excel
            </button>
          </div>

          {history.length === 0 ? (
            <div className="cx-empty">
              <History size={34} />
              <p>No calculations yet</p>
              <small>Press = to save a result here.</small>
            </div>
          ) : (
            <ul className="cx-list">
              {history.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      setExpr(item.result);
                      setLastLine(`${item.expression} =`);
                      setIsNew(true);
                    }}
                    title="Use this result"
                  >
                    <span className="cx-item-expr">{item.expression}</span>
                    <strong>= {item.result}</strong>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}