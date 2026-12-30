/* ==========================================================
   联系方式配置已抽到 config.js（首页与频道页共用）
   改号码 / 微信号请直接改 config.js，本文件不用动
   ========================================================== */
const CONTACT = window.DTMB_CONTACT || { whatsapp: "", telegram: "", wechat: "" };
const WA_TEXT = window.DTMB_WA_TEXT || "你好，我在深圳，想咨询地面波天线安装，我的位置是：";

/* ---------- 生成 WhatsApp / Telegram 链接 ---------- */
function waHref() {
  const raw = String(CONTACT.whatsapp || "").trim();
  if (!raw) return "";
  // 直接填完整链接就原样使用（例如带 ?s=p 的推广链接）
  if (/^https?:\/\//i.test(raw)) return raw;
  const id = raw.replace(/^@/, "");
  // 纯数字按手机号，其余按 WhatsApp 用户名
  const target = /^\d{6,}$/.test(id) ? id : encodeURIComponent(id);
  return `https://wa.me/${target}?text=${encodeURIComponent(WA_TEXT)}`;
}
function tgHref() {
  const name = String(CONTACT.telegram || "").replace(/^@/, "").trim();
  return name ? `https://t.me/${name}` : "";
}

/* ---------- 提示浮层 ---------- */
const toastEl = document.getElementById("toast");
let toastTimer = null;
function toast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

/* ---------- 复制微信 ---------- */
async function copyWechat() {
  const id = String(CONTACT.wechat || "").trim();
  if (!id) {
    toast("微信号还没填，稍后再来～");
    return;
  }
  try {
    await navigator.clipboard.writeText(id);
    toast(`微信号 ${id} 已复制，打开微信搜索添加`);
  } catch (e) {
    toast(`微信号：${id}（长按复制）`);
  }
  const tip = document.querySelector("[data-wechat-tip]");
  if (tip) {
    tip.innerHTML = `微信号：<b>${id}</b>`;
    tip.hidden = false;
  }
}

/* ---------- 绑定所有联系入口 ---------- */
function wireContacts() {
  const wa = waHref();
  const tg = tgHref();

  document.querySelectorAll('[data-contact="whatsapp"]').forEach((el) => {
    if (wa) {
      el.setAttribute("href", wa);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    } else {
      el.setAttribute("href", "#contact");
      el.addEventListener("click", (e) => {
        if (!wa) {
          e.preventDefault();
          toast("WhatsApp 号码待填写");
        }
      });
    }
  });

  document.querySelectorAll('[data-contact="telegram"]').forEach((el) => {
    if (tg) {
      el.setAttribute("href", tg);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    } else {
      el.setAttribute("href", "#contact");
      el.addEventListener("click", (e) => {
        if (!tg) {
          e.preventDefault();
          toast("Telegram 待填写");
        }
      });
    }
  });

  document.querySelectorAll('[data-contact="wechat"]').forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      copyWechat();
    });
  });

  document.querySelectorAll("[data-wechat-id]").forEach((el) => {
    el.textContent = CONTACT.wechat || "—";
  });
}

/* ---------- 微信内打开时的下载提示 ---------- */
function wireDownload() {
  const isWeChat = /MicroMessenger/i.test(navigator.userAgent);
  const link = document.querySelector(".dl-btn");
  if (!link) return;

  if (!isWeChat) return;

  const hint = document.querySelector("[data-dl-hint]");
  if (hint) hint.hidden = false;

  link.addEventListener("click", (e) => {
    e.preventDefault();
    toast("微信里请点右上角「···」，选「在浏览器打开」后再下载");
  });
}

/* ---------- 滚动进场 ---------- */
function wireReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  items.forEach((el) => io.observe(el));
}

/* ---------- 台名自适应：长台名自动缩字号，避免被截断 ---------- */
function fitChannelNames() {
  document.querySelectorAll(".ch-wall b").forEach((el) => {
    el.style.fontSize = "";
    el.style.transform = "";
    el.style.transformOrigin = "50% 50%";
    let size = parseFloat(getComputedStyle(el).fontSize) || 10.5;
    const base = size;
    let guard = 0;
    // 先缩字号，最多缩到基准字号下 3px
    while (el.scrollWidth > el.clientWidth + 1 && size > base - 3 && guard++ < 40) {
      size -= 0.25;
      el.style.fontSize = `${size}px`;
    }
    // 字号缩到底还放不下（例如系统把文字整体放大），再整体等比压一下
    const cw = el.clientWidth;
    const sw = el.scrollWidth;
    if (sw > cw + 1 && cw > 0) {
      const k = Math.max(0.55, (cw - 1) / sw);
      el.style.transform = `scale(${k}, 1)`;
    }
  });
}

function wireChannelFit() {
  fitChannelNames();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitChannelNames);
  }
  let timer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(fitChannelNames, 150);
  });
  window.addEventListener("load", fitChannelNames);
}

/* ---------- 启动 ---------- */
wireContacts();
wireDownload();
wireChannelFit();
wireReveal();
