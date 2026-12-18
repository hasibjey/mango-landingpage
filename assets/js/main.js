/* =========================================================
   বাংলার আম — main.js
   Sections: 1) Config & data  2) Helpers  3) Render varieties
   4) Order (quantity + totals)  5) Review slider  6) FAQ
   7) Mobile menu & active nav  8) Init
   ========================================================= */

/* ---------- 1) Config & data ---------- */
const CONFIG = {
  deliveryCharge: 0,          // design-e ৳০ chilo; chaile ekhane change korun (jemon 100)
  whatsappNumber: "8801712340678", // country code soho, + chara
  minKg: 0,
  maxKg: 100,
};

// Real photo: assets/images/photos/<id>.png rakhle seta auto use hobe; na thakle svg (img) fallback.
// Ekta jaygay data rakhi — card ar order-row duto-i ekhan theke render hoy.
const MANGOES = [
  { id: "himsagar", name: "হিমসাগর", price: 120, img: "assets/images/himsagar.webp" },
  { id: "langra", name: "ল্যাংড়া", price: 120, img: "assets/images/langra.webp" },
  { id: "fazli", name: "ফজলি", price: 120, img: "assets/images/fazli.webp" },
  { id: "amrapali", name: "আম্রপালি", price: 140, img: "assets/images/amrapali.webp" },
  { id: "kesor", name: "কেশর", price: 120, img: "assets/images/kesor.webp" },
];

const DISTRICTS = [
  "ঢাকা", "গাজীপুর", "নারায়ণগঞ্জ", "নরসিংদী", "মানিকগঞ্জ", "মুন্সীগঞ্জ", "টাঙ্গাইল", "কিশোরগঞ্জ", "ফরিদপুর", "মাদারীপুর",
  "শরীয়তপুর", "গোপালগঞ্জ", "রাজবাড়ী", "চট্টগ্রাম", "কক্সবাজার", "কুমিল্লা", "ফেনী", "নোয়াখালী", "লক্ষ্মীপুর", "চাঁদপুর",
  "ব্রাহ্মণবাড়িয়া", "রাঙামাটি", "খাগড়াছড়ি", "বান্দরবান", "রাজশাহী", "নাটোর", "নওগাঁ", "চাঁপাইনবাবগঞ্জ", "পাবনা", "সিরাজগঞ্জ",
  "বগুড়া", "জয়পুরহাট", "খুলনা", "বাগেরহাট", "সাতক্ষীরা", "যশোর", "নড়াইল", "মাগুরা", "ঝিনাইদহ", "কুষ্টিয়া",
  "চুয়াডাঙ্গা", "মেহেরপুর", "বরিশাল", "ভোলা", "পটুয়াখালী", "পিরোজপুর", "ঝালকাঠি", "বরগুনা", "সিলেট", "মৌলভীবাজার",
  "হবিগঞ্জ", "সুনামগঞ্জ", "রংপুর", "দিনাজপুর", "গাইবান্ধা", "কুড়িগ্রাম", "লালমনিরহাট", "নীলফামারী", "পঞ্চগড়", "ঠাকুরগাঁও",
  "ময়মনসিংহ", "জামালপুর", "শেরপুর", "নেত্রকোণা",
];

// qty[id] = koto kg. Pura order-er "single source of truth".
const qty = Object.fromEntries(MANGOES.map((m) => [m.id, 0]));

/* ---------- 2) Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// 120 -> "১২০" (Bangla digit)
const bn = (n) => Number(n).toLocaleString("bn-BD", { useGrouping: false });
// Bangla digit -> English digit (phone validation-er jonno)
const en = (str) => str.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d));
const taka = (n) => "৳ " + bn(n);

/* ---------- 3) Render variety cards ---------- */
function renderVarieties() {
  $("#varietyGrid").innerHTML = MANGOES.map(
    (m) => `
    <button type="button" data-pick="${m.id}"
      class="group flex flex-col last:col-span-2 sm:last:col-span-1 items-center gap-2 rounded-2xl bg-white/90 p-3 pb-4 shadow-card transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600">
      <img src="assets/images/photos/${m.id}.png" onerror="this.onerror=null;this.src='${m.img}'" alt="${m.name} আম" class="h-24 w-full object-contain transition group-hover:scale-105 sm:h-28" loading="lazy" />
      <span class="font-display text-xl font-extrabold">${m.name}</span>
      <span class="rounded-full bg-brand-600 px-4 py-1 text-sm font-bold text-white">${taka(m.price)}/কেজি</span>
    </button>`
  ).join("");

  // Card-e click korle order section-e niye jabe ar 1 kg add hobe
  $$("#varietyGrid [data-pick]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const id = btn.dataset.pick;
      if (qty[id] === 0) setQty(id, 1);
      $("#order").scrollIntoView({ behavior: "smooth" });
    })
  );
}

