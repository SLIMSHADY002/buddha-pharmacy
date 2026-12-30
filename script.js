// ============================================================
// LORD BUDDHA PHARMACY — Complete Interactive Static Site Script
// ============================================================

// ---------- 1. DARK MODE ----------
const themeToggle = document.getElementById("themeToggle");
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
  localStorage.setItem("buddhaTheme", isDark ? "dark" : "light");
});
if (localStorage.getItem("buddhaTheme") === "dark") {
  document.body.classList.add("dark");
  themeToggle.textContent = "☀️ Light Mode";
}

// ---------- 2. STOCK SEARCH & FILTER ----------
const searchInput = document.getElementById("stockSearch");
const filterButtons = document.querySelectorAll(".filter-btn");
const noResults = document.getElementById("noResults");
let currentFilter = "all";

function getStockRows() {
  return Array.from(document.querySelectorAll("#stockTable tbody tr"));
}

function applyStockFilters() {
  const query = (searchInput.value || "").toLowerCase().trim();
  let visibleCount = 0;
  getStockRows().forEach(row => {
    const text = row.textContent.toLowerCase();
    const status = row.getAttribute("data-status") || "in";
    const matchesSearch = text.includes(query);
    const matchesFilter = currentFilter === "all" || status === currentFilter;
    const show = matchesSearch && matchesFilter;
    row.style.display = show ? "" : "none";
    if (show) visibleCount++;
  });
  noResults.hidden = visibleCount !== 0;
}

searchInput.addEventListener("input", applyStockFilters);
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.getAttribute("data-filter");
    applyStockFilters();
  });
});

// ---------- 3. CLICK ROW TO TOGGLE ----------
document.addEventListener("click", e => {
  const row = e.target.closest("#stockTable tbody tr");
  if (!row) return;
  const current = row.getAttribute("data-status") || "in";
  const next = current === "in" ? "out" : "in";
  row.setAttribute("data-status", next);
  const pill = row.querySelector(".status-pill");
  if (pill) {
    pill.classList.toggle("in", next === "in");
    pill.classList.toggle("out", next === "out");
    pill.textContent = next === "in" ? "In Stock" : "Out of Stock";
  }
});

// ---------- 4. RESET VIEW ----------
document.getElementById("resetStockView").addEventListener("click", () => {
  searchInput.value = "";
  currentFilter = "all";
  filterButtons.forEach(b => b.classList.remove("active"));
  filterButtons[0].classList.add("active");
  applyStockFilters();
});

// ---------- 5. PRINT ----------
document.getElementById("printStock").addEventListener("click", () => {
  window.print();
});

// ---------- 6. HEALTH TIPS ----------
const healthTips = [
  "💧 Drink plenty of water and stay hydrated.",
  "🥗 Eat a balanced diet rich in fruits and vegetables.",
  "🚶 Take a 30-minute walk daily for heart health.",
  "💊 Complete your full prescribed course of antibiotics.",
  "🛌 Aim for 7–8 hours of quality sleep every night.",
  "🧴 Store medicines in a cool, dry place away from sunlight.",
  "🩺 Get your blood pressure and sugar checked regularly.",
  "🚭 Avoid tobacco and excessive alcohol for a healthier life."
];
let tipIndex = 0;
const tipEl = document.getElementById("healthTip");
const nextTipBtn = document.getElementById("nextTip");

function showTip() {
  tipEl.textContent = healthTips[tipIndex];
  tipIndex = (tipIndex + 1) % healthTips.length;
}
showTip();
nextTipBtn.addEventListener("click", showTip);

// ---------- 7. REVEAL ANIMATION ----------
const revealEls = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => observer.observe(el));

// ---------- 8. QR MODAL ----------
const openQrModalBtn = document.getElementById("openQrModal");
const closeQrModalBtn = document.getElementById("closeQrModal");
const qrModal = document.getElementById("qrModal");
const qrContainer = document.getElementById("qrContainer");
const qrUrlText = document.getElementById("qrUrlText");
const downloadQrBtn = document.getElementById("downloadQrBtn");
const copyUrlBtn = document.getElementById("copyUrlBtn");
const copyFeedback = document.getElementById("copyFeedback");
let currentSiteUrl = window.location.href;

function generateQrCode() {
  qrContainer.innerHTML = "";
  currentSiteUrl = window.location.href;
  qrUrlText.textContent = currentSiteUrl;
  new QRCode(qrContainer, {
    text: currentSiteUrl,
    width: 220,
    height: 220,
    colorDark: "#000000",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H
  });
}

