import { useState, useEffect, useRef } from "react";

// ─────────────────────────────────────────────
//  ALGORITHM IMPLEMENTATIONS
// ─────────────────────────────────────────────

function tokenize(text) {
  return text.toLowerCase().match(/[a-z0-9']+/g) || [];
}

function buildDictionary(text) {
  const tokens = tokenize(text);
  const freq = {};
  for (const w of tokens) freq[w] = (freq[w] || 0) + 1;
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
  const dict = {};
  sorted.forEach(([word, frequency], i) => {
    dict[word] = { position: i, frequency };
  });
  return { dict, tokens };
}

function encodeToPositions(tokens, dict) {
  return tokens.map(w => (dict[w] !== undefined ? dict[w].position : -1));
}

function bitsNeeded(n) {
  if (n <= 1) return 1;
  return Math.ceil(Math.log2(n));
}

function encodeFixed(positions, bits) {
  return positions.map(p => (p >>> 0).toString(2).padStart(bits, "0")).join("");
}

// Huffman
function buildHuffman(dict) {
  const entries = Object.entries(dict);
  if (entries.length === 0) return { codebook: {}, tree: null };
  if (entries.length === 1) {
    const codebook = {};
    codebook[entries[0][1].position] = "0";
    return { codebook };
  }
  let nodes = entries.map(([word, { position, frequency }]) => ({
    pos: position,
    freq: frequency,
    left: null,
    right: null,
  }));
  while (nodes.length > 1) {
    nodes.sort((a, b) => a.freq - b.freq);
    const a = nodes.shift();
    const b = nodes.shift();
    nodes.push({ freq: a.freq + b.freq, left: a, right: b });
  }
  const codebook = {};
  function traverse(node, code) {
    if (!node) return;
    if (node.pos !== undefined && !node.left && !node.right) {
      codebook[node.pos] = code || "0";
      return;
    }
    traverse(node.left, code + "0");
    traverse(node.right, code + "1");
  }
  traverse(nodes[0], "");
  return { codebook };
}

function encodeHuffman(positions, codebook) {
  return positions.map(p => codebook[p] || "?").join("");
}

function calcRatio(origText, compBits, dictObj) {
  const origBits = origText.length * 8;
  let dictBits = 0;
  for (const [word, { position }] of Object.entries(dictObj)) {
    dictBits += word.length * 8 + bitsNeeded(Object.keys(dictObj).length);
  }
  const totalCompressed = compBits + dictBits;
  return {
    origBits,
    compBits,
    dictBits,
    totalCompressed,
    ratio: Math.round((totalCompressed / origBits) * 100),
    saved: Math.max(0, Math.round(((origBits - totalCompressed) / origBits) * 100)),
  };
}

// ─────────────────────────────────────────────
//  ANIMATED BINARY BACKGROUND
// ─────────────────────────────────────────────

function BinaryRain({ active }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const cols = Math.floor(canvas.width / 14);
    const drops = Array(cols).fill(1);
    let raf;
    const draw = () => {
      ctx.fillStyle = "rgba(0,8,2,0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#00ff41";
      ctx.font = "12px monospace";
      drops.forEach((y, i) => {
        const char = Math.random() > 0.5 ? "1" : "0";
        ctx.fillStyle = i % 3 === 0 ? "#00ff41" : "#007a1f";
        ctx.fillText(char, i * 14, y * 14);
        if (y * 14 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute", inset: 0, width: "100%", height: "100%",
        opacity: 0.18, pointerEvents: "none",
      }}
    />
  );
}

// ─────────────────────────────────────────────
//  STEP COMPONENTS
// ─────────────────────────────────────────────

function StepBadge({ n, label, active, done }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      opacity: active || done ? 1 : 0.35,
      transition: "opacity 0.3s",
    }}>
      <div style={{
        width: 28, height: 28, borderRadius: "50%",
        border: `2px solid ${done ? "#00ff41" : active ? "#00e538" : "#1e4a25"}`,
        background: done ? "#00ff41" : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 11, fontWeight: 700,
        color: done ? "#000" : active ? "#00ff41" : "#1e4a25",
        flexShrink: 0,
        transition: "all 0.3s",
      }}>{done ? "✓" : n}</div>
      <span style={{ fontSize: 11, color: active ? "#00ff41" : "#3a7a42", letterSpacing: 1, textTransform: "uppercase", fontFamily: "monospace" }}>{label}</span>
    </div>
  );
}

