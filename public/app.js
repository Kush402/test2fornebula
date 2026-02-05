const itemsEl = document.getElementById("items");
const countEl = document.getElementById("count");
const form = document.getElementById("item-form");
const input = document.getElementById("item-input");
const refreshBtn = document.getElementById("refresh");

async function fetchItems() {
  const res = await fetch("/api/items");
  if (!res.ok) {
    throw new Error("Failed to load items");
  }
  return res.json();
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
}

function render(items) {
  countEl.textContent = String(items.length);

  if (!items.length) {
    itemsEl.innerHTML = "<div class=\"empty\">No pulses yet. Drop your first one above.</div>";
    return;
  }

  itemsEl.innerHTML = items
    .map(
      (item) => `
        <div class="item">
          <div>${item.text}</div>
          <div class="item-meta">
            <span>${formatDate(item.createdAt)}</span>
            <button data-id="${item.id}" type="button">Clear</button>
          </div>
        </div>
      `
    )
    .join("");
}

async function refresh() {
  try {
    const items = await fetchItems();
    render(items);
  } catch (err) {
    itemsEl.innerHTML = `<div class="empty">${err.message}</div>`;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  const res = await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });

  if (res.ok) {
    input.value = "";
    await refresh();
    input.focus();
  }
});

itemsEl.addEventListener("click", async (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const id = target.dataset.id;
  if (!id) return;

  const res = await fetch(`/api/items/${id}`, { method: "DELETE" });
  if (res.ok) {
    await refresh();
  }
});

refreshBtn.addEventListener("click", refresh);

refresh();
