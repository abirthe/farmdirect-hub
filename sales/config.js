/*
 * Seller settings for this page: the only place to put your own links and prices.
 * Leave a value empty to hide the button that uses it. Nothing else on the page names a seller.
 *
 * tiers: one card per tier. Each paid tier needs its own checkout link (a Gumroad
 * product or variant with its own licence key). A tier without buyUrl shows
 * "Talk to us" and links to contactUrl; with no contactUrl either, the tier is hidden. Remove `tiers` to go back to one price.
 * Prices are in USD for an international audience; change them freely.
 */
window.SELLER = {
  productName: "FarmDirect Hub",
  price: "$399",          // single-price fallback, used only when tiers is empty
  priceNote: "one time, one deployment, 12 months of updates",
  buyUrl: "https://abirsharif1.gumroad.com/l/farmdirect-hub",
  contactUrl: "",         // where buyers ask questions: a mailto:, chat or form link
  liveDemoUrl: "",        // optional: a hosted copy with demo accounts
  tiersFoot: "One-time payment in USD. Local taxes are added at checkout where they apply. Licence sales are final; if the download or key doesn't work, tell us within 7 days and we replace it.",
  tiers: [
    {
      name: "Standard",
      for: "One marketplace for one region or co-operative.",
      price: "$399",
      per: "one time",
      note: "1 deployment · 12 months of updates · ৳33,000 by bKash or Nagad",
      features: [
        "Full source: React app, Supabase schema and row level security",
        "Farmer, buyer and admin roles with escrow and disputes",
        "Mobile-wallet checkout flow, ready for your local provider",
        "Setup guide and email support"
      ],
      buyUrl: "https://abirsharif1.gumroad.com/l/farmdirect-hub?option=ksvrSQwSiQ103M0hgBLMdw%3D%3D"
    },
    {
      name: "Professional",
      for: "NGOs, co-ops and start-ups launching under their own brand.",
      price: "$799",
      per: "one time",
      note: "1 deployment · 24 months of updates",
      highlight: true,
      features: [
        "Everything in Standard",
        "Help setting up the optional modules: RFQ, forwards, financing, forecasts, reports",
        "90-minute setup and currency/payment walkthrough",
        "Priority support, reply within 1 business day"
      ],
      buyUrl: "https://abirsharif1.gumroad.com/l/farmdirect-hub?option=v_ZfouRL0d5525cQc2ghRg%3D%3D"
    },
    {
      name: "Agency",
      for: "Agencies and programmes running several markets.",
      price: "$1,990",
      pre: "from",
      note: "5 deployments · 24 months of updates",
      features: [
        "Everything in Professional, for 5 deployments",
        "Extra deployments at $299 each",
        "Help adapting payments to each country"
      ],
      buyUrl: ""
    }
  ]
};