function Panel({ title, children, highlight }) {
  return (
    <div style={{
      background: highlight ? "rgba(0,255,65,0.04)" : "rgba(0,20,5,0.7)",
      border: `1px solid ${highlight ? "#00ff41" : "#0d3314"}`,
      borderRadius: 8, padding: "16px 20px", marginBottom: 12,
      backdropFilter: "blur(4px)",
      transition: "border-color 0.3s, background 0.3s",
    }}>
      {title && <div style={{ fontSize: 10, letterSpacing: 2, color: "#00a82a", textTransform: "uppercase", fontFamily: "monospace", marginBottom: 10 }}>{title}</div>}
      {children}
    </div>
  );
}

function BinaryDisplay({ data, maxLen = 160 }) {
  const show = data.slice(0, maxLen);
  const trimmed = data.length > maxLen;
  return (
    <div style={{ fontFamily: "monospace", fontSize: 11, color: "#00ff41", lineHeight: 1.8, wordBreak: "break-all" }}>
      {show.split("").map((c, i) => (
        <span key={i} style={{ color: c === "1" ? "#00ff41" : "#1a5c22" }}>{c}</span>
      ))}
      {trimmed && <span style={{ color: "#005a10" }}>…+{data.length - maxLen} bits</span>}
    </div>
  );
}

