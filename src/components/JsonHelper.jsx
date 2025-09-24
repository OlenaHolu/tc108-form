"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { downloadJson, readJsonFile } from "@/utils/jsonIO";

export default function JsonHelper() {
  const [text, setText] = useState("{\n  \"hello\": \"world\"\n}");
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("data.json");
  const inputRef = useRef(null);

  const parsed = useMemo(() => {
    try {
      return JSON.parse(text || "null");
    } catch {
      return undefined;
    }
  }, [text]);

  const isValid = parsed !== undefined;

  const onUpload = useCallback(async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setError("");
    try {
      const data = await readJsonFile(file);
      setText(JSON.stringify(data, null, 2));
      setFileName(file.name || "data.json");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON file");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }, []);

  const onDownload = useCallback(() => {
    try {
      if (!isValid) throw new Error("Fix JSON before downloading");
      downloadJson(fileName || "data.json", parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed");
    }
  }, [fileName, isValid, parsed]);

  return (
    <div className="w-full text-left space-y-3">
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          onChange={onUpload}
          className="block text-sm"
        />
        <input
          type="text"
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          placeholder="file name"
          className="px-2 py-1 rounded border border-black/10 dark:border-white/10 bg-transparent text-sm"
        />
        <button
          onClick={onDownload}
          disabled={!isValid}
          className="px-3 py-1 rounded bg-black text-white dark:bg-white dark:text-black disabled:opacity-50 text-sm"
        >
          Download JSON
        </button>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        className="w-full h-64 p-3 rounded border border-black/10 dark:border-white/10 font-mono text-sm bg-transparent"
      />

      {!isValid && (
        <p className="text-sm text-red-600 dark:text-red-400">Invalid JSON</p>
      )}
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}


