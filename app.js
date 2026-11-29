const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHtml = value => String(value ?? "").replace(/[&<>'"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"})[char]);
let saved = [];
try {
  const stored = JSON.parse(localStorage.getItem("stroykontrol.entries") || "[]");
  saved = Array.isArray(stored) ? stored : [];
} catch { localStorage.removeItem("stroykontrol.entries"); }
let entries = [...saved, ...window.JOURNAL_DATA];
let activeFilter = "all";

function route(name) {
  $$(".view").forEach(view => view.classList.toggle("active", view.id === name));
  $$(".nav").forEach(link => link.classList.toggle("active", link.dataset.route === name));
  document.body.classList.remove("menu-open");
  document.documentElement.style.scrollBehavior = "auto";
  const url = new URL(location.href);
  url.hash = "";
  url.searchParams.set("view", name);
  history.replaceState(null, "", url);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  requestAnimationFrame(() => window.scrollTo(0, 0));
}

function entryCard(entry) {
  const type = entry.type === "issue" ? "issue" : "work";
  return `<article class="timeline-item" data-type="${type}">
    <div class="timeline-dot"></div><div class="entry-card">
      <div class="entry-meta"><span>${escapeHtml(entry.date)}</span><span>${escapeHtml(entry.author)}</span></div>
      ${entry.image ? `<img src="${escapeHtml(entry.image)}" alt="${escapeHtml(entry.title)}">` : ""}
      <div class="entry-copy"><div class="row"><span class="badge ${type === "issue" ? "warn-bg" : ""}">${escapeHtml(entry.tag)}</span><span class="visibility-mark">${entry.visible ? "◉ Видит заказчик" : "◌ Только команда"}</span></div>
      <h3>${escapeHtml(entry.title)}</h3><p>${escapeHtml(entry.text)}</p>${entry.amount ? `<strong class="amount">${escapeHtml(entry.amount)}</strong>` : ""}</div>
    </div></article>`;
}

function render(filter = activeFilter) {
  activeFilter = filter;
  const filtered = filter === "all" ? entries : entries.filter(item => item.type === filter);
  $("#timeline").innerHTML = filtered.map(entryCard).join("") || `<div class="empty">В этой категории записей пока нет.</div>`;
  $("#dashboard-feed").innerHTML = entries.slice(0, 4).map(entry => { const type = entry.type === "issue" ? "issue" : "work"; return `<div class="activity-row"><span class="activity-icon ${type}">${type === "issue" ? "?" : "✓"}</span><div><strong>${escapeHtml(entry.title)}</strong><small>${escapeHtml(entry.date)} · ${escapeHtml(entry.author)}</small></div><span class="badge">${escapeHtml(entry.tag)}</span></div>`; }).join("");
  const visibleSaved = saved.filter(entry => entry.visible);
  $("#custom-report-entries").innerHTML = visibleSaved.length ? `<h2>Добавлено в текущий отчёт</h2>${visibleSaved.map(entry => { const type = entry.type === "issue" ? "issue" : "work"; return `<div class="report-added"><span class="badge ${type === "issue" ? "warn-bg" : "good-bg"}">${escapeHtml(entry.tag)}</span><div><h3>${escapeHtml(entry.title)}</h3><p>${escapeHtml(entry.text)}</p></div><strong>${escapeHtml(entry.amount || "Без доплаты")}</strong></div>`; }).join("")}` : "";
}

function toast(message) {
  const element = $("#toast"); element.textContent = message; element.classList.add("show");
  clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => element.classList.remove("show"), 2600);
}

$$('[data-route]').forEach(control => control.addEventListener("click", event => {
  event.preventDefault(); route(control.dataset.route);
}));
$("#menu")?.addEventListener("click", () => document.body.classList.toggle("menu-open"));
$("#open-entry").addEventListener("click", () => $("#entry-dialog").showModal());
$$('[data-close-dialog]').forEach(button => button.addEventListener("click", () => $("#entry-dialog").close()));
$("#print-report").addEventListener("click", () => window.print());
$("#copy-link").addEventListener("click", async () => {
  const link = `${location.origin}${location.pathname}?view=report`;
  try { await navigator.clipboard.writeText(link); toast("Ссылка на отчёт скопирована"); }
  catch { toast("Скопируйте ссылку из адресной строки"); }
});

$$('[data-filter]').forEach(button => button.addEventListener("click", () => {
  $$("[data-filter]").forEach(item => item.classList.remove("active")); button.classList.add("active"); render(button.dataset.filter);
}));

$("#entry-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const title = String(form.get("title") || "").trim();
  const text = String(form.get("text") || "").trim();
  if (!title || !text) { toast("Заполните название и комментарий"); return; }
  const type = form.get("type");
  const rawAmount = String(form.get("amount") || "").replace(/\D/g, "");
  const entry = { id: Date.now(), type, date: "Сегодня · только что", author: "Андрей Соколов", title, text,
    amount: rawAmount ? `${Number(rawAmount).toLocaleString("ru-RU")} ₽` : "", visible: form.get("visible") === "on",
    tag: type === "issue" ? "Нужен ответ" : "Новая запись" };
  saved.unshift(entry); localStorage.setItem("stroykontrol.entries", JSON.stringify(saved));
  entries = [entry, ...entries]; render(activeFilter); event.currentTarget.reset(); $("#entry-dialog").close(); route("project"); toast("Запись добавлена в журнал");
});

const initial = new URLSearchParams(location.search).get("view");
route(["dashboard", "project", "report"].includes(initial) ? initial : "dashboard");
render();
