"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Card, Field, CopyButton, btnPrimary, btnGhost, inputCls } from "@/components/career/ui";

/* ---------- shared image helpers (canvas, in-browser only) ---------- */

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read that image."));
    img.src = url;
  });
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

/* ---------- 1. Image Resizer ---------- */

export function ImageResizer() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [orig, setOrig] = useState({ w: 0, h: 0 });
  const [w, setW] = useState(800);
  const [h, setH] = useState(600);
  const [lock, setLock] = useState(true);
  const [format, setFormat] = useState("image/png");
  const [msg, setMsg] = useState("");
  const [capMsg, setCapMsg] = useState("");

  const onFile = async (f: File) => {
    try {
      const img = await loadImage(f);
      setFile(f); setOrig({ w: img.naturalWidth, h: img.naturalHeight });
      // The HTML max attribute does not clamp typed values, and a very large
      // original would exceed the 8000 px cap — clamp here and in resize().
      setW(Math.min(8000, img.naturalWidth)); setH(Math.min(8000, img.naturalHeight));
      setPreview(URL.createObjectURL(f)); setMsg("");
      setCapMsg(img.naturalWidth > 8000 || img.naturalHeight > 8000 ? "This photo is larger than 8000 px, so it was set to the 8000 px limit." : "");
    } catch { setMsg("Could not read that image. Try a JPG, PNG or WebP file."); }
  };

  const resize = async () => {
    if (!file) return;
    try {
      const img = await loadImage(file);
      const canvas = document.createElement("canvas");
      canvas.width = Math.min(8000, w); canvas.height = Math.min(8000, h);
      const cw = Math.min(8000, w); const ch = Math.min(8000, h);
      canvas.getContext("2d")!.drawImage(img, 0, 0, cw, ch);
      canvas.toBlob((b) => {
        if (!b) { setMsg("Resize failed in this browser."); return; }
        const ext = format === "image/jpeg" ? "jpg" : format === "image/webp" ? "webp" : "png";
        downloadBlob(b, `resized-${cw}x${ch}.${ext}`);
        setMsg(`Downloaded ${cw}×${ch} (${fmtBytes(b.size)}).`);
      }, format);
    } catch { setMsg("Resize failed. Try another image."); }
  };

  return (
    <div className="space-y-6">
      <Card title="Upload a photo">
        <label className={`${btnPrimary} cursor-pointer`}>
          Choose image
          <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
        </label>
        {orig.w > 0 && <p className="mt-3 text-sm text-slate-300">Original size: {orig.w} × {orig.h} pixels.</p>}
        {preview && <img src={preview} alt="Uploaded preview" className="mt-4 max-h-72 rounded-xl border border-white/10 object-contain" />}
      </Card>
      {file && (
        <Card title="New size">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Width (px)"><input type="number" className={inputCls} value={w} min={1} max={8000} onChange={(e) => { const raw = Number(e.target.value) || 1; const v = Math.min(8000, Math.max(1, raw)); setW(v); setCapMsg(raw > 8000 ? "Width is limited to 8000 px." : ""); if (lock && orig.w) setH(Math.min(8000, Math.max(1, Math.round((v / orig.w) * orig.h)))); }} /></Field>
            <Field label="Height (px)"><input type="number" className={inputCls} value={h} min={1} max={8000} onChange={(e) => { const raw = Number(e.target.value) || 1; const v = Math.min(8000, Math.max(1, raw)); setH(v); setCapMsg(raw > 8000 ? "Height is limited to 8000 px." : ""); if (lock && orig.h) setW(Math.min(8000, Math.max(1, Math.round((v / orig.h) * orig.w)))); }} /></Field>
            <Field label="Download format">
              <select className={inputCls} value={format} onChange={(e) => setFormat(e.target.value)}>
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </select>
            </Field>
          </div>
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} /> Keep original shape (aspect ratio)
          </label>
          <button type="button" className={`${btnPrimary} mt-4`} onClick={resize}>Resize &amp; download</button>
          {msg && <p className="mt-3 text-sm text-accent">{msg}</p>}
          {capMsg && <p className="mt-2 text-xs text-amber-300">{capMsg}</p>}
        </Card>
      )}
      <p className="text-xs text-slate-500">Private: the photo is resized inside your browser only. It is never uploaded to our servers. Width and height are limited to 8000 px.</p>
    </div>
  );
}

/* ---------- 2. Image Compressor ---------- */

export function ImageCompressor() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [quality, setQuality] = useState(0.7);
  const [format, setFormat] = useState("image/jpeg");
  const [result, setResult] = useState<{ size: number; url: string } | null>(null);
  const [msg, setMsg] = useState("");

  const onFile = async (f: File) => {
    setFile(f); setResult(null); setMsg("");
    try { const img = await loadImage(f); setPreview(URL.createObjectURL(f)); void img; }
    catch { setMsg("Could not read that image."); }
  };

  const compress = async () => {
    if (!file) return;
    try {
      const img = await loadImage(file);
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      canvas.getContext("2d")!.drawImage(img, 0, 0);
      canvas.toBlob((b) => {
        if (!b) { setMsg("Compression failed in this browser."); return; }
        setResult({ size: b.size, url: URL.createObjectURL(b) });
        const pct = Math.round((1 - b.size / file.size) * 100);
        setMsg(pct >= 0
          ? `Compressed: ${fmtBytes(file.size)} → ${fmtBytes(b.size)} (${pct}% smaller).`
          : `Compressed: ${fmtBytes(file.size)} → ${fmtBytes(b.size)} (${-pct}% larger — try a lower quality or JPG/WebP).`);
      }, format, quality);
    } catch { setMsg("Compression failed. Try another image."); }
  };

  return (
    <div className="space-y-6">
      <Card title="Upload a photo">
        <label className={`${btnPrimary} cursor-pointer`}>
          Choose image
          <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
        </label>
        {file && <p className="mt-3 text-sm text-slate-300">Original: {file.name} — {fmtBytes(file.size)}</p>}
        {preview && <img src={preview} alt="Uploaded preview" className="mt-4 max-h-72 rounded-xl border border-white/10 object-contain" />}
      </Card>
      {file && (
        <Card title="Compression settings">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`Quality: ${Math.round(quality * 100)}%`}>
              <input type="range" min={0.1} max={1} step={0.05} value={quality} disabled={format === "image/png"} onChange={(e) => setQuality(Number(e.target.value))} className="w-full disabled:opacity-40" />
              {format === "image/png" && <p className="mt-1 text-xs text-slate-500">Quality applies to JPG/WebP only — PNG is lossless, so this slider has no effect on PNG files. Choose JPG or WebP for a smaller file.</p>}
            </Field>
            <Field label="Download format">
              <select className={inputCls} value={format} onChange={(e) => setFormat(e.target.value)}>
                <option value="image/jpeg">JPG (smallest, no transparency)</option>
                <option value="image/webp">WebP (small, modern)</option>
                <option value="image/png">PNG (largest, keeps transparency)</option>
              </select>
            </Field>
          </div>
          <p className="mt-2 text-xs text-slate-500">Tip: 70–80% quality looks the same as the original for most photos, at a fraction of the size. Below 50% you will start to see artefacts.</p>
          <button type="button" className={`${btnPrimary} mt-4`} onClick={compress}>Compress</button>
          {msg && <p className="mt-3 text-sm text-accent">{msg}</p>}
          {result && (
            <div className="mt-4">
              <img src={result.url} alt="Compressed preview" className="max-h-72 rounded-xl border border-white/10 object-contain" />
              <div className="mt-3"><a href={result.url} download={`compressed.${format === "image/jpeg" ? "jpg" : format === "image/webp" ? "webp" : "png"}`} className={btnPrimary}>Download compressed image</a></div>
            </div>
          )}
        </Card>
      )}
      <p className="text-xs text-slate-500">Private: compression happens inside your browser only. Nothing is uploaded.</p>
    </div>
  );
}

