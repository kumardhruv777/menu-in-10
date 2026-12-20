/* Live customer menu: checks for owner changes every 2 seconds and re-renders. */
(function () {
  const box = document.getElementById("menu-sections");
  if (!box) return;
  const slug = box.dataset.slug;
  let updatedAt = box.dataset.updated || "";
  let busy = false;

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  function formatIst(iso) {
    try {
      return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }).format(new Date(iso));
    } catch {
      return "";
    }
  }

  function itemHtml(it) {
    const price =
      it.price === null || it.price === undefined
        ? '<div class="mi-price ask">Ask</div>'
        : '<div class="mi-price"><span class="rupee">₹</span>' + esc(it.price) + "</div>";
    return (
      '<div class="menu-item ' + (it.soldOut ? "soldout" : "") + '">' +
      '<div class="mi-main">' +
      '<div class="mi-name">' + esc(it.name) + "</div>" +
      (it.nameBn ? '<div class="mi-bn">' + esc(it.nameBn) + "</div>" : "") +
      (it.soldOut ? '<span class="sold-tag">Sold out today</span>' : "") +
      "</div>" +
      price +
      "</div>"
    );
  }

  function sectionsHtml(items) {
    const groups = [];
    const byCat = new Map();
    for (const it of items) {
      const c = it.category || "Menu";
      if (!byCat.has(c)) {
        byCat.set(c, []);
        groups.push([c, byCat.get(c)]);
      }
      byCat.get(c).push(it);
    }
    if (!groups.length) return "";
    const nav =
      '<nav class="cat-nav" aria-label="Menu groups">' +
      groups
        .map(([cat], i) => '<a class="cat-chip" href="#cat-' + (i + 1) + '">' + esc(cat) + "</a>")
        .join("") +
      "</nav>";
    return (
      nav +
      groups
        .map(
          ([cat, list], i) =>
            '<section class="cat" id="cat-' + (i + 1) + '">' +
            '<div class="cat-head">' +
            '<h2 class="cat-title">' + esc(cat) + "</h2>" +
            '<span class="cat-count">' + list.length + (list.length === 1 ? " item" : " items") + "</span>" +
            "</div>" +
            '<div class="menu-card">' + list.map(itemHtml).join("") + "</div>" +
            "</section>"
        )
        .join("")
    );
  }

  function render(menu) {
    const items = menu.items || [];
    box.innerHTML = items.length
      ? sectionsHtml(items)
      : '<div class="menu-card menu-empty"><b>Menu coming soon.</b><br>Please ask the owner for prices.</div>';
    updatedAt = menu.updatedAt || updatedAt;
    box.dataset.updated = updatedAt;
    const timeEl = document.getElementById("live-updated");
    if (timeEl && updatedAt) timeEl.textContent = formatIst(updatedAt);
  }

  async function refresh() {
    if (busy) return;
    busy = true;
    try {
      const res = await fetch("/api/menus/" + encodeURIComponent(slug), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.ok || !data.menu) return;
      if (data.menu.updatedAt && data.menu.updatedAt !== updatedAt) {
        render(data.menu);
      }
    } catch {
      // Keep showing the last good menu when the network drops.
    } finally {
      busy = false;
    }
  }

  // Same-browser tabs update at once. Other phones update on the next poll.
  try {
    if ("BroadcastChannel" in window) {
      const channel = new BroadcastChannel("menu10:live:" + slug);
      channel.onmessage = () => refresh();
    }
  } catch {
    // BroadcastChannel is optional.
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  setInterval(() => {
    if (!document.hidden) refresh();
  }, 2000);
})();