/* ---------- 4) Order: quantity stepper + totals ---------- */
function renderOrderRows() {
  $("#orderItems").innerHTML = MANGOES.map(
    (m) => `
    <div class="order-row flex items-center gap-2 px-3 py-2 transition" data-row="${m.id}">
      <!-- Select area: click korle product select hoy (auto 1 kg), abar click korle deselect -->
      <button type="button" data-toggle="${m.id}" aria-pressed="false" aria-label="${m.name} বেছে নিন"
        class="flex min-w-0 flex-1 items-center gap-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600">
        <span data-dot="${m.id}" class="h-5 w-5 flex-none rounded-full border-2 border-brand-200 bg-white transition"></span>
        <img src="assets/images/photos/${m.id}.png" onerror="this.onerror=null;this.src='${m.img}'" alt="" aria-hidden="true" class="h-8 w-10 flex-none object-contain" />
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-bold">${m.name}</span>
          <span class="block text-xs font-semibold text-brand-700">${taka(m.price)}/কেজি</span>
        </span>
      </button>
      <!-- Stepper: product select na korle disabled thake -->
      <div data-stepper="${m.id}" class="flex flex-none items-center overflow-hidden rounded-full border border-brand-200 bg-lime-50 opacity-40 transition">
        <button type="button" disabled data-minus="${m.id}" aria-label="${m.name} কমান" class="grid h-8 w-8 place-items-center text-lg font-bold text-brand-700 transition hover:bg-brand-100">−</button>
        <input type="text" disabled inputmode="numeric" data-qty="${m.id}" aria-label="${m.name} কেজি" value="${bn(0)}" class="h-8 w-9 bg-transparent text-center text-sm font-bold outline-none" />
        <button type="button" disabled data-plus="${m.id}" aria-label="${m.name} বাড়ান" class="grid h-8 w-8 place-items-center text-lg font-bold text-brand-700 transition hover:bg-brand-100">+</button>
      </div>
    </div>`
  ).join("");

  const box = $("#orderItems");
  // Event delegation: ek listener-ei sob +/- button handle hoy
  box.addEventListener("click", (e) => {
    const toggle = e.target.closest("[data-toggle]");
    const plus = e.target.closest("[data-plus]");
    const minus = e.target.closest("[data-minus]");
    // Select: 0 hole 1 kg set hobe, ager-ei selected thakle deselect (0)
    if (toggle) { const id = toggle.dataset.toggle; setQty(id, qty[id] === 0 ? 1 : 0); }
    if (plus) setQty(plus.dataset.plus, qty[plus.dataset.plus] + 1);
    // Selected product-er minimum 1 kg; remove korte chaile select-er circle-e abar click
    if (minus) setQty(minus.dataset.minus, Math.max(1, qty[minus.dataset.minus] - 1));
  });
  // User jodi nijei number type kore
  box.addEventListener("change", (e) => {
    const input = e.target.closest("[data-qty]");
    if (!input) return;
    const v = parseInt(en(input.value), 10);
    setQty(input.dataset.qty, Number.isNaN(v) || v < 1 ? 1 : v);
  });
}

function setQty(id, value) {
  qty[id] = Math.min(CONFIG.maxKg, Math.max(CONFIG.minKg, value));
  updateOrderUI();
}

function totals() {
  const kg = MANGOES.reduce((s, m) => s + qty[m.id], 0);
  const sub = MANGOES.reduce((s, m) => s + qty[m.id] * m.price, 0);
  const delivery = kg > 0 ? CONFIG.deliveryCharge : 0;
  return { kg, sub, delivery, total: sub + delivery };
}