/* ---------- 3. Password Generator ---------- */

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{}";

export function PasswordGenerator() {
  const [len, setLen] = useState(16);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [pwd, setPwd] = useState("");

  const generate = () => {
    let pool = "";
    if (useUpper) pool += UPPER;
    if (useLower) pool += LOWER;
    if (useDigits) pool += DIGITS;
    if (useSymbols) pool += SYMBOLS;
    if (!pool) { setPwd(""); return; }
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    setPwd(Array.from(bytes, (b) => pool[b % pool.length]).join(""));
  };

  // Strength counts length AND character variety: a long letters-only
  // password is weaker than a long password mixing cases, digits and symbols.
  const classesUsed = [useUpper, useLower, useDigits, useSymbols].filter(Boolean).length;
  const lenScore = len >= 20 ? 4 : len >= 16 ? 3 : len >= 12 ? 2 : 1;
  const strengthScore = lenScore + classesUsed;
  const strength = strengthScore >= 7 ? "Very strong" : strengthScore >= 5 ? "Strong" : strengthScore >= 3 ? "Good" : "Weak — use a longer password and more character types";
  return (
    <div className="space-y-6">
      <Card title="Password settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`Length: ${len} characters`}>
            <input type="range" min={8} max={32} step={1} value={len} onChange={(e) => setLen(Number(e.target.value))} className="w-full" />
          </Field>
          <div className="flex flex-wrap items-center gap-4 pt-6 text-sm text-slate-300">
            {[[useUpper, setUseUpper, "A–Z"], [useLower, setUseLower, "a–z"], [useDigits, setUseDigits, "0–9"], [useSymbols, setUseSymbols, "!@#"]].map(([v, s, l], i) => (
              <label key={i} className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={v as boolean} onChange={(e) => (s as (b: boolean) => void)(e.target.checked)} /> {l as string}
              </label>
            ))}
          </div>
        </div>
        <button type="button" className={`${btnPrimary} mt-4`} onClick={generate}>Generate password</button>
      </Card>
      {pwd && (
        <Card title={`Your password — ${strength}`} action={<CopyButton text={pwd} label="Copy" />}>
          <p className="break-all rounded-xl border border-white/10 bg-white/[0.03] p-4 font-mono text-base text-white">{pwd}</p>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">Generated with your browser's secure random generator. It is never saved or sent anywhere — copy it now, and store it in a password manager. Never reuse one password on many sites.</p>
        </Card>
      )}
    </div>
  );
}

/* ---------- 4. JWT Secret Generator ---------- */

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function JwtSecretGenerator() {
  const [format, setFormat] = useState("base64url");
  const [numBytes, setNumBytes] = useState(32);
  const [pwdLen, setPwdLen] = useState(32);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSymbols, setUseSymbols] = useState(false);
  const [excludeSimilar, setExcludeSimilar] = useState(true);
  const [secret, setSecret] = useState("");

  const generate = () => {
    if (format === "password") {
      let pool = "";
      if (useUpper) pool += UPPER;
      if (useLower) pool += LOWER;
      if (useDigits) pool += DIGITS;
      if (useSymbols) pool += SYMBOLS;
      if (excludeSimilar) pool = pool.replace(/[0OIl1]/g, "");
      if (!pool) { setSecret(""); return; }
      const bytes = new Uint8Array(pwdLen);
      crypto.getRandomValues(bytes);
      setSecret(Array.from(bytes, (b) => pool[b % pool.length]).join(""));
      return;
    }
    const bytes = new Uint8Array(numBytes);
    crypto.getRandomValues(bytes);
    if (format === "hex") setSecret(bytesToHex(bytes));
    else if (format === "base64") setSecret(bytesToBase64(bytes));
    else setSecret(bytesToBase64Url(bytes));
  };

  const entropyBits = format === "password"
    ? (() => {
        let pool = "";
        if (useUpper) pool += UPPER;
        if (useLower) pool += LOWER;
        if (useDigits) pool += DIGITS;
        if (useSymbols) pool += SYMBOLS;
        if (excludeSimilar) pool = pool.replace(/[0OIl1]/g, "");
        return pool ? Math.round(pwdLen * Math.log2(pool.length)) : 0;
      })()
    : numBytes * 8;

  return (
    <div className="space-y-6">
      <Card title="Secret settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Format">
            <select className={inputCls} value={format} onChange={(e) => setFormat(e.target.value)}>
              <option value="base64url">Base64URL — usual JWT secret</option>
              <option value="hex">Hex</option>
              <option value="base64">Base64</option>
              <option value="password">Custom password</option>
            </select>
          </Field>
          {format === "password" ? (
            <Field label={`Length: ${pwdLen} characters`}>
              <input type="range" min={8} max={64} step={1} value={pwdLen} onChange={(e) => setPwdLen(Number(e.target.value))} className="w-full" />
            </Field>
          ) : (
            <Field label={`Length: ${numBytes} bytes (${numBytes * 8} bits)`}>
              <input type="range" min={16} max={128} step={1} value={numBytes} onChange={(e) => setNumBytes(Number(e.target.value))} className="w-full" />
            </Field>
          )}
        </div>
        {format === "password" && (
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-300">
            {[[useUpper, setUseUpper, "A–Z"], [useLower, setUseLower, "a–z"], [useDigits, setUseDigits, "0–9"], [useSymbols, setUseSymbols, "!@#"]].map(([v, s, l], i) => (
              <label key={i} className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={v as boolean} onChange={(e) => (s as (b: boolean) => void)(e.target.checked)} /> {l as string}
              </label>
            ))}
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={excludeSimilar} onChange={(e) => setExcludeSimilar(e.target.checked)} /> Exclude similar (0, O, I, l, 1)
            </label>
          </div>
        )}
        {format === "base64url" && numBytes < 32 && (
          <p className="mt-4 text-sm text-amber-300">For HS256 JWT signing, use at least 32 bytes (256 bits). For HS512, use 64 bytes.</p>
        )}
        <button type="button" className={`${btnPrimary} mt-4`} onClick={generate}>Generate secret</button>
      </Card>
      {secret && (
        <Card title={`Your secret — about ${entropyBits} bits of entropy`} action={<CopyButton text={secret} label="Copy secret" />}>
          <p className="break-all rounded-xl border border-white/10 bg-white/[0.03] p-4 font-mono text-base text-white">{secret}</p>
          <p className="mt-3 text-sm text-slate-400">Ready for your .env file:</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <p className="break-all rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 font-mono text-sm text-slate-200">JWT_SECRET={secret}</p>
            <CopyButton text={`JWT_SECRET=${secret}`} label="Copy .env line" />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">Generated with your browser's secure random generator. It is never saved or sent anywhere — copy it now, and store it in your password manager or .env file. Never commit a real secret to git or share it in chat.</p>
        </Card>
      )}
    </div>
  );
}