function StatBar({ label, value, max, color = "#00ff41" }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontFamily: "monospace", color: "#4aaa55", marginBottom: 3 }}>
        <span>{label}</span><span style={{ color }}>{value.toLocaleString()} bits</span>
      </div>
      <div style={{ height: 4, background: "#0a1f0b", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 2, transition: "width 0.6s ease" }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
//  MAIN APP
// ─────────────────────────────────────────────

const SAMPLES = [
  { label: "Simple Repetition", text: "the the the the the cat and the dog and the cat" },
  { label: "English Article", text: "The quick brown fox jumps over the lazy dog. The dog barked at the fox and the fox ran away quickly." },
  { label: "Source Code", text: "function compress(text) { const dict = {}; const tokens = text.split(' '); tokens.forEach((t, i) => { if (!dict[t]) dict[t] = i; }); return tokens.map(t => dict[t]).join(','); }" },
  { label: "Log File", text: "ERROR 2024 server failed ERROR 2024 server failed WARNING server slow ERROR 2024 server failed ERROR server timeout" },
];

export default function App() {
  const [inputText, setInputText] = useState(SAMPLES[1].text);
  const [result, setResult] = useState(null);
  const [step, setStep] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [mode, setMode] = useState("huffman");
  const [decompressed, setDecompressed] = useState(null);

  const runCompression = () => {
    if (!inputText.trim()) return;
    setAnimating(true);
    setDecompressed(null);
    setStep(0);

    const steps = [1, 2, 3, 4, 5];
    steps.forEach((s, i) => setTimeout(() => {
      setStep(s);
      if (s === 5) {
        const { dict, tokens } = buildDictionary(inputText);
        const positions = encodeToPositions(tokens, dict);
        const bits = bitsNeeded(Object.keys(dict).length);
        const fixedBin = encodeFixed(positions, bits);
        const { codebook } = buildHuffman(dict);
        const huffBin = encodeHuffman(positions, codebook);
        const activeBin = mode === "huffman" ? huffBin : fixedBin;
        const stats = calcRatio(inputText, activeBin.length, dict);
        setResult({ dict, tokens, positions, bits, fixedBin, huffBin, codebook, stats, activeBin });
        setAnimating(false);
      }
    }, i * 380));
  };

  const runDecompress = () => {
    if (!result) return;
    const reverseDict = {};
    for (const [word, { position }] of Object.entries(result.dict)) reverseDict[position] = word;
    const words = result.positions.map(p => reverseDict[p] || "?");
    setDecompressed(words.join(" "));
  };

  const uniqueWords = result ? Object.keys(result.dict).length : 0;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#000802",
      fontFamily: "'Courier New', monospace",
      position: "relative",
      overflow: "hidden",
    }}>
      <BinaryRain active={true} />

      {/* Header */}
      <div style={{ position: "relative", zIndex: 10, padding: "28px 32px 0" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 4 }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: "#00ff41", letterSpacing: 2, textShadow: "0 0 20px #00ff41" }}>DPEC</div>
          <div style={{ fontSize: 11, color: "#2a6b30", letterSpacing: 3, textTransform: "uppercase" }}>Dictionary-Based Position Encoding Compression</div>
        </div>
        <div style={{ width: 60, height: 2, background: "linear-gradient(90deg,#00ff41,transparent)", marginBottom: 24 }} />
      </div>

      <div style={{ position: "relative", zIndex: 10, padding: "0 32px 32px", display: "grid", gridTemplateColumns: "300px 1fr", gap: 20, maxWidth: 1200, margin: "0 auto" }}>

        {/* LEFT PANEL — Input & Steps */}
        <div>
          {/* Sample selector */}
          <Panel title="Sample Texts">
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {SAMPLES.map((s, i) => (
                <button key={i} onClick={() => { setInputText(s.text); setResult(null); setStep(0); setDecompressed(null); }}
                  style={{
                    background: inputText === s.text ? "rgba(0,255,65,0.1)" : "transparent",
                    border: `1px solid ${inputText === s.text ? "#00ff41" : "#0d3314"}`,
                    color: inputText === s.text ? "#00ff41" : "#2a6b30",
                    padding: "6px 10px", borderRadius: 4, cursor: "pointer",
                    fontSize: 11, letterSpacing: 1, textAlign: "left",
                    transition: "all 0.2s",
                  }}>{s.label}</button>
              ))}
            </div>
          </Panel>

          {/* Input */}
          <Panel title="Input Text">
            <textarea
              value={inputText}
              onChange={e => { setInputText(e.target.value); setResult(null); setStep(0); setDecompressed(null); }}
              style={{
                width: "100%", minHeight: 100, background: "rgba(0,10,2,0.8)",
                border: "1px solid #0d3314", borderRadius: 4, color: "#00e030",
                padding: "8px 10px", fontSize: 11, resize: "vertical",
                outline: "none", fontFamily: "monospace", lineHeight: 1.6,
                boxSizing: "border-box",
              }}
            />
            <div style={{ fontSize: 10, color: "#1a5c22", marginTop: 4 }}>{inputText.length} chars · {tokenize(inputText).length} tokens</div>
          </Panel>

          {/* Mode */}
          <Panel title="Encoding Mode">
            <div style={{ display: "flex", gap: 8 }}>
              {["fixed", "huffman"].map(m => (
                <button key={m} onClick={() => { setMode(m); setResult(null); setStep(0); }}
                  style={{
                    flex: 1, padding: "8px 0",
                    background: mode === m ? "rgba(0,255,65,0.12)" : "transparent",
                    border: `1px solid ${mode === m ? "#00ff41" : "#0d3314"}`,
                    color: mode === m ? "#00ff41" : "#2a6b30",
                    borderRadius: 4, cursor: "pointer", fontSize: 11, letterSpacing: 1, textTransform: "uppercase",
                    transition: "all 0.2s",
                  }}>
                  {m === "fixed" ? "Fixed-Length" : "Huffman"}
                </button>
              ))}
            </div>
          </Panel>

          {/* Run button */}
          <button
            onClick={runCompression}
            disabled={animating || !inputText.trim()}
            style={{
              width: "100%", padding: "14px 0",
              background: animating ? "rgba(0,255,65,0.05)" : "rgba(0,255,65,0.12)",
              border: "1px solid #00ff41",
              color: "#00ff41", borderRadius: 6, cursor: animating ? "not-allowed" : "pointer",
              fontSize: 13, letterSpacing: 3, textTransform: "uppercase", fontFamily: "monospace",
              textShadow: animating ? "none" : "0 0 10px #00ff41",
              boxShadow: animating ? "none" : "0 0 20px rgba(0,255,65,0.1)",
              transition: "all 0.2s", marginBottom: 16,
            }}>
            {animating ? "PROCESSING..." : "▶ COMPRESS"}
          </button>

          {/* Pipeline steps */}
          <Panel title="Pipeline">
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                [1, "Build Dictionary"],
                [2, "Position Encoding"],
                [3, mode === "huffman" ? "Huffman Optimize" : "Fixed Binary"],
                [4, "Ratio Calc"],
                [5, "Complete"],
              ].map(([n, label]) => (
                <StepBadge key={n} n={n} label={label} active={step === n} done={step > n || (step === 5 && n <= 5)} />
              ))}
            </div>
          </Panel>
        </div>

        {/* RIGHT PANEL — Results */}
        <div>
          {!result ? (
            <div style={{
              height: 400, display: "flex", alignItems: "center", justifyContent: "center",
              border: "1px dashed #0d3314", borderRadius: 8, color: "#1a5c22", fontSize: 13, letterSpacing: 2,
            }}>
              {animating ? (
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 28, marginBottom: 12, animation: "spin 1s linear infinite", display: "inline-block" }}>⟳</div>
                  <div>EXECUTING ALGORITHMS...</div>
                </div>
              ) : "← SELECT A SAMPLE & COMPRESS"}
            </div>
          ) : (
            <>
              {/* Compression Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 12 }}>
                {[
                  { label: "Unique Words", val: uniqueWords, suffix: "" },
                  { label: "Bits / Code", val: result.bits, suffix: "" },
                  { label: "Space Saved", val: result.stats.saved, suffix: "%", green: true },
                  { label: "Ratio", val: result.stats.ratio, suffix: "%", invert: true },
                ].map(({ label, val, suffix, green, invert }) => (
                  <div key={label} style={{
                    background: "rgba(0,20,5,0.7)", border: "1px solid #0d3314",
                    borderRadius: 8, padding: "12px 16px", textAlign: "center",
                  }}>
                    <div style={{ fontSize: 22, fontWeight: 900, color: green ? "#00ff41" : invert ? "#ffa500" : "#00e030", fontFamily: "monospace", textShadow: green ? "0 0 15px #00ff41" : "none" }}>
                      {val}{suffix}
                    </div>
                    <div style={{ fontSize: 9, color: "#2a6b30", letterSpacing: 2, textTransform: "uppercase", marginTop: 2 }}>{label}</div>
                  </div>
                ))}
              </div>

              {/* Size comparison */}
              <Panel title="Size Breakdown">
                <StatBar label="Original Text" value={result.stats.origBits} max={result.stats.origBits} color="#444" />
                <StatBar label="Encoded Data" value={result.stats.compBits} max={result.stats.origBits} color="#00a82a" />
                <StatBar label="Dictionary Overhead" value={result.stats.dictBits} max={result.stats.origBits} color="#005a10" />
                <StatBar label="Total Compressed" value={result.stats.totalCompressed} max={result.stats.origBits} color="#00ff41" />
              </Panel>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {/* Dictionary */}
                <Panel title={`Dictionary (${uniqueWords} words)`}>
                  <div style={{ maxHeight: 180, overflowY: "auto", scrollbarWidth: "thin", scrollbarColor: "#0d3314 transparent" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: "monospace" }}>
                      <thead>
                        <tr>
                          <th style={{ color: "#2a6b30", textAlign: "left", padding: "2px 6px 4px 0", borderBottom: "1px solid #0d3314" }}>WORD</th>
                          <th style={{ color: "#2a6b30", padding: "2px 6px 4px", borderBottom: "1px solid #0d3314" }}>POS</th>
                          <th style={{ color: "#2a6b30", padding: "2px 0 4px 6px", borderBottom: "1px solid #0d3314" }}>FREQ</th>
                          {mode === "huffman" && <th style={{ color: "#2a6b30", padding: "2px 0 4px 6px", borderBottom: "1px solid #0d3314" }}>CODE</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(result.dict).slice(0, 30).map(([word, { position, frequency }]) => (
                          <tr key={word}>
                            <td style={{ color: "#00e030", padding: "2px 6px 2px 0" }}>{word}</td>
                            <td style={{ color: "#005a10", padding: "2px 6px", textAlign: "center" }}>{position}</td>
                            <td style={{ color: "#00a82a", padding: "2px 0 2px 6px", textAlign: "center" }}>{frequency}×</td>
                            {mode === "huffman" && (
                              <td style={{ padding: "2px 0 2px 6px" }}>
                                <span style={{ color: result.codebook[position]?.length <= 3 ? "#00ff41" : "#005a10", fontSize: 10 }}>
                                  {result.codebook[position]}
                                </span>
                              </td>
                            )}
                          </tr>
                        ))}
                        {uniqueWords > 30 && <tr><td colSpan={4} style={{ color: "#1a5c22", fontSize: 10, paddingTop: 4 }}>+{uniqueWords - 30} more…</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </Panel>

                {/* Position array */}
                <Panel title="Position Array">
                  <div style={{ maxHeight: 180, overflowY: "auto" }}>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                      {result.positions.slice(0, 80).map((p, i) => (
                        <div key={i} style={{
                          background: "rgba(0,255,65,0.06)", border: "1px solid #0d3314",
                          borderRadius: 3, padding: "2px 6px", fontSize: 10, color: "#00e030", fontFamily: "monospace",
                        }}>
                          <span style={{ color: "#1a5c22" }}>{result.tokens[i]}</span>
                          <span style={{ color: "#005a10" }}>→</span>
                          <span style={{ color: "#00ff41" }}>{p}</span>
                        </div>
                      ))}
                      {result.positions.length > 80 && <span style={{ color: "#1a5c22", fontSize: 10, alignSelf: "center" }}>+{result.positions.length - 80} more</span>}
                    </div>
                  </div>
                </Panel>
              </div>

              {/* Binary output comparison */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Panel title={`Fixed Binary (${result.fixedBin.length} bits)`} highlight={mode === "fixed"}>
                  <BinaryDisplay data={result.fixedBin} maxLen={120} />
                </Panel>
                <Panel title={`Huffman Binary (${result.huffBin.length} bits)`} highlight={mode === "huffman"}>
                  <BinaryDisplay data={result.huffBin} maxLen={120} />
                </Panel>
              </div>

              {/* Huffman vs Fixed comparison bar */}
              {result.huffBin.length > 0 && result.fixedBin.length > 0 && (
                <Panel title="Fixed vs Huffman Comparison">
                  <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11, color: "#2a6b30", marginBottom: 6, fontFamily: "monospace" }}>
                        Fixed: <span style={{ color: "#ffa500" }}>{result.fixedBin.length}</span> bits &nbsp;
                        Huffman: <span style={{ color: "#00ff41" }}>{result.huffBin.length}</span> bits &nbsp;
                        <span style={{ color: "#00ff41" }}>
                          {result.huffBin.length < result.fixedBin.length
                            ? `Huffman saves ${result.fixedBin.length - result.huffBin.length} bits (${Math.round(((result.fixedBin.length - result.huffBin.length) / result.fixedBin.length) * 100)}%)`
                            : "Fixed is equal or better for this input"}
                        </span>
                      </div>
                      <div style={{ height: 8, background: "#0a1f0b", borderRadius: 4, overflow: "hidden", position: "relative" }}>
                        <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: "100%", background: "#ffa500", borderRadius: 4 }} />
                        <div style={{
                          position: "absolute", left: 0, top: 0, height: "100%",
                          width: `${(result.huffBin.length / result.fixedBin.length) * 100}%`,
                          background: "#00ff41", borderRadius: 4, transition: "width 0.6s ease",
                        }} />
                      </div>
                    </div>
                  </div>
                </Panel>
              )}

              {/* Decompression */}
              <Panel title="Decompression Test">
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
                  <button onClick={runDecompress} style={{
                    padding: "8px 20px", background: "rgba(0,255,65,0.08)",
                    border: "1px solid #00a82a", color: "#00a82a", borderRadius: 4,
                    cursor: "pointer", fontSize: 11, letterSpacing: 2, fontFamily: "monospace",
                    textTransform: "uppercase",
                  }}>▶ Decompress</button>
                  {decompressed && (
                    <div style={{ fontSize: 10, color: "#00ff41" }}>
                      {tokenize(decompressed).join(" ") === tokenize(inputText).join(" ") ? "✓ PERFECT MATCH" : "⚠ MISMATCH"}
                    </div>
                  )}
                </div>
                {decompressed && (
                  <div style={{ fontSize: 11, color: "#00e030", fontFamily: "monospace", lineHeight: 1.7, padding: "8px 12px", background: "rgba(0,255,65,0.03)", borderRadius: 4, border: "1px solid #0d3314" }}>
                    {decompressed}
                  </div>
                )}
              </Panel>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #0d3314; border-radius: 2px; }
      `}</style>
    </div>
  );
}