function updateOrderUI() {
  MANGOES.forEach((m) => {
    const active = qty[m.id] > 0;
    $(`[data-qty="${m.id}"]`).value = bn(qty[m.id]);
    // Select hole stepper enable + full opacity, na hole disabled
    $(`[data-toggle="${m.id}"]`).setAttribute("aria-pressed", String(active));
    $(`[data-stepper="${m.id}"]`).classList.toggle("opacity-40", !active);
    $$(`[data-stepper="${m.id}"] button, [data-stepper="${m.id}"] input`).forEach((el) => (el.disabled = !active));
    // Selected row-er radio dot ar background change
    $(`[data-dot="${m.id}"]`).className =
      "h-5 w-5 flex-none rounded-full border-2 transition " +
      (active ? "border-brand-600 bg-brand-600 ring-2 ring-inset ring-white" : "border-brand-200 bg-white");
    $(`[data-row="${m.id}"]`).className =
      "order-row flex items-center gap-2 px-3 py-2 transition " + (active ? "bg-brand-50" : "bg-white");
  });

  const t = totals();
  $("#sumKg").textContent = bn(t.kg) + " কেজি";
  $("#sumSub").textContent = taka(t.sub);
  $("#sumDel").textContent = taka(t.delivery);
  $("#sumTotal").textContent = taka(t.total);
}

function renderDistricts() {
  $("#fDistrict").insertAdjacentHTML(
    "beforeend",
    DISTRICTS.map((d) => `<option value="${d}">${d}</option>`).join("")
  );
}

function showError(msg) {
  const el = $("#formError");
  el.textContent = msg;
  el.classList.toggle("hidden", !msg);
}

function buildSummary(data) {
  const lines = MANGOES.filter((m) => qty[m.id] > 0).map(
    (m) => `• ${m.name} — ${bn(qty[m.id])} কেজি × ${taka(m.price)} = ${taka(qty[m.id] * m.price)}`
  );
  const t = totals();
  return [
    "আম অর্ডার (বাংলার আম)",
    ...lines,
    `সাবটোটাল: ${taka(t.sub)}`,
    `ডেলিভারি চার্জ: ${taka(t.delivery)}`,
    `সর্বমোট: ${taka(t.total)}`,
    "",
    `নাম: ${data.name}`,
    `মোবাইল: ${data.phone}`,
    `জেলা: ${data.district}`,
    `ঠিকানা: ${data.address}`,
    data.note ? `নির্দেশ: ${data.note}` : "",
  ].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n");
}