function openQrModal() {
  qrModal.hidden = false;
  generateQrCode();
  copyFeedback.hidden = true;
}

function closeQrModal() {
  qrModal.hidden = true;
}

openQrModalBtn.addEventListener("click", openQrModal);
closeQrModalBtn.addEventListener("click", closeQrModal);
qrModal.addEventListener("click", e => {
  if (e.target === qrModal) closeQrModal();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !qrModal.hidden) closeQrModal();
});

downloadQrBtn.addEventListener("click", () => {
  const canvas = qrContainer.querySelector("canvas");
  const img = qrContainer.querySelector("img");
  let dataUrl = null;
  if (canvas) dataUrl = canvas.toDataURL("image/png");
  else if (img && img.src) dataUrl = img.src;
  if (!dataUrl) {
    alert("QR code not ready yet. Please try again.");
    return;
  }
  const link = document.createElement("a");
  link.download = "lord-buddha-pharmacy-qr.png";
  link.href = dataUrl;
  link.click();
});

copyUrlBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(currentSiteUrl);
    copyFeedback.hidden = false;
    setTimeout(() => { copyFeedback.hidden = true; }, 2000);
  } catch (err) {
    const tempInput = document.createElement("input");
    tempInput.value = currentSiteUrl;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand("copy");
    document.body.removeChild(tempInput);
    copyFeedback.hidden = false;
    setTimeout(() => { copyFeedback.hidden = true; }, 2000);
  }
});

// ---------- 9. MASKED LICENSE (LAST 4 DIGITS HIDDEN) + PIN UNLOCK ----------
const LICENSE_PIN = "1234"; // <-- CHANGE THIS TO YOUR SECRET PIN
const REAL_LICENSE_NUMBER = "UP-LKO-20B-123456"; // <-- CHANGE THIS TO ACTUAL LICENSE

const maskedLicenseEl = document.getElementById("maskedLicense");
const realLicenseEl = document.getElementById("realLicense");
const unlockLicenseBtn = document.getElementById("unlockLicenseBtn");
const lockLicenseBtn = document.getElementById("lockLicenseBtn");
const pinBox = document.getElementById("pinBox");
const licensePinInput = document.getElementById("licensePinInput");
const verifyPinBtn = document.getElementById("verifyPinBtn");
const pinError = document.getElementById("pinError");
const footerLicenseEl = document.getElementById("footerLicense");

function getPartiallyMaskedLicense() {
  const raw = (REAL_LICENSE_NUMBER || "").trim();
  if (raw.length <= 4) return "••••";
  return raw.slice(0, raw.length - 4) + "••••";
}

function unlockLicense() {
  maskedLicenseEl.hidden = true;
  realLicenseEl.textContent = REAL_LICENSE_NUMBER;
  realLicenseEl.hidden = false;

  unlockLicenseBtn.hidden = true;
  lockLicenseBtn.hidden = false;

  pinBox.hidden = true;
  pinError.hidden = true;
  licensePinInput.value = "";

  if (footerLicenseEl) {
    footerLicenseEl.textContent = REAL_LICENSE_NUMBER;
  }
}

function lockLicense() {
  realLicenseEl.hidden = true;
  realLicenseEl.textContent = "";
  maskedLicenseEl.hidden = false;
  maskedLicenseEl.textContent = getPartiallyMaskedLicense();

  unlockLicenseBtn.hidden = false;
  lockLicenseBtn.hidden = true;

  pinBox.hidden = true;
  pinError.hidden = true;
  licensePinInput.value = "";

  if (footerLicenseEl) {
    footerLicenseEl.textContent = getPartiallyMaskedLicense();
  }
}

function checkPin() {
  if (licensePinInput.value.trim() === LICENSE_PIN) {
    unlockLicense();
  } else {
    pinError.hidden = false;
    licensePinInput.value = "";
    licensePinInput.focus();
  }
}

unlockLicenseBtn.addEventListener("click", () => {
  pinBox.hidden = false;
  pinError.hidden = true;
  licensePinInput.focus();
});

verifyPinBtn.addEventListener("click", checkPin);

licensePinInput.addEventListener("keydown", e => {
  if (e.key === "Enter") checkPin();
});

lockLicenseBtn.addEventListener("click", lockLicense);

// Initialize masked view on load
maskedLicenseEl.textContent = getPartiallyMaskedLicense();
if (footerLicenseEl) {
  footerLicenseEl.textContent = getPartiallyMaskedLicense();
}
