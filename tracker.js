// Paste your Google Apps Script web app URL between the quotes. This is the only place it is needed.
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbw0n-5BgmvpF9iT6mYz2Q9kzLxjgw_Zk0gqHgIHOPgEZnKlRGoISRAoHgPbfmE2dM7i/exec";

(function () {
  if (!SCRIPT_URL) return;
  let visitor = "unknown";
  try {
    // Open any page with ?owner=1 once to stop counting your own visits on that browser.
    if (location.search.includes("owner=1")) localStorage.setItem("sriqaOwner", "1");
    if (localStorage.getItem("sriqaOwner")) return;
    visitor = localStorage.getItem("sriqaVisitor") || Math.random().toString(36).slice(2, 10);
    localStorage.setItem("sriqaVisitor", visitor);
  } catch (e) {}
  const page = location.pathname.split("/").pop() || "index.html";
  fetch(SCRIPT_URL, { method: "POST", body: JSON.stringify({ type: "visit", page, visitor }), keepalive: true }).catch(() => {});
})();