function handleSubmit(e) {
  e.preventDefault();
  const data = {
    name: $("#fName").value.trim(),
    phone: en($("#fPhone").value.trim()).replace(/[\s-]/g, ""),
    district: $("#fDistrict").value,
    address: $("#fAddress").value.trim(),
    note: $("#fNote").value.trim(),
  };

  // Validation — protita check-e error dekhiye field-e focus kore
  if (totals().kg === 0) return showError("কমপক্ষে ১ কেজি আম বেছে নিন।");
  if (data.name.length < 2) { $("#fName").focus(); return showError("আপনার নাম লিখুন।"); }
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(data.phone)) { $("#fPhone").focus(); return showError("সঠিক মোবাইল নাম্বার দিন (যেমন ০১৭XXXXXXXX)।"); }
  if (!data.district) { $("#fDistrict").focus(); return showError("জেলা নির্বাচন করুন।"); }
  if (data.address.length < 8) { $("#fAddress").focus(); return showError("সম্পূর্ণ ঠিকানা লিখুন।"); }
  showError("");

  const summary = buildSummary(data);
  $("#modalSummary").textContent = summary;
  $("#waLink").href = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(summary)}`;
  openModal();

  // TODO: backend thakle ekhane fetch("/api/orders", { method: "POST", body: JSON.stringify({ data, qty }) })
  e.target.reset();
  MANGOES.forEach((m) => (qty[m.id] = 0));
  updateOrderUI();
}

/* ---------- Modal ---------- */
function openModal() {
  const m = $("#modal");
  m.classList.remove("hidden");
  m.classList.add("flex");
}
function closeModal() {
  const m = $("#modal");
  m.classList.add("hidden");
  m.classList.remove("flex");
}

/* ---------- 5) Review slider ---------- */
function initReviewSlider() {
  const track = $("#reviewTrack");
  const viewport = $("#reviewViewport");
  const slides = $$(".review-slide", track);
  const dotsBox = $("#reviewDots");
  let index = 0;
  let timer = null;

  // Screen-er width onujayi kota card dekhabe (Tailwind breakpoint-er sathe mile: sm=640, lg=1024)
  const perView = () => (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);
  const maxIndex = () => slides.length - perView();

  function renderDots() {
    dotsBox.innerHTML = Array.from({ length: maxIndex() + 1 }, (_, i) =>
      `<button type="button" data-dot="${i}" aria-label="স্লাইড ${bn(i + 1)}" class="h-2.5 rounded-full transition-all ${i === index ? "w-6 bg-brand-700" : "w-2.5 bg-brand-200"}"></button>`
    ).join("");
  }

  function go(i) {
    // Last-er por next dile abar prothome ghure ashe (loop)
    index = i > maxIndex() ? 0 : i < 0 ? maxIndex() : i;
    // Protita slide-er width = 100/perView %, tai index * slide width kore soriye dei
    track.style.transform = `translateX(-${index * slides[0].getBoundingClientRect().width}px)`;
    renderDots();
  }

  const next = () => go(index + 1);
  const prev = () => go(index - 1);

  function startAuto() {
    stopAuto();
    timer = setInterval(next, 4500);
  }
  function stopAuto() { clearInterval(timer); }

  $("#nextReview").addEventListener("click", () => { next(); startAuto(); });
  $("#prevReview").addEventListener("click", () => { prev(); startAuto(); });
  dotsBox.addEventListener("click", (e) => {
    const d = e.target.closest("[data-dot]");
    if (d) { go(Number(d.dataset.dot)); startAuto(); }
  });

  // Mouse thakle pause, chere dile abar chalu
  viewport.addEventListener("mouseenter", stopAuto);
  viewport.addEventListener("mouseleave", startAuto);

  // Touch/mouse swipe (pointer events)
  let startX = null;
  viewport.addEventListener("pointerdown", (e) => { startX = e.clientX; });
  viewport.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const diff = e.clientX - startX;
    if (Math.abs(diff) > 50) { diff < 0 ? next() : prev(); startAuto(); }
    startX = null;
  });
  viewport.addEventListener("pointercancel", () => { startX = null; });

  window.addEventListener("resize", () => go(Math.min(index, maxIndex())));

  go(0);
  // Reduced-motion chaile auto-play kora hobe na
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) startAuto();
}

/* ---------- 6) FAQ accordion ---------- */
function initFaq() {
  $$("#faqList .faq-item").forEach((item) => {
    const btn = $(".faq-btn", item);
    const body = $(".faq-body", item);
    const icon = $(".faq-icon", item);
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      // Ekbar-e ekta-i khola thakbe
      $$("#faqList .faq-item").forEach((o) => {
        $(".faq-btn", o).setAttribute("aria-expanded", "false");
        $(".faq-body", o).classList.add("hidden");
        $(".faq-icon", o).textContent = "+";
      });
      if (!open) {
        btn.setAttribute("aria-expanded", "true");
        body.classList.remove("hidden");
        icon.textContent = "−";
      }
    });
  });
}

/* ---------- 7) Mobile menu & active nav ---------- */
function initNav() {
  const btn = $("#menuBtn");
  const menu = $("#mobileNav");
  btn.addEventListener("click", () => {
    const open = menu.classList.toggle("hidden") === false;
    menu.classList.toggle("flex", open);
    btn.setAttribute("aria-expanded", String(open));
  });
  // Link-e click korle menu bondho
  $$("a", menu).forEach((a) =>
    a.addEventListener("click", () => {
      menu.classList.add("hidden");
      menu.classList.remove("flex");
      btn.setAttribute("aria-expanded", "false");
    })
  );

  // Scroll-e je section dekha jachche tar nav link highlight
  const links = $$(".nav-link");
  const sections = links.map((l) => $(l.getAttribute("href")));
  const ACTIVE = ["bg-brand-100", "text-brand-700"];
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((en_) => {
        if (!en_.isIntersecting) return;
        links.forEach((l) => {
          const on = l.getAttribute("href") === "#" + en_.target.id;
          ACTIVE.forEach((c) => l.classList.toggle(c, on));
        });
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => s && observer.observe(s));
}

/* ---------- 8) Init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.add("scroll-smooth");
  renderVarieties();
  renderOrderRows();
  renderDistricts();
  updateOrderUI();
  initReviewSlider();
  initFaq();
  initNav();

  $("#orderForm").addEventListener("submit", handleSubmit);
  $("#modalClose").addEventListener("click", closeModal);
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
});
