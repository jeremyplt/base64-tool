"use client";

import { useState } from "react";

type Mode = "encode" | "decode" | "image";

export default function Home() {
  const [mode, setMode] = useState<Mode>("encode");
  const [input, setInput] = useState("Hello, World! 🌍");
  const [imageData, setImageData] = useState("");
  const [copied, setCopied] = useState(false);

  let output = "";
  let error = "";

  try {
    if (mode === "encode") {
      output = btoa(unescape(encodeURIComponent(input)));
    } else if (mode === "decode") {
      output = decodeURIComponent(escape(atob(input)));
    }
  } catch (e: any) {
    error = e.message;
  }

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setImageData(reader.result as string); };
    reader.readAsDataURL(file);
  };

  const stats = mode !== "image" ? {
    inputLen: new Blob([input]).size,
    outputLen: output ? new Blob([output]).size : 0,
    ratio: output ? (new Blob([output]).size / Math.max(new Blob([input]).size, 1) * 100).toFixed(0) : "0",
  } : null;

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">Base64 Tool</h1>

        {/* Mode tabs */}
        <div className="flex gap-1">
          {([["encode", "Encode"], ["decode", "Decode"], ["image", "Image → Base64"]] as const).map(([m, label]) => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-4 py-2 rounded-lg text-sm ${mode === m ? "bg-blue-600 text-white" : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800"}`}>
              {label}
            </button>
          ))}
        </div>

        {mode !== "image" ? (
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h2 className="text-sm font-semibold mb-2">{mode === "encode" ? "Text" : "Base64"}</h2>
              <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={12}
                className="w-full rounded-xl border p-4 font-mono text-sm dark:bg-gray-900 border-gray-200 dark:border-gray-800" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-sm font-semibold">{mode === "encode" ? "Base64" : "Text"}</h2>
                <button onClick={() => copy(output)}
                  className={`text-xs px-3 py-1 rounded ${copied ? "bg-green-600 text-white" : "bg-blue-600 text-white"}`}>
                  {copied ? "✓" : "Copy"}
                </button>
              </div>
              {error ? (
                <div className="rounded-xl border border-red-300 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-600">❌ {error}</div>
              ) : (
                <textarea value={output} readOnly rows={12}
                  className="w-full rounded-xl border p-4 font-mono text-sm bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700" />
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800 text-center">
              <input type="file" accept="image/*" onChange={handleFileUpload} className="mb-4" />
              {imageData && (
                <>
                  <img src={imageData} alt="Preview" className="max-w-xs mx-auto rounded-lg mb-4" />
                  <div className="text-xs text-gray-400 mb-2">{(imageData.length / 1024).toFixed(1)} KB encoded</div>
                </>
              )}
            </div>
            {imageData && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-sm font-semibold">Data URL</h2>
                  <button onClick={() => copy(imageData)} className={`text-xs px-3 py-1 rounded ${copied ? "bg-green-600 text-white" : "bg-blue-600 text-white"}`}>
                    {copied ? "✓" : "Copy"}
                  </button>
                </div>
                <textarea value={imageData} readOnly rows={6}
                  className="w-full rounded-xl border p-4 font-mono text-xs bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700" />
              </div>
            )}
          </div>
        )}

        {/* Stats */}
        {stats && (
          <div className="flex gap-6 bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
            <div className="text-center"><p className="font-bold">{stats.inputLen}B</p><p className="text-xs text-gray-400">Input</p></div>
            <div className="text-center"><p className="font-bold">{stats.outputLen}B</p><p className="text-xs text-gray-400">Output</p></div>
            <div className="text-center"><p className="font-bold">{stats.ratio}%</p><p className="text-xs text-gray-400">Ratio</p></div>
          </div>
        )}
      </div>
    </main>
  );
}
