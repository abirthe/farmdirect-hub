"use strict";

/* ---------- seller links from config.js ---------- */
function applySeller() {
  const s = window.SELLER || {};
  document.querySelectorAll("[data-seller-text]").forEach((el) => {
    const v = s[el.dataset.sellerText];
    if (v) el.textContent = v;
  });
  let missing = 0;
  document.querySelectorAll("[data-seller-link]").forEach((el) => {
    const v = s[el.dataset.sellerLink];
    if (v) { el.href = v; if (/^https?:/.test(v)) el.rel = "noopener"; }
    else { el.hidden = true; if (el.dataset.sellerLink !== "liveDemoUrl") missing++; }
  });
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === "file:";
  const hint = document.querySelector(".setup-hint");
  if (hint && missing && local) hint.hidden = false;
}

/* ---------- one trade, using the app's order states ---------- */
const HAPPY = [
  { who: "Buyer", what: "Places the order", state: "INITIATED", money: "buyer",
    action: "Buyer: place the order", why: "The order is created. No money has moved yet." },
  { who: "Buyer", what: "Pays by bKash and enters the transaction ID", state: "INITIATED", money: "pending",
    action: "Buyer: pay ৳14,000 by bKash", why: "The buyer sends ৳14,000 to the marketplace's bKash number and types the transaction ID into the order." },
  { who: "Admin", what: "Checks the transaction ID, escrow locks", state: "ESCROW_LOCKED", money: "escrow",
    action: "Admin: verify the payment", why: "The admin matches the ID against the bKash statement. The money is now held for this order only." },
  { who: "Farmer", what: "Dispatches the potatoes", state: "IN_TRANSIT", money: "escrow",
    action: "Farmer: mark as dispatched", why: "The farmer can ship with confidence: the money is already locked." },
  { who: "Buyer", what: "Confirms delivery", state: "DELIVERED", money: "escrow",
    action: "Buyer: confirm 500 kg arrived", why: "The buyer weighed the delivery and it matches. Or the buyer can report a problem instead." },
  { who: "Admin", what: "Releases payment to the farmer", state: "RELEASED", money: "farmer",
    action: "Admin: release the payment", why: "৳14,000 goes to the farmer. Every step is in the audit log." },
];
const DISPUTE = [
  { who: "Buyer", what: "Reports 460 kg, not 500", state: "DISPUTED", money: "escrow", alt: true,
    action: "", why: "The buyer opens a dispute: weight mismatch. The money stays in escrow while it is open." },
  { who: "Admin", what: "Reviews the evidence and refunds the buyer", state: "RESOLVED_REFUND", money: "refund", alt: true,
    action: "Admin: settle the dispute", why: "The weighbridge slip backs the buyer, so the admin refunds the ৳14,000. Had it backed the farmer, the admin would release it instead." },
];

const $ = (id) => document.getElementById(id);
let path = HAPPY.slice();
let step = 0; // number of steps completed

function render() {
  const tl = $("timeline");
  tl.replaceChildren(...path.map((s, i) => {
    const li = document.createElement("li");
    if (i < step) li.classList.add("done");
    if (i === step) li.classList.add("now");
    if (s.alt && i < step) li.classList.add("alt");
    const dot = document.createElement("span"); dot.className = "dot"; dot.textContent = i < step ? "✓" : String(i + 1);
    const who = document.createElement("span"); who.className = "who"; who.textContent = s.who;
    const what = document.createElement("span"); what.className = "what"; what.textContent = s.what;
    const state = document.createElement("span"); state.className = "state"; state.textContent = s.state;
    const why = document.createElement("span"); why.className = "why"; why.textContent = s.why;
    li.append(dot, who, what, state, why);
    if (i === step) li.setAttribute("aria-current", "step");
    return li;
  }));

  const finished = step >= path.length;
  const next = path[step];
  $("next").hidden = finished;
  if (!finished) $("next").textContent = next.action;
  // A dispute can be opened only at the point where the buyer would confirm delivery.
  $("dispute").hidden = path[4] !== HAPPY[4] || step !== 4;
  $("restart").hidden = step === 0;

  const last = step === 0 ? { money: "buyer" } : path[step - 1];
  moveCoin(last.money);
  $("where").textContent = step === 0
    ? "The money is still with the buyer. Press the first step to begin."
    : finished && last.money === "refund"
      ? "Done: the dispute was settled and the buyer has the money back."
      : finished
        ? "Done: the farmer has been paid for what was delivered."
        : last.money === "pending"
          ? "Paid, but not locked yet: the admin has to match the transaction ID first."
          : `The money is with the ${last.money === "escrow" ? "escrow, held for this order" : last.money}.`;
}

function moveCoin(where) {
  const coin = $("coin");
  const col = { buyer: 0, pending: 1, escrow: 1, farmer: 2, refund: 0 }[where];
  coin.style.transform = `translateX(calc(${col * 100}% + ${col * 10}px))`;
  document.querySelectorAll(".slot").forEach((s) => {
    s.classList.toggle("here", s.dataset.slot === ({ refund: "buyer", pending: "escrow" }[where] || where));
    s.classList.toggle("back", where === "refund" && s.dataset.slot === "buyer");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  applySeller();
  render();
  $("next").addEventListener("click", () => { if (step < path.length) step++; render(); });
  $("dispute").addEventListener("click", () => { path = HAPPY.slice(0, 4).concat(DISPUTE); step = 5; render(); });
  $("restart").addEventListener("click", () => { path = HAPPY.slice(); step = 0; render(); $("next").focus(); });
});
