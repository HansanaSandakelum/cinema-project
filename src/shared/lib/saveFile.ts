/** Lets the person keep a file that was made in the browser. */
export function saveFile(name: string, content: Blob) {
  const address = URL.createObjectURL(content);
  const link = document.createElement('a');
  link.href = address;
  link.download = name;
  link.click();
  // The browser needs a moment to start the download.
  setTimeout(() => URL.revokeObjectURL(address), 10_000);
}
