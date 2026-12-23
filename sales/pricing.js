/* Pricing tiers from config.js (window.SELLER.tiers).
 * Renders one card per tier into [data-tiers]. With no tiers, the page keeps the
 * single price card. A tier with no buyUrl falls back to contactUrl ("Talk to us");
 * with neither, the tier is not shown. Same file in every product's sales folder. */
(function () {
  const s = window.SELLER || {};
  // A tier nobody can act on (no buyUrl and no contactUrl) is left out, so no card ends without a button.
  const tiers = Array.isArray(s.tiers) ? s.tiers.filter((t) => t && t.name && (t.buyUrl || s.contactUrl)) : [];
  const box = document.querySelector("[data-tiers]");
  if (!box || !tiers.length) return;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  const frag = document.createDocumentFragment();
  tiers.forEach((t) => {
    const card = el("article", "tier" + (t.highlight ? " tier-hi" : ""));
    if (t.highlight) card.appendChild(el("p", "tier-flag", t.highlight === true ? "Most chosen" : t.highlight));
    card.appendChild(el("h3", "tier-name", t.name));
    if (t.for) card.appendChild(el("p", "tier-for", t.for));
    const price = el("p", "tier-price");
    if (t.pre) price.appendChild(el("span", "tier-pre", t.pre));
    price.appendChild(document.createTextNode(t.price || ""));
    if (t.per) price.appendChild(el("span", "tier-per", " " + t.per));
    card.appendChild(price);
    if (t.note) card.appendChild(el("p", "tier-note", t.note));
    if (Array.isArray(t.features) && t.features.length) {
      const ul = el("ul", "tier-list");
      t.features.forEach((f) => ul.appendChild(el("li", "", f)));
      card.appendChild(ul);
    }
    const url = t.buyUrl || s.contactUrl || "";
    if (url) {
      const a = el("a", "btn" + (t.highlight ? " go" : "") + " wide tier-cta", t.buyUrl ? (t.cta || "Buy " + t.name) : (t.ctaContact || "Talk to us"));
      a.href = url;
      if (/^https?:/.test(url)) { a.target = "_blank"; a.rel = "noopener"; }
      card.appendChild(a);
    }
    frag.appendChild(card);
  });
  box.replaceChildren(frag);
  box.hidden = false;
  document.querySelectorAll("[data-single-price]").forEach((n) => { n.hidden = true; });
  document.querySelectorAll(".get").forEach((n) => n.classList.add("tiered"));

  const hint = document.querySelector(".tiers-hint");
  const local = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname) || location.protocol === "file:";
  if (hint && local && !tiers.some((t) => t.buyUrl)) hint.hidden = false;
})();