/* ---------- 5. Unit Converter ---------- */

const UNITS: Record<string, { label: string; toBase: (v: number) => number; fromBase: (v: number) => number }[]> = {
  length: [
    { label: "Metres (m)", toBase: (v) => v, fromBase: (v) => v },
    { label: "Kilometres (km)", toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    { label: "Centimetres (cm)", toBase: (v) => v / 100, fromBase: (v) => v * 100 },
    { label: "Millimetres (mm)", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
    { label: "Feet (ft)", toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
    { label: "Inches (in)", toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    { label: "Miles (mi)", toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
  ],
  weight: [
    { label: "Kilograms (kg)", toBase: (v) => v, fromBase: (v) => v },
    { label: "Grams (g)", toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
    { label: "Pounds (lb)", toBase: (v) => v * 0.45359237, fromBase: (v) => v / 0.45359237 },
    { label: "Ounces (oz)", toBase: (v) => v * 0.0283495231, fromBase: (v) => v / 0.0283495231 },
    { label: "Tonnes (t)", toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
  ],
  temperature: [
    { label: "Celsius (°C)", toBase: (v) => v, fromBase: (v) => v },
    { label: "Fahrenheit (°F)", toBase: (v) => (v - 32) * 5 / 9, fromBase: (v) => v * 9 / 5 + 32 },
    { label: "Kelvin (K)", toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
  ],
};

export function UnitConverter() {
  const [cat, setCat] = useState("length");
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(4);
  const [val, setVal] = useState("1");
  const list = UNITS[cat];
  const fromUnit = list[Math.min(from, list.length - 1)];
  const toUnit = list[Math.min(to, list.length - 1)];
  const num = Number(val);
  const out = val.trim() !== "" && !Number.isNaN(num) ? toUnit.fromBase(fromUnit.toBase(num)) : null;
  return (
    <div className="space-y-6">
      <Card title="Convert">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="What are you converting?">
            <select className={inputCls} value={cat} onChange={(e) => { setCat(e.target.value); setFrom(0); setTo(1); }}>
              <option value="length">Length</option>
              <option value="weight">Weight</option>
              <option value="temperature">Temperature</option>
            </select>
          </Field>
          <Field label="Value"><input type="number" className={inputCls} value={val} onChange={(e) => setVal(e.target.value)} /></Field>
          <Field label="From">
            <select className={inputCls} value={from} onChange={(e) => setFrom(Number(e.target.value))}>
              {list.map((u, i) => <option key={u.label} value={i}>{u.label}</option>)}
            </select>
          </Field>
          <Field label="To">
            <select className={inputCls} value={to} onChange={(e) => setTo(Number(e.target.value))}>
              {list.map((u, i) => <option key={u.label} value={i}>{u.label}</option>)}
            </select>
          </Field>
        </div>
        {out !== null ? (
          <p className="mt-5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-lg text-white">
            {val} {fromUnit.label} = <strong>{Number(out.toFixed(6)).toString()} {toUnit.label}</strong>
          </p>
        ) : (
          <p className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-400">Enter a value to convert.</p>
        )}
      </Card>
      <p className="text-xs text-slate-500">Common daily conversions: 1 foot = 30.48 cm, 1 kg = 2.205 lb, 1 mile = 1.609 km, 0°C = 32°F, 100°C = 212°F.</p>
    </div>
  );
}

/* ---------- 5. Age Calculator ---------- */

export function AgeCalculator() {
  const [dob, setDob] = useState("");
  const result = useMemo(() => {
    if (!dob) return null;
    const birth = new Date(`${dob}T00:00:00`);
    const now = new Date();
    if (Number.isNaN(birth.getTime()) || birth > now) return { error: "Please pick a date of birth in the past." };
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();
    let days = now.getDate() - birth.getDate();
    if (days < 0) { months -= 1; const prev = new Date(now.getFullYear(), now.getMonth(), 0); days += prev.getDate(); }
    if (months < 0) { years -= 1; months += 12; }
    const daysLived = Math.floor((now.getTime() - birth.getTime()) / 86400000);
    const next = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
    if (next < now) next.setFullYear(now.getFullYear() + 1);
    const daysToNext = Math.ceil((next.getTime() - now.getTime()) / 86400000);
    return { years, months, days, daysLived, daysToNext };
  }, [dob]);
  return (
    <div className="space-y-6">
      <Card title="Your date of birth">
        <Field label="Date of birth"><input type="date" className={inputCls} value={dob} onChange={(e) => setDob(e.target.value)} /></Field>
      </Card>
      {result && ("error" in result ? (
        <p className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{result.error}</p>
      ) : (
        <Card title="Your exact age">
          <p className="text-2xl font-bold text-white">{result.years} years, {result.months} months, {result.days} days</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-slate-300">Total days lived: <strong className="text-white">{result.daysLived.toLocaleString()}</strong></p>
            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-slate-300">Next birthday in: <strong className="text-white">{result.daysToNext} days</strong></p>
          </div>
        </Card>
      ))}
      <p className="text-xs text-slate-500">Your date of birth is used only for this calculation in your browser. It is never saved or sent anywhere.</p>
    </div>
  );
}

/* ---------- 6. Word Counter ---------- */

export function WordCounter() {
  const [text, setText] = useState("");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const charsNoSpaces = text.replace(/\s/g, "").length;
  const sentences = text.trim() ? text.split(/[.!?]+/).filter((s) => s.trim()).length : 0;
  const paras = text.trim() ? text.split(/\n\s*\n/).filter((s) => s.trim()).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return (
    <div className="space-y-6">
      <Card title="Paste your text">
        <textarea className={inputCls} rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste or type your text here…" />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={() => setText("")}>Clear</button>
          {text && <CopyButton text={text} label="Copy text" />}
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[[words, "Words"], [chars, "Characters"], [charsNoSpaces, "Characters (no spaces)"], [sentences, "Sentences"], [paras, "Paragraphs"], [words ? `${minutes} min` : "0 min", "Reading time"]].map(([v, l]) => (
          <div key={l as string} className="card-border rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-white">{v}</p>
            <p className="mt-1 text-xs text-slate-400">{l}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500">Reading time assumes about 200 words per minute. Your text stays in your browser only.</p>
    </div>
  );
}

/* ---------- 7. Magnifier (image lens + text magnifier) ---------- */

export function ImageMagnifier() {
  const [preview, setPreview] = useState("");
  const [zoom, setZoom] = useState(3);
  const [lensSize, setLensSize] = useState(200);
  const [lens, setLens] = useState<{ x: number; y: number; dw: number; dh: number } | null>(null);
  const [text, setText] = useState("Type or paste small text here, then read it big below.");
  const [fontSize, setFontSize] = useState(64);
  const [bold, setBold] = useState(true);
  const [contrast, setContrast] = useState("dark");
  const containerRef = useRef<HTMLDivElement>(null);

  const onFile = (f: File) => { setPreview(URL.createObjectURL(f)); setLens(null); };

  const move = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) { setLens(null); return; }
    setLens({ x, y, dw: rect.width, dh: rect.height });
  };

  const contrastCls = contrast === "light" ? "bg-white text-black" : contrast === "yellow" ? "bg-black text-yellow-300" : "bg-black text-white";

  return (
    <div className="space-y-6">
      <Card title="Magnify a photo">
        <label className={`${btnPrimary} cursor-pointer`}>
          Choose image
          <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
        </label>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={`Zoom: ${zoom}×`}>
            <input type="range" min={2} max={6} step={1} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full" />
          </Field>
          <Field label="Lens size">
            <select className={inputCls} value={lensSize} onChange={(e) => setLensSize(Number(e.target.value))}>
              <option value={150}>Small (150px)</option>
              <option value={200}>Medium (200px)</option>
              <option value={300}>Large (300px)</option>
            </select>
          </Field>
        </div>
        {!preview && <p className="mt-4 text-sm text-slate-400">Upload a photo, then move your mouse (or finger) over it — a round lens will magnify whatever is underneath.</p>}
        {preview && (
          <div
            ref={containerRef}
            className="relative mt-4 cursor-none overflow-hidden rounded-xl border border-white/10"
            onMouseMove={(e) => move(e.clientX, e.clientY)}
            onMouseLeave={() => setLens(null)}
            onTouchMove={(e) => { const t = e.touches[0]; if (t) move(t.clientX, t.clientY); }}
            onTouchEnd={() => setLens(null)}
          >
            <img src={preview} alt="Uploaded photo to magnify" className="block w-full" draggable={false} />
            {lens && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-10 border-4 border-white shadow-2xl"
                style={{
                  width: lensSize, height: lensSize, borderRadius: "50%",
                  left: lens.x - lensSize / 2, top: lens.y - lensSize / 2,
                  backgroundImage: `url(${preview})`, backgroundRepeat: "no-repeat",
                  backgroundSize: `${lens.dw * zoom}px ${lens.dh * zoom}px`,
                  backgroundPosition: `${-(lens.x * zoom - lensSize / 2)}px ${-(lens.y * zoom - lensSize / 2)}px`,
                }}
              />
            )}
          </div>
        )}
      </Card>
      <Card title="Magnify text">
        <Field label="Text to magnify"><textarea className={inputCls} rows={3} value={text} onChange={(e) => setText(e.target.value)} /></Field>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label={`Text size: ${fontSize}px`}>
            <input type="range" min={24} max={120} step={4} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full" />
          </Field>
          <Field label="Contrast">
            <select className={inputCls} value={contrast} onChange={(e) => setContrast(e.target.value)}>
              <option value="dark">White on black</option>
              <option value="light">Black on white</option>
              <option value="yellow">Yellow on black</option>
            </select>
          </Field>
          <label className="flex cursor-pointer items-center gap-2 pt-6 text-sm text-slate-300">
            <input type="checkbox" checked={bold} onChange={(e) => setBold(e.target.checked)} /> Bold text
          </label>
        </div>
        <div className={`mt-4 rounded-xl p-6 leading-snug ${contrastCls}`} style={{ fontSize, fontWeight: bold ? 700 : 400 }}>
          {text || "Your magnified text will appear here."}
        </div>
      </Card>
      <p className="text-xs text-slate-500">Private: photos and text are magnified inside your browser only. Nothing is uploaded. On a phone, drag your finger across the photo to move the lens.</p>
    </div>
  );
}

/* ---------- 8. Health Tracker (generic, browser-only) ---------- */
/* No account, no uploads, no server. Everything is stored in this browser
 * only (localStorage). No lab results, no names, no pre-filled personal data.
 * Calorie figures are estimates. General information only, not medical advice. */

type HTProfile = { age: number; sex: "male" | "female"; weightKg: number; heightCm: number; activity: string; goal: string; firstName: string; conditions: string[] };
type HTFood = { name: string; kcal: number };
type HTExercise = { name: string; minutes: number; kcal: number };
type HTMedDef = { name: string; time: string };
type HTDay = { foods: HTFood[]; waterMl: number; exercises: HTExercise[]; medTaken: string[] };
type HTStore = { profile: HTProfile | null; medList: HTMedDef[]; days: Record<string, HTDay> };

const HT_KEY = "ag-health-tracker-v1";

const HT_FOODS: { name: string; kcal: number }[] = [
  { name: "Roti / chapati (1)", kcal: 110 },
  { name: "Boiled rice (1 cup)", kcal: 200 },
  { name: "Daal (1 bowl)", kcal: 150 },
  { name: "Mixed vegetable sabzi (1 serving)", kcal: 140 },
  { name: "Chicken curry (1 serving)", kcal: 250 },
  { name: "Beef / mutton curry (1 serving)", kcal: 300 },
  { name: "Fish (1 serving)", kcal: 200 },
  { name: "Boiled egg (1)", kcal: 70 },
  { name: "Milk (1 glass)", kcal: 150 },
  { name: "Tea with milk and sugar (1 cup)", kcal: 90 },
  { name: "Yogurt / dahi (1 bowl)", kcal: 60 },
  { name: "Paratha (1)", kcal: 220 },
  { name: "Kheer (1 cup)", kcal: 220 },
  { name: "Bread slice (1)", kcal: 80 },
  { name: "Apple (1)", kcal: 75 },
  { name: "Banana (1)", kcal: 100 },
  { name: "Orange (1)", kcal: 60 },
  { name: "Dates (3)", kcal: 90 },
  { name: "Nuts, small handful (30 g)", kcal: 170 },
  { name: "Salad bowl", kcal: 40 },
];

const HT_EXERCISES: { name: string; met: number }[] = [
  { name: "Brisk walk", met: 3.8 },
  { name: "Slow walk", met: 2.5 },
  { name: "Running", met: 8 },
  { name: "Cycling", met: 7 },
  { name: "Swimming", met: 6 },
  { name: "Gym / weights", met: 5 },
  { name: "Cricket", met: 5 },
  { name: "Football", met: 7 },
  { name: "Yoga", met: 2.5 },
  { name: "Household chores", met: 3 },
];

const HT_ACTIVITY: Record<string, { label: string; mult: number }> = {
  sedentary: { label: "Sedentary — desk work, little exercise", mult: 1.2 },
  light: { label: "Lightly active — light exercise 1–3 days a week", mult: 1.375 },
  moderate: { label: "Moderately active — exercise 3–5 days a week", mult: 1.55 },
  active: { label: "Very active — hard exercise 6–7 days a week", mult: 1.725 },
};

/* General food guidance per condition. General information only — never a
 * prescription, and a doctor's advice always comes first. */
const HT_CONDITIONS: { id: string; label: string; do: string[]; eat: string[]; avoid: string[] }[] = [
  {
    id: "diabetes", label: "Diabetes (high blood sugar)",
    do: ["Walk 30 minutes every day.", "Eat at regular times, not one very big meal.", "Check blood sugar as your doctor advised."],
    eat: ["Whole wheat roti, brown rice in small portions", "Daal, vegetables and salad", "Low-fat dahi and milk", "Apple, orange or guava in small portions"],
    avoid: ["Sugary drinks and packed juices", "Sweets, mithai and bakery items", "White bread and large plates of white rice", "Fried snacks (samosa, pakora)"],
  },
  {
    id: "blood-pressure", label: "High blood pressure",
    do: ["Walk 30 minutes every day.", "Keep salt low — taste before adding more.", "Keep your weight steady."],
    eat: ["Vegetables and salad", "Fruits — banana, orange, guava", "Low-fat dahi and milk", "Unsalted nuts in small amounts"],
    avoid: ["Extra salt and salty snacks (namkeen, papad)", "Pickles and chutneys with lots of salt", "Processed and fast food", "Very salty restaurant food"],
  },
  {
    id: "cholesterol", label: "High cholesterol",
    do: ["Walk or run most days.", "Keep fried food to rare occasions.", "Keep your weight steady."],
    eat: ["Oats, whole wheat and daal", "Vegetables and salad", "Fish (not fried)", "Olive or mustard oil instead of ghee"],
    avoid: ["Red meat (beef, mutton) and organ meat", "Ghee, butter and full-fat cheese", "Fried food and bakery items", "Processed meat (sausages, salami)"],
  },
  {
    id: "uric-acid", label: "High uric acid / gout",
    do: ["Drink 2.5–3 litres of water a day.", "Walk 30 minutes every day.", "Lose weight slowly if you are overweight — never crash-diet."],
    eat: ["Low-fat dahi and milk", "Most vegetables and salad", "Fruits and whole wheat roti", "Cherries when available"],
    avoid: ["Red meat and organ meat (liver, kidney)", "Alcohol (beer and all alcohol)", "Sugary sodas and packed juices", "Sardines, anchovies and shellfish", "Too much fried food"],
  },
  {
    id: "kidney", label: "Kidney issues",
    do: ["Follow the diet your doctor gave you exactly.", "Take medicines only as your doctor prescribed.", "Ask your doctor before trying any new food or supplement."],
    eat: ["Only what your kidney doctor advises — portions matter as much as the food itself"],
    avoid: ["Extra salt", "Star fruit (carambola)", "Painkillers and herbal products without asking your doctor", "Cola drinks unless your doctor allows them"],
  },
  {
    id: "heart", label: "Heart disease",
    do: ["Walk every day, as much as your doctor allows.", "Do not smoke.", "Keep your weight and blood pressure in check."],
    eat: ["Vegetables, whole grains and daal", "Fish (not fried)", "Olive oil instead of ghee", "Fruits every day"],
    avoid: ["Fried food and fast food", "Red meat and processed meat", "Too much salt", "Sugary drinks"],
  },
];

function htDayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function htEmptyDay(): HTDay {
  return { foods: [], waterMl: 0, exercises: [], medTaken: [] };
}

function htLoad(): HTStore {
  try {
    const raw = localStorage.getItem(HT_KEY);
    if (!raw) return { profile: null, medList: [], days: {} };
    const parsed = JSON.parse(raw) as HTStore;
    const p = parsed.profile;
    return {
      profile: p ? { age: p.age, sex: p.sex, weightKg: p.weightKg, heightCm: p.heightCm, activity: p.activity, goal: p.goal, firstName: (p as HTProfile).firstName ?? "", conditions: (p as HTProfile).conditions ?? [] } : null,
      medList: parsed.medList ?? [], days: parsed.days ?? {},
    };
  } catch {
    return { profile: null, medList: [], days: {} };
  }
}

function htBmr(p: HTProfile): number {
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  return Math.round(p.sex === "male" ? base + 5 : base - 161);
}

function htTarget(p: HTProfile): number {
  const t = htBmr(p) * (HT_ACTIVITY[p.activity]?.mult ?? 1.375);
  const adj = p.goal === "lose" ? -400 : p.goal === "gain" ? 300 : 0;
  return Math.round(t + adj);
}

function htBmi(p: HTProfile): number {
  const m = p.heightCm / 100;
  return Math.round((p.weightKg / (m * m)) * 10) / 10;
}

function htBmiLabel(bmi: number): string {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Healthy";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

function htWaterTarget(p: HTProfile | null): number {
  if (!p) return 2500;
  return Math.round((p.weightKg * 35) / 50) * 50;
}

export function HealthTracker() {
  const [tab, setTab] = useState<"today" | "profile" | "medicines" | "reports">("today");
  const [store, setStore] = useState<HTStore>({ profile: null, medList: [], days: {} });
  const [loaded, setLoaded] = useState(false);
  const [foodSel, setFoodSel] = useState(0);
  const [customFood, setCustomFood] = useState("");
  const [customKcal, setCustomKcal] = useState("");
  const [waterAdd, setWaterAdd] = useState("250");
  const [exSel, setExSel] = useState(0);
  const [exMin, setExMin] = useState("30");
  const [medName, setMedName] = useState("");
  const [medTime, setMedTime] = useState("08:00");
  const [form, setForm] = useState({ age: "", sex: "male", weightKg: "", heightCm: "", activity: "light", goal: "maintain", firstName: "", conditions: [] as string[] });
  const [formMsg, setFormMsg] = useState("");

  useEffect(() => {
    const s = htLoad();
    setStore(s);
    if (s.profile) {
      setForm({
        age: String(s.profile.age), sex: s.profile.sex, weightKg: String(s.profile.weightKg),
        heightCm: String(s.profile.heightCm), activity: s.profile.activity, goal: s.profile.goal,
        firstName: s.profile.firstName ?? "", conditions: s.profile.conditions ?? [],
      });
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(HT_KEY, JSON.stringify(store)); } catch { /* storage full or blocked */ }
  }, [store, loaded]);

  const todayKey = htDayKey(new Date());
  const day = store.days[todayKey] ?? htEmptyDay();
  const profile = store.profile;
  // Sample guide: without a saved profile the food guide would be invisible
  // in the page HTML (the profile loads from localStorage after first render).
  // Show the uric-acid guide as a clearly labelled sample until the visitor
  // saves a profile with conditions — the text is reused from HT_CONDITIONS.
  const guideConditions = profile && profile.conditions.length > 0
    ? profile.conditions.map((id) => HT_CONDITIONS.find((x) => x.id === id)).filter((c): c is (typeof HT_CONDITIONS)[number] => Boolean(c))
    : [HT_CONDITIONS.find((x) => x.id === "uric-acid")!];
  const guideIsSample = !(profile && profile.conditions.length > 0);
  const target = profile ? htTarget(profile) : 2000;
  const eaten = day.foods.reduce((s, f) => s + f.kcal, 0);
  const burned = day.exercises.reduce((s, e) => s + e.kcal, 0);
  const waterTarget = htWaterTarget(profile);
  const weightForBurn = profile?.weightKg ?? 65;

  const updateDay = (patch: Partial<HTDay>) => {
    setStore((s) => ({
      ...s,
      days: { ...s.days, [todayKey]: { ...(s.days[todayKey] ?? htEmptyDay()), ...patch } },
    }));
  };

  const addFood = (name: string, kcal: number) => {
    if (!name.trim() || !(kcal > 0)) return;
    updateDay({ foods: [...day.foods, { name: name.trim(), kcal: Math.round(kcal) }] });
  };

  const addExercise = () => {
    const ex = HT_EXERCISES[exSel];
    const mins = Math.max(1, Number(exMin) || 30);
    const kcal = Math.round(ex.met * weightForBurn * (mins / 60));
    updateDay({ exercises: [...day.exercises, { name: ex.name, minutes: mins, kcal }] });
  };

  const toggleCondition = (id: string) => {
    setForm((f) => ({ ...f, conditions: f.conditions.includes(id) ? f.conditions.filter((c) => c !== id) : [...f.conditions, id] }));
  };

  const toggleMed = (key: string) => {
    const taken = day.medTaken.includes(key)
      ? day.medTaken.filter((k) => k !== key)
      : [...day.medTaken, key];
    updateDay({ medTaken: taken });
  };

  const saveProfile = () => {
    const age = Number(form.age);
    const weightKg = Number(form.weightKg);
    const heightCm = Number(form.heightCm);
    if (!(age >= 10 && age <= 100) || !(weightKg >= 25 && weightKg <= 300) || !(heightCm >= 100 && heightCm <= 230)) {
      setFormMsg("Please enter a realistic age (10–100), weight (25–300 kg) and height (100–230 cm).");
      return;
    }
    setStore((s) => ({
      ...s,
      profile: { age, sex: form.sex as "male" | "female", weightKg, heightCm, activity: form.activity, goal: form.goal, firstName: form.firstName.trim(), conditions: form.conditions },
    }));
    setFormMsg("Profile saved. Your daily target is updated.");
  };

  const clearAll = () => {
    if (!window.confirm("Delete everything stored by this tool in this browser (profile, food, water, exercise and medicine records)? This cannot be undone.")) return;
    try { localStorage.removeItem(HT_KEY); } catch { /* ignore */ }
    setStore({ profile: null, medList: [], days: {} });
    setForm({ age: "", sex: "male", weightKg: "", heightCm: "", activity: "light", goal: "maintain", firstName: "", conditions: [] });
    setTab("profile");
  };

  const last7 = useMemo(() => {
    const out: { key: string; label: string; kcal: number; water: number; logged: boolean }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = htDayKey(d);
      const dd = store.days[k];
      out.push({
        key: k,
        label: d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }),
        kcal: dd ? dd.foods.reduce((s, f) => s + f.kcal, 0) : 0,
        water: dd ? dd.waterMl : 0,
        logged: !!dd,
      });
    }
    return out;
  }, [store.days]);

  const loggedDays = last7.filter((d) => d.logged);
  const avgKcal = loggedDays.length ? Math.round(loggedDays.reduce((s, d) => s + d.kcal, 0) / loggedDays.length) : 0;
  const avgWater = loggedDays.length ? Math.round(loggedDays.reduce((s, d) => s + d.water, 0) / loggedDays.length) : 0;
  const maxKcal = Math.max(1, ...last7.map((d) => d.kcal));
  const maxWater = Math.max(1, ...last7.map((d) => d.water));

  const tabs: { id: "today" | "profile" | "medicines" | "reports"; label: string }[] = [
    { id: "today", label: "Today" },
    { id: "profile", label: "Profile" },
    { id: "medicines", label: "Medicines" },
    { id: "reports", label: "Reports" },
  ];

  return (
    <div className="space-y-6">
      <figure>
        <img src="/daily-tools/health-tracker-food.webp" alt="A fresh, healthy salad bowl with chicken and vegetables" className="h-56 w-full rounded-2xl border border-white/10 object-cover sm:h-72" />
        <figcaption className="mt-2 text-xs text-slate-500">Photo: Pexels (free to use) — a fresh salad bowl.</figcaption>
      </figure>
      <p className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm leading-relaxed text-slate-200">
        Your data never leaves this browser. No account, no sign-up, nothing uploaded — your food, water, exercise and medicine records live only on this device.
        {profile ? "" : " Start on the Profile tab to get your daily calorie target."}
      </p>
      {profile?.firstName && <p className="text-lg font-semibold text-white">Hi, {profile.firstName} — here is your day.</p>}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.id} type="button" className={tab === t.id ? btnPrimary : btnGhost} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "today" && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              [`${eaten.toLocaleString()} kcal`, `Eaten today (target ${target.toLocaleString()})`],
              [`${burned.toLocaleString()} kcal`, "Burned by exercise"],
              [`${Math.max(0, target - eaten).toLocaleString()} kcal`, "Left for today"],
              [`${(day.waterMl / 1000).toFixed(1)} L / ${(waterTarget / 1000).toFixed(1)} L`, "Water today"],
            ].map(([v, l]) => (
              <div key={l as string} className="card-border rounded-2xl p-4 text-center">
                <p className="text-xl font-bold text-white">{v}</p>
                <p className="mt-1 text-xs text-slate-400">{l}</p>
              </div>
            ))}
          </div>

          <Card title={guideIsSample ? "Sample food guide — High uric acid / gout" : `Your food guide${profile.firstName ? ` — ${profile.firstName}` : ""}`}>
              {guideConditions.map((c) => {
                return (
                  <div key={c.id} className="mb-5 border-b border-white/5 pb-5 last:mb-0 last:border-0 last:pb-0">
                    <h3 className="font-semibold text-white">{c.label}</h3>
                    <div className="mt-3 grid gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-sm font-semibold text-emerald-300">Do</p>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">{c.do.map((x) => <li key={x}>{x}</li>)}</ul>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-accent">Eat</p>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">{c.eat.map((x) => <li key={x}>{x}</li>)}</ul>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-rose-300">Avoid</p>
                        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">{c.avoid.map((x) => <li key={x}>{x}</li>)}</ul>
                      </div>
                    </div>
                  </div>
                );
              })}
              <p className="mt-4 text-xs leading-relaxed text-slate-500">{guideIsSample ? "This is a sample from the food guide. Save your profile and tick your health conditions on the Profile tab, and this guide will show the advice that fits you. General information only — your doctor's advice comes first. If you take medicine for any condition, follow your doctor, not this list." : "General information only — your doctor's advice comes first. If you take medicine for any condition, follow your doctor, not this list."}</p>
            </Card>

          <Card title="Add food">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Common food (1 serving, approx. calories)">
                <select className={inputCls} value={foodSel} onChange={(e) => setFoodSel(Number(e.target.value))}>
                  {HT_FOODS.map((f, i) => <option key={f.name} value={i}>{f.name} — ~{f.kcal} kcal</option>)}
                </select>
              </Field>
              <div className="flex items-end">
                <button type="button" className={btnPrimary} onClick={() => addFood(HT_FOODS[foodSel].name, HT_FOODS[foodSel].kcal)}>Add serving</button>
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <Field label="Or your own food"><input type="text" className={inputCls} value={customFood} onChange={(e) => setCustomFood(e.target.value)} placeholder="e.g. Chicken biryani" /></Field>
              <Field label="Calories (kcal)"><input type="number" className={inputCls} value={customKcal} min={0} onChange={(e) => setCustomKcal(e.target.value)} placeholder="e.g. 450" /></Field>
              <div className="flex items-end">
                <button type="button" className={btnGhost} onClick={() => { addFood(customFood, Number(customKcal)); setCustomFood(""); setCustomKcal(""); }}>Add custom food</button>
              </div>
            </div>
            {day.foods.length > 0 && (
              <ul className="mt-4 space-y-2">
                {day.foods.map((f, i) => (
                  <li key={i} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-200">
                    <span>{f.name} — <strong className="text-white">{f.kcal} kcal</strong></span>
                    <button type="button" className="text-rose-300 hover:text-rose-200" onClick={() => updateDay({ foods: day.foods.filter((_, j) => j !== i) })}>Remove</button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Water">
            <img src="/daily-tools/health-tracker-water.webp" alt="A glass of water" className="mb-4 h-40 w-full rounded-xl border border-white/10 object-cover" />
            <p className="text-sm text-slate-300">Today: <strong className="text-white">{day.waterMl.toLocaleString()} ml</strong> of {waterTarget.toLocaleString()} ml target.</p>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (day.waterMl / waterTarget) * 100)}%` }} />
            </div>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <Field label="Add water (ml)">
                <select className={inputCls} value={waterAdd} onChange={(e) => setWaterAdd(e.target.value)}>
                  <option value="200">1 small glass — 200 ml</option>
                  <option value="250">1 glass — 250 ml</option>
                  <option value="500">1 bottle — 500 ml</option>
                  <option value="1000">1 litre — 1000 ml</option>
                </select>
              </Field>
              <button type="button" className={btnPrimary} onClick={() => updateDay({ waterMl: day.waterMl + Number(waterAdd) })}>Add water</button>
              <button type="button" className={btnGhost} onClick={() => updateDay({ waterMl: 0 })}>Reset today</button>
            </div>
          </Card>

          <Card title="Exercise">
            <img src="/daily-tools/health-tracker-exercise.webp" alt="A man running on a tree-lined road in the morning" className="mb-4 h-40 w-full rounded-xl border border-white/10 object-cover" />
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Activity">
                <select className={inputCls} value={exSel} onChange={(e) => setExSel(Number(e.target.value))}>
                  {HT_EXERCISES.map((x, i) => <option key={x.name} value={i}>{x.name}</option>)}
                </select>
              </Field>
              <Field label="Minutes"><input type="number" className={inputCls} value={exMin} min={1} onChange={(e) => setExMin(e.target.value)} /></Field>
              <div className="flex items-end">
                <button type="button" className={btnPrimary} onClick={addExercise}>Add exercise</button>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">Burn estimate uses your weight{profile ? "" : " (65 kg assumed until you set your profile)"} and standard activity values. It is an estimate, not exact.</p>
            {day.exercises.length > 0 && (
              <ul className="mt-4 space-y-2">
                {day.exercises.map((x, i) => (
                  <li key={i} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-200">
                    <span>{x.name} — {x.minutes} min — <strong className="text-white">~{x.kcal} kcal</strong></span>
                    <button type="button" className="text-rose-300 hover:text-rose-200" onClick={() => updateDay({ exercises: day.exercises.filter((_, j) => j !== i) })}>Remove</button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}

      {tab === "profile" && (
        <>
          <Card title="Your profile">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="First name (optional)"><input type="text" className={inputCls} value={form.firstName} maxLength={30} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="e.g. Asif" /></Field>
              <Field label="Age (years)"><input type="number" className={inputCls} value={form.age} min={10} max={100} onChange={(e) => setForm({ ...form, age: e.target.value })} placeholder="e.g. 43" /></Field>
              <Field label="Sex">
                <select className={inputCls} value={form.sex} onChange={(e) => setForm({ ...form, sex: e.target.value })}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </Field>
              <Field label="Weight (kg)"><input type="number" className={inputCls} value={form.weightKg} min={25} max={300} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} placeholder="e.g. 65" /></Field>
              <Field label="Height (cm)"><input type="number" className={inputCls} value={form.heightCm} min={100} max={230} onChange={(e) => setForm({ ...form, heightCm: e.target.value })} placeholder="e.g. 168" /></Field>
              <Field label="Activity level">
                <select className={inputCls} value={form.activity} onChange={(e) => setForm({ ...form, activity: e.target.value })}>
                  {Object.entries(HT_ACTIVITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </Field>
              <Field label="Goal">
                <select className={inputCls} value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })}>
                  <option value="lose">Lose weight slowly</option>
                  <option value="maintain">Stay at this weight</option>
                  <option value="gain">Gain weight</option>
                </select>
              </Field>
            </div>
            <div className="mt-4">
              <p className="text-sm font-medium text-slate-200">Any health condition? (optional — tick all that apply)</p>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                {HT_CONDITIONS.map((c) => (
                  <label key={c.id} className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                    <input type="checkbox" checked={form.conditions.includes(c.id)} onChange={() => toggleCondition(c.id)} /> {c.label}
                  </label>
                ))}
                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
                  <input type="checkbox" checked={form.conditions.length === 0} onChange={() => setForm({ ...form, conditions: [] })} /> None of these
                </label>
              </div>
              <p className="mt-2 text-xs text-slate-500">Your condition is used only to show a food guide (what to eat, what to avoid). It stays in this browser, like everything else here.</p>
            </div>
            <button type="button" className={`${btnPrimary} mt-4`} onClick={saveProfile}>Save profile</button>
            {formMsg && <p className="mt-3 text-sm text-accent">{formMsg}</p>}
          </Card>
          {profile && (
            <Card title="Your numbers">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  [`${htBmi(profile)}`, `BMI — ${htBmiLabel(htBmi(profile))}`],
                  [`${htBmr(profile).toLocaleString()} kcal`, "Resting burn (BMR, Mifflin-St Jeor)"],
                  [`${htTarget(profile).toLocaleString()} kcal`, `Daily target (${profile.goal === "lose" ? "lose weight" : profile.goal === "gain" ? "gain weight" : "maintain"})`],
                ].map(([v, l]) => (
                  <div key={l as string} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center">
                    <p className="text-xl font-bold text-white">{v}</p>
                    <p className="mt-1 text-xs text-slate-400">{l}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">BMI bands: under 18.5 underweight, 18.5–24.9 healthy, 25–29.9 overweight, 30 and above obese. These are general guides, not a diagnosis. The weight-loss target cuts about 400 kcal a day — slow, steady loss. Never crash-diet or fast without a doctor's advice.</p>
            </Card>
          )}
          <Card title="Your data">
            <p className="text-sm leading-relaxed text-slate-400">Everything this tool stores lives only in this browser, on this device. No account, no server copy, nothing sent anywhere. Clearing your browser data erases it too.</p>
            <button type="button" className={`${btnGhost} mt-4`} onClick={clearAll}>Delete all my data in this browser</button>
          </Card>
        </>
      )}

      {tab === "medicines" && (
        <>
          <Card title="Add a medicine reminder">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Medicine name"><input type="text" className={inputCls} value={medName} onChange={(e) => setMedName(e.target.value)} placeholder="e.g. Vitamin D" /></Field>
              <Field label="Time"><input type="time" className={inputCls} value={medTime} onChange={(e) => setMedTime(e.target.value)} /></Field>
              <div className="flex items-end">
                <button
                  type="button"
                  className={btnPrimary}
                  onClick={() => {
                    if (!medName.trim()) return;
                    setStore((s) => ({ ...s, medList: [...s.medList, { name: medName.trim(), time: medTime }] }));
                    setMedName("");
                  }}
                >
                  Add reminder
                </button>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">Reminders only — this tool never prescribes, changes or stops any medicine. Only take medicines your doctor prescribed, at the dose and time they told you.</p>
          </Card>
          <Card title="Today's medicines">
            {store.medList.length === 0 && <p className="text-sm text-slate-400">No medicines added yet. Add one above to track it here each day.</p>}
            <ul className="space-y-2">
              {store.medList.map((m) => {
                const key = `${m.name}@${m.time}`;
                const taken = day.medTaken.includes(key);
                return (
                  <li key={key} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
                    <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-200">
                      <input type="checkbox" checked={taken} onChange={() => toggleMed(key)} />
                      <span><strong className="text-white">{m.name}</strong> — {m.time}</span>
                    </label>
                    <button
                      type="button"
                      className="text-sm text-rose-300 hover:text-rose-200"
                      onClick={() => setStore((s) => ({ ...s, medList: s.medList.filter((x) => `${x.name}@${x.time}` !== key) }))}
                    >
                      Remove
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        </>
      )}

      {tab === "reports" && (
        <>
          <Card title="Last 7 days">
            {loggedDays.length === 0 && <p className="text-sm text-slate-400">Nothing logged yet. Log food, water or exercise on the Today tab and your last 7 days will appear here.</p>}
            {loggedDays.length > 0 && (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    [`${loggedDays.length} days`, "Days logged (last 7)"],
                    [`${avgKcal.toLocaleString()} kcal`, "Average eaten per logged day"],
                    [`${(avgWater / 1000).toFixed(1)} L`, "Average water per logged day"],
                  ].map(([v, l]) => (
                    <div key={l as string} className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center">
                      <p className="text-xl font-bold text-white">{v}</p>
                      <p className="mt-1 text-xs text-slate-400">{l}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 space-y-3">
                  {last7.map((d) => (
                    <div key={d.key}>
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>{d.label}{d.key === todayKey ? " (today)" : ""}</span>
                        <span>{d.logged ? `${d.kcal.toLocaleString()} kcal · ${(d.water / 1000).toFixed(1)} L water` : "not logged"}</span>
                      </div>
                      <div className="mt-1 flex gap-1">
                        <div className="h-3 rounded-full bg-accent" style={{ width: `${(d.kcal / maxKcal) * 70}%` }} />
                        <div className="h-3 rounded-full bg-sky-400" style={{ width: `${(d.water / maxWater) * 30}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-slate-500">Bars are scaled to your biggest day in this week — teal is food calories, blue is water. Only days you logged are counted in the averages.</p>
              </>
            )}
          </Card>
          <Card title="Your week at a glance">
            <p className="text-sm leading-relaxed text-slate-400">
              {loggedDays.length === 0
                ? "Start logging on the Today tab — even one day a week is enough to see your pattern."
                : avgKcal <= target
                  ? `You averaged ${avgKcal.toLocaleString()} kcal a day against a ${target.toLocaleString()} kcal target — inside your target on the days you logged.`
                  : `You averaged ${avgKcal.toLocaleString()} kcal a day against a ${target.toLocaleString()} kcal target — a little over on the days you logged. Small changes (one less sugary drink, a 30-minute walk) close that gap.`}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">Weekly average matters more than any single day. One heavy day does not undo a good week.</p>
          </Card>
        </>
      )}

      <p className="text-xs leading-relaxed text-slate-500">
        General information only — this tool does not diagnose, treat or replace a doctor's advice. Calorie and exercise figures are estimates, not exact measurements.
        Talk to your doctor about lab results, medicines and any health condition. Your records stay in this browser only and are never uploaded or sent anywhere.
      </p>
    </div>
  );
}
