const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const urlForm = document.getElementById("urlForm");
const urlInput = document.getElementById("urlInput");
const frame = document.getElementById("siteFrame");
const welcome = document.getElementById("welcome");
const statusText = document.getElementById("statusText");
let historyStack = [];
let historyIndex = -1;

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;
  // Search is performed by DuckDuckGo in a separate tab.
  window.open("https://duckduckgo.com/?q=" + encodeURIComponent(query), "_blank", "noopener,noreferrer");
});

function normalizeAddress(value) {
  let address = value.trim();
  if (!address) return null;
  if (!/^[a-zA-Z][a-zA-Z\\d+.-]*:\\/\\//.test(address)) address = "https://" + address;
  try {
    const parsed = new URL(address);
    if (!["http:", "https:"].includes(parsed.protocol)) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

function loadAddress(value, addHistory = true) {
  const address = normalizeAddress(value);
  if (!address) {
    statusText.textContent = "Enter a valid http:// or https:// address";
    return;
  }
  frame.hidden = false;
  welcome.hidden = true;
  frame.src = address;
  urlInput.value = address;
  statusText.textContent = "Trying to open " + new URL(address).hostname;
  if (addHistory) {
    historyStack = historyStack.slice(0, historyIndex + 1);
    historyStack.push(address);
    historyIndex = historyStack.length - 1;
  }
}

urlForm.addEventListener("submit", (event) => {
  event.preventDefault();
  loadAddress(urlInput.value);
});
document.getElementById("tryButton").addEventListener("click", () => loadAddress("https://example.com"));
document.getElementById("homeButton").addEventListener("click", () => {
  frame.removeAttribute("src");
  frame.hidden = true;
  welcome.hidden = false;
  urlInput.value = "";
  statusText.textContent = "Ready";
});
document.getElementById("reloadButton").addEventListener("click", () => {
  try { frame.contentWindow.location.reload(); statusText.textContent = "Reload requested"; }
  catch { if (historyIndex >= 0) loadAddress(historyStack[historyIndex], false); }
});
document.getElementById("backButton").addEventListener("click", () => {
  if (historyIndex > 0) { historyIndex--; loadAddress(historyStack[historyIndex], false); }
});
document.getElementById("forwardButton").addEventListener("click", () => {
  if (historyIndex < historyStack.length - 1) { historyIndex++; loadAddress(historyStack[historyIndex], false); }
});
document.getElementById("themeButton").addEventListener("click", () => {
  document.body.classList.toggle("light");
  document.getElementById("themeButton").textContent = document.body.classList.contains("light") ? "☾" : "☼";
});
