// Utilities for downloading and uploading JSON without external libraries

/**
 * Trigger a browser download for a JSON object.
 * @param {string} filename - The desired filename, e.g. "data.json".
 * @param {unknown} data - Any serializable data.
 */
export function downloadJson(filename, data) {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "data.json";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Read and parse a JSON File object selected via an <input type="file" />.
 * @param {File} file - The file to read.
 * @returns {Promise<unknown>} - Resolves with parsed JSON.
 */
export function readJsonFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = reader.result || "";
        const data = JSON.parse(String(text));
        resolve(data);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error || new Error("Failed to read file"));
    reader.readAsText(file);
  });
}


