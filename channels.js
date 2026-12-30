/* ==========================================================
   頻道全覽頁 channels.html
   ========================================================== */
const CONTACT = window.DTMB_CONTACT || { whatsapp: "", telegram: "", wechat: "" };
const WA_TEXT = window.DTMB_WA_TEXT || "你好，我在深圳，想諮詢地面波天線安裝，我的位置是：";

function waHref() {
  const raw = String(CONTACT.whatsapp || "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  const id = raw.replace(/^@/, "");
  const target = /^\d{6,}$/.test(id) ? id : encodeURIComponent(id);
  return `https://wa.me/${target}?text=${encodeURIComponent(WA_TEXT)}`;
}
function tgHref() {
  const name = String(CONTACT.telegram || "").replace(/^@/, "").trim();
  return name ? `https://t.me/${name}` : "";
}

/* ---------- 提示浮層 ---------- */
const toastEl = document.getElementById("toast");
let toastTimer = null;
function toast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
}

/* ---------- 微信複製 ---------- */
async function copyWechat() {
  const id = String(CONTACT.wechat || "").trim();
  if (!id) { toast("微信號暫未配置"); return; }
  try {
    await navigator.clipboard.writeText(id);
    toast("微信號已複製：" + id);
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = id;
    ta.style.cssText = "position:fixed;top:-999px;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); toast("微信號已複製：" + id); }
    catch (err) { toast("請手動記錄微信號：" + id); }
    ta.remove();
  }
}

/* ---------- 聯繫方式綁定 ---------- */
function wireContacts() {
  document.querySelectorAll("[data-contact='whatsapp']").forEach((el) => {
    const href = waHref();
    if (href) { el.href = href; el.target = "_blank"; }
  });
  document.querySelectorAll("[data-contact='telegram']").forEach((el) => {
    const href = tgHref();
    if (href) { el.href = href; el.target = "_blank"; }
  });
  document.querySelectorAll("[data-wechat-id]").forEach((el) => {
    if (el.tagName === "B") { el.textContent = CONTACT.wechat || "—"; }
    else { el.textContent = CONTACT.wechat ? "微信號 " + CONTACT.wechat : "點這裏複製微信號"; }
  });
  document.querySelectorAll("[data-tg-id]").forEach((el) => {
    el.textContent = CONTACT.telegram ? "@" + String(CONTACT.telegram).replace(/^@/, "") : "";
  });
  ["copyWechat", "copyWechat2"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", copyWechat);
  });
}

/* ---------- 微信內打開下載提示 ---------- */
function wireDownload() {
  const isWx = /MicroMessenger/i.test(navigator.userAgent || "");
  if (!isWx) return;
  document.querySelectorAll("[data-dl-hint]").forEach((el) => { el.hidden = false; });
  document.querySelectorAll("a[href$='.apk']").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      toast("微信裏打不開，點右上角「···」選擇在瀏覽器打開");
    });
  });
}

/* ---------- 頻道搜索 ---------- */
function wireSearch() {
  const input = document.getElementById("chSearch");
  const hits = document.getElementById("chHits");
  const empty = document.getElementById("catEmpty");
  if (!input) return;
  const cats = Array.from(document.querySelectorAll("#cats .cat"));
  const rows = cats.map((c) => ({ cat: c, chips: Array.from(c.querySelectorAll(".ch")) }));

  function run() {
    const q = input.value.trim().toLowerCase();
    let total = 0;
    rows.forEach(({ cat, chips }) => {
      let shown = 0;
      chips.forEach((chip) => {
        const ok = !q || chip.textContent.toLowerCase().includes(q);
        chip.hidden = !ok;
        if (ok) shown++;
      });
      cat.hidden = shown === 0;
      total += shown;
    });
    if (q) {
      hits.hidden = false;
      hits.innerHTML = `匹配到 <b>${total}</b> 個頻道`;
      if (empty) empty.hidden = total !== 0;
    } else {
      hits.hidden = true;
      if (empty) empty.hidden = true;
    }
  }
  input.addEventListener("input", run);
  input.addEventListener("search", run);
}

/* ---------- 進場 ---------- */
document.addEventListener("DOMContentLoaded", () => {
  wireContacts();
  wireDownload();
  wireSearch();
});
