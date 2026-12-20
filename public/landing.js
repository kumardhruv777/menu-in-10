const form = document.getElementById("create-form");
const msg = document.getElementById("form-msg");

function show(text, bad) {
  msg.textContent = text;
  msg.className = "form-msg" + (bad ? " bad" : "");
}

const pinInput = form.querySelector('input[name="pin"]');
pinInput.addEventListener("input", () => {
  pinInput.value = pinInput.value.replace(/[^0-9]/g, "").slice(0, 4);
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const body = {
    name: String(fd.get("name") || "").trim(),
    nameBn: String(fd.get("nameBn") || "").trim(),
    tagline: String(fd.get("tagline") || "").trim(),
    pin: String(fd.get("pin") || "").trim(),
    roughList: String(fd.get("roughList") || ""),
  };
  if (body.name.length < 2) {
    show("Please enter a stall or shop name.", true);
    return;
  }
  if (!/^[0-9]{4}$/.test(body.pin)) {
    show("PIN must be exactly 4 digits.", true);
    return;
  }
  const btn = form.querySelector('button[type="submit"]');
  const old = btn.textContent;
  btn.disabled = true;
  btn.textContent = body.roughList.trim().length > 1 ? "AI is making your menu…" : "Creating your menu…";
  show("", false);
  try {
    const res = await fetch("/api/menus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.error || "Could not create the menu. Try again.");
    sessionStorage.setItem("menu10:pin:" + data.slug, body.pin);
    location.href = data.adminUrl + "?new=1";
  } catch (err) {
    show(err.message || "Could not create the menu. Try again.", true);
    btn.disabled = false;
    btn.textContent = old;
  }
});
