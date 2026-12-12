(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---- Verified product data (source: welhenerawning.com product pages + blog) ----
  const FAMILIES = [
    { id: "awnings", name: "Custom Awnings", tag: "Residential & Commercial", img: "fam-awnings", alt: "Red drop-arm retractable awnings over windows and a patio door on a home",
      audiences: ["residential", "commercial"],
      list: ["Acrylic canvas awnings", "Vinyl awnings", "Metal awnings & canopies", "Retractable awnings"],
      intro: "Fabric, vinyl, and metal awnings designed and built in our shop for homes, storefronts, and commercial buildings.",
      items: [
        ["Acrylic canvas awnings", ["Acrylic canvas in numerous solids and stripes", "Fully welded aluminum frames with optional powder coating", "Tape-welded canvas seams", "Sunbrella Graphics System for custom digital signs, decals, and logos", "Manufacturer warranty"]],
        ["Vinyl awnings", ["Multiple vinyl products available", "Fully welded aluminum frames with optional powder coating", "RF-welded seams", "Custom signage by digital print, stick-on decals, or eradicated back-lit letters"]],
        ["Metal awnings & canopies", ["Aluminum, copper, and steel in numerous colors and designs", "Flat, rounded, and louvered designs"]],
        ["Retractable awnings", ["Sunbrella acrylic canvas tops", "Call us to talk through options for your deck, patio, or storefront"]]
      ] },
    { id: "covers", name: "Patio, Porch & Structural Covers", tag: "Residential & Commercial", img: "fam-covers", alt: "Metal shade pavilions over picnic tables on a commercial patio",
      audiences: ["residential", "commercial"],
      list: ["Metal patio & porch covers", "Soft (fabric) patio & porch covers", "Carports", "Walkway & stairwell covers"],
      intro: "Covered outdoor space for homes, restaurants, schools, churches, and businesses, in metal or fabric.",
      items: [
        ["Metal patio & porch covers", ["Available with interior gutters and insulated panels", "Screen or sunroom enclosures available"]],
        ["Soft patio & porch covers", ["Available in a variety of fabrics with welded seams"]],
        ["Carports", ["Available in custom designs and shapes"]],
        ["Walkway & stairwell covers", ["Available in metal, vinyl, and Sunbrella canvas"]]
      ] },
    { id: "shade", name: "Architectural Shade Structures", tag: "Residential & Commercial", img: "fam-shade", alt: "Navy shade sails over a fenced playground",
      audiences: ["residential", "commercial"],
      list: ["Pergola covers", "Retractable shade panels", "Shade sails", "Tension & custom shade structures"],
      intro: "Shade for playgrounds, pools, restaurant patios, parking, seating areas, decks, and pergolas.",
      items: [
        ["Pergola covers & retractable shade panels", ["Custom-designed pergola covers", "Retractable shade panels in durable mesh fabric", "Optional drop shades for additional protection", "Helps protect outdoor furniture and fixtures from fading", "Fabric panels can alternate colors over and under the rafters"]],
        ["Shade sails", ["Customized to fit your space", "Playgrounds, restaurant patios, pools, residential decks and patios", "Ask us whether your sail is engineered for snow load. Many are taken down for the Midwest off-season"]],
        ["Shade structures", ["Tension structures and custom shade structures", "Multiple designs, shapes, colors, and styles", "Playground, pool patio, parking lot, or seating area shade"]]
      ] },
    { id: "canopies", name: "Engineered Structural Canopies", tag: "Commercial & Architectural", img: "fam-canopies", alt: "Black metal canopy with overhead support rods above a commercial entrance",
      audiences: ["commercial"],
      list: ["High-load hanger rod canopies", "Overhead support & cantilever canopies", "Standing seam & louvered options", "Stamped engineering available"],
      intro: "Aluminum canopies we manufacture and install ourselves, with no out-of-state manufacturer and no gamble on installation.",
      items: [
        ["High-load hanger rod canopies", ["Engineered as hanger rod, overhead support rod, or free-standing", "Full covers or louvered vents"]],
        ["Options & finishes", ["A range of gutter and fascia profiles and dimensions, or custom", "Flat extruded decking, roll-formed panels, \u201cW\u201d pans, louvered sunshades, or standing seam metal", "Nearly 100 powder coat colors, or baked enamel, or Kynar", "Stamped engineering for projects that require it", "Conceptual images of your property with canopies on it"]]
      ] },
    { id: "curtains", name: "Curtains, Shades & Screens", tag: "Residential & Commercial", img: "fam-curtains", alt: "Fabric drop curtains lowered along the side of a covered patio",
      audiences: ["residential", "commercial"],
      list: ["Custom drop curtains", "Patio enclosure curtains", "Interior shades", "Solar screens"],
      intro: "Close off a patio from wind, sun, and cold, or control light indoors.",
      items: [
        ["Custom drop curtains", ["Perforated shade material, vinyl, or Sunbrella canvas"]],
        ["Patio enclosure curtains", ["Vertical drop curtains secured to the ground", "Sides closed off with tracks or zippers", "Add heaters and fans and use your patio year-round"]],
        ["Interior shades", ["High-end interior decorative, transitional, blackout, and filtered-light shades"]],
        ["Solar screens", ["Retractable solar screen systems"]]
      ] },
    { id: "signs", name: "Back-Lit Advertising Signs", tag: "Commercial", img: "fam-signs", alt: "Back-lit green vinyl awning sign glowing at night on a commercial building",
      audiences: ["commercial"],
      list: ["Custom back-lit vinyl advertising signs", "Awning artwork & logos", "Sunbrella Graphics System", "Direct print & adhesive graphics"],
      intro: "Branding, advertising, and wayfinding built into the awning itself, lit from within if you want it to glow.",
      items: [
        ["Custom back-lit vinyl signs", ["Vinyl products designed to work with interior lights", "Designed for custom graphics and lettering", "RF-welded seams", "Fully welded aluminum frames with optional powder coating"]],
        ["Awning artwork", ["Artwork on woven fabric, solid vinyl, and metal", "Sunbrella Graphics System, direct printing, or simple adhesive graphics", "Digitally produced, cut, and applied for crisp lines and long life", "We work with your sign company, designer, or architect and coordinate with local municipalities on signage approval"]]
      ] },
    { id: "fabric", name: "Custom Fabric & Vinyl", tag: "Residential & Commercial", img: "fam-fabric", alt: "Modular black fabric wall panels enclosing a commercial patio",
      audiences: ["commercial"],
      list: ["Custom covers", "Tarps", "Tents", "Modular fabric walls & vestibules"],
      intro: "If it can be cut, sewn, or welded from fabric or vinyl, our shop can likely build it. We fabricate covers, curtains, and barriers that can be colorful or clear, permanent or portable.",
      items: [
        ["Custom covers", ["Sewn and welded in our shop to fit what you need covered", "Choose fabric or vinyl to suit the exposure and use"]],
        ["Tarps", ["Fabricated to your size and application", "Heavy-duty vinyl available for demanding uses, such as warehouse dividing curtains"]],
        ["Tents", ["Custom fabric tent work. Call to talk through your size and use"]],
        ["Modular fabric walls & vestibules", ["Welded aluminum frames skinned in performance outdoor fabric", "With or without windows or doors", "Prefabricated in our facility and bolted into place on site", "Leave up year-round or install in fall and remove in spring", "Vestibules for exposed entrances, even under an existing awning"]]
      ] }
  ];
  const ROUTES = {
    residential: { label: "Showing residential solutions", ids: ["awnings", "covers", "shade", "curtains"],
      intro: "For homeowners: retractable and fabric awnings, patio and porch covers, pergola covers, shade sails, drop curtains, and solar screens. We also recover and repair existing awnings." },
    commercial: { label: "Showing commercial & architectural solutions", ids: ["awnings", "covers", "shade", "canopies", "signs", "fabric"],
      intro: "For business owners, general contractors, architects, sign companies, and property managers: storefront awnings and signage, engineered canopies, walkway covers, carports, modular walls and vestibules, with conceptual images and stamped engineering where required." }
  };

  // ---- Customer reviews ----
  // Leave empty until real, attributable customer reviews are supplied by the owner.
  // Shape: { quote: "…", name: "…", source: "Google", url: "https://…" } (source and url optional).
  // The reviews section is only added to the page when this array has entries.
  const REVIEWS = [];

  const GALLERY = [
    ["g-shade-sails-patio", "Overlapping shade sails over a restaurant patio", ["commercial", "shade"], 900, 675],
    ["g-drop-arm-awning", "Drop-arm retractable awning on a residential home", ["residential", "awnings"], 900, 674],
    ["g-metal-awning", "Metal awning with overhead support rods", ["commercial", "canopies"], 900, 675],
    ["g-pergola-panels", "Fabric shade panels woven into a residential pergola", ["residential", "shade"], 900, 600],
    ["g-storefront-awnings", "Striped fabric awnings on a corner storefront", ["commercial", "awnings"], 900, 674],
    ["g-enclosure", "Drop curtains enclosing a covered outdoor living area", ["residential", "fabric"], 900, 674],
    ["g-retractable-pergola", "Retractable fabric shade system over a commercial patio", ["commercial", "shade"], 900, 675],
    ["g-balcony-awning", "Retractable awnings over an upper-level deck", ["residential", "awnings"], 900, 674],
    ["g-hanger-canopy", "Metal canopy with support rods on a commercial building", ["commercial", "canopies"], 900, 674],
    ["g-pool-shade", "Shade structures over a community pool deck", ["commercial", "shade"], 900, 674],
    ["fam-fabric", "Modular fabric wall enclosure on a commercial patio", ["commercial", "fabric"], 900, 675],
    ["g-shade-panels", "Retractable shade panels over a rooftop patio", ["commercial", "shade"], 900, 675]
  ];

  const RESOURCES = [
    { kicker: "Recovering & repair", title: "Recover, repair, or replace? Start with the frame.",
      teaser: "How your fabric is attached decides how easy, and how costly, a future recover will be.",
      body: ["How fabric is attached to an awning frame affects the ease and cost of replacement fabric, and whether the awning can be repaired at all.",
        "<strong>Lace bar frames.</strong> Quality frames in our region are welded aluminum or galvanized steel. Extra bars welded inside let the cover be roped or laced on. These are easy to recover and easy to service.",
        "<strong>Staple frames.</strong> A grooved extrusion lets fabric be stapled on and covered with a PVC filler. It looks tidy, but once fabric is stapled to the frame it is basically impossible to service.",
        "<strong>Slip-fit pipe frames.</strong> These older frames use fittings instead of welds and are often hard on fabric, with hot spots that rub holes. A new, modern frame is usually worth considering.",
        "<strong>Screwed-on fabric.</strong> Covers can come off for service but rarely look clean. When these come to our shop, we often retrofit them with lace bar so the fabric goes on cleaner and tensions correctly."],
      src: "https://www.welhenerawning.com/how-is-fabric-attached-to-an-awning-frame/" },
    { kicker: "Patio enclosures", title: "Enclosing a covered patio for colder months",
      teaser: "Curtains or modular wall panels can keep your outdoor room in use after summer.",
      body: ["Cold weather doesn't have to close your covered patio. There are two simple ways to enclose it.",
        "<strong>Drop curtains.</strong> Like any vertical drop curtain secured to the ground, except we can close off the sides with tracks or zippers.",
        "<strong>Modular wall panels.</strong> We fabricate welded aluminum frames and skin them in a performance outdoor fabric, with or without windows. They are a little more permanent than a curtain and built to hold up to the elements.",
        "Most customers make it seasonal: install the wall panels in the fall and remove them in the spring. Add heaters and fans and the space works year-round."],
      src: "https://www.welhenerawning.com/how-to-enclose-a-patio-for-the-winter-curtains-and-walls/" },
    { kicker: "Fabric care", title: "Keeping awning fabric clean, and why not to power-wash",
      teaser: "The right fabric for the location, plus the cleaning habits that make it last.",
      body: ["<strong>Choose for the location.</strong> A south-facing wall with few trees can take almost any fabric or color. A north-facing wall, lots of trees, or old stained brick calls for a non-woven product like vinyl that stays dry and resists dirty water.",
        "<strong>Never power-wash.</strong> It is risky and often damages the fabric or the construction. There is no safe low-pressure setting. Avoid chemicals the fabric manufacturer hasn't approved.",
        "<strong>Clean at least once a year.</strong> Nearly all awning fabric makers recommend it. Depending on exposure, that ranges from brushing and hosing off to a bleach solution and elbow grease. Follow the manufacturer's written instructions, and ask us if you never received them.",
        "<strong>Fall check-up.</strong> Clean the fabric and frame and check the wall mounting hardware. If you have a shade sail, confirm whether it is engineered for snow load. Many are taken down for the off-season in the Midwest."],
      src: "https://www.welhenerawning.com/how-do-i-keep-my-awning-fabric-clean/" },
    { kicker: "Budgeting", title: "Smart ways to save on an awning or canopy project",
      teaser: "Where to simplify, and where you should never cut corners.",
      body: ["<strong>Fabric awnings:</strong> shapes that use less metal and welding labor cost less. A simple wedge or triangle awning is more economical than a dome, and free-hanging valances add time and material. A mill-finish frame can replace a painted or coated one.",
        "<strong>Metal canopies:</strong> reduce the gutter or fascia height (for example, from 12\u2033 to 8\u2033), omit decorative profiles, substitute roll-formed decking for extruded, or use a simple tube in place of adjustable overhead support rods.",
        "<strong>Where not to save:</strong> don't gamble on cheap fabric. Stick with quality name-brand fabric with a track record in your market. On metal, pay attention to the finish. Most problems down the road come from poor finish application, not structure.",
        "Always review conceptual images with your sales estimator so a simpler style still works with your architecture."],
      src: "https://www.welhenerawning.com/cost-saving-measures-for-your-awning-or-canopy-project/" }
  ];

  // ---- Render reviews (only when real reviews exist) ----
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  if (REVIEWS.length > 0) {
    const hero = $(".hero");
    hero.insertAdjacentHTML("afterend", '<section class="section reviews" id="reviews" aria-labelledby="reviews-title"><div class="wrap">' +
      '<div class="section-head"><p class="eyebrow">Reviews</p><h2 id="reviews-title">What our customers say</h2></div>' +
      '<ul class="review-list">' + REVIEWS.map(r => '<li class="review"><blockquote>\u201c' + esc(r.quote) + '\u201d</blockquote><p class="review-by">' + esc(r.name) +
        (r.source ? ' · ' + (r.url ? '<a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.source) + '</a>' : esc(r.source)) : '') + '</p></li>').join("") +
      '</ul></div></section>');
  }

  // ---- Render products ----
  const grid = $("#product-grid");
  grid.innerHTML = FAMILIES.map((f, i) => '<article class="p-card" data-id="' + f.id + '">' +
    '<img src="assets/img/' + f.img + '.webp" alt="' + f.alt + '" width="900" height="675" loading="lazy">' +
    '<div class="p-body"><span class="tag">' + f.tag + '</span><h3>' + f.name + '</h3><ul>' +
    f.list.map(x => '<li>' + x + '</li>').join("") + '</ul>' +
    '<div class="p-actions"><button class="btn btn-primary" data-detail="' + i + '">View details</button>' +
    '<a class="btn btn-ghost p-estimate" href="#quote" data-estimate="' + f.name + '">Request estimate</a></div></div></article>').join("");

  // product select options
  const sel = $("#q-product");
  FAMILIES.forEach(f => sel.insertAdjacentHTML("beforeend", '<option>' + f.name + '</option>'));
  sel.insertAdjacentHTML("beforeend", '<option>Recovering or repair</option><option>Not sure yet</option>');

  // ---- Routing / filtering ----
  const label = $("#filter-label"), reset = $("#filter-reset"), introEl = $("#route-intro");
  function applyRoute(route, scroll) {
    const r = ROUTES[route];
    $$(".route-card").forEach(c => c.classList.toggle("is-selected", c.dataset.route === route));
    $$(".p-card").forEach(c => {
      const match = r ? r.ids.includes(c.dataset.id) : false;
      c.classList.toggle("is-match", !!r && match);
      c.hidden = !!r && !match;
    });
    grid.scrollLeft = 0;
    if (r) {
      label.textContent = r.label; reset.hidden = false; introEl.textContent = r.intro; introEl.hidden = false;
      // move matches first
      r.ids.slice().reverse().forEach(id => { const el = grid.querySelector('[data-id="' + id + '"]'); grid.prepend(el); });
    } else {
      label.textContent = "Showing all products"; reset.hidden = true; introEl.hidden = true;
      FAMILIES.forEach(f => grid.append(grid.querySelector('[data-id="' + f.id + '"]')));
    }
    if (scroll) $("#products").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  $$("[data-route]").forEach(el => el.addEventListener("click", e => {
    e.preventDefault(); closeDrawer(); applyRoute(el.dataset.route === "all" ? null : el.dataset.route, true);
  }));
  reset.addEventListener("click", () => applyRoute(null, false));

  // ---- Modals ----
  const pm = $("#product-modal");
  let currentFamily = null;
  grid.addEventListener("click", e => {
    const d = e.target.closest("[data-detail]"), q = e.target.closest("[data-estimate]");
    if (d) {
      const f = FAMILIES[+d.dataset.detail]; currentFamily = f;
      $("#pm-img").src = "assets/img/" + f.img + ".webp"; $("#pm-img").alt = f.alt;
      $("#pm-tag").textContent = f.tag; $("#pm-title").textContent = f.name; $("#pm-intro").textContent = f.intro;
      $("#pm-items").innerHTML = f.items.map(([h, l]) => '<h4>' + h + '</h4><ul>' + l.map(x => '<li>' + x + '</li>').join("") + '</ul>').join("");
      pm.showModal();
    }
    if (q) { e.preventDefault(); goQuote(q.dataset.estimate); }
  });
  $("#pm-cta").addEventListener("click", () => { pm.close(); goQuote(currentFamily && currentFamily.name); });
  $$("dialog").forEach(dlg => {
    dlg.addEventListener("click", e => { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
  });

  function goQuote(product) {
    if (product) sel.value = product;
    showStep(1);
    $("#quote").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    setTimeout(() => { const first = $('input[name="audience"]:checked') ? $("#q-city") : $('input[name="audience"]'); first && first.focus({ preventScroll: true }); }, 600);
  }
  $$("[data-scroll-quote]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); closeDrawer(); goQuote(); }));

  // ---- Gallery ----
  const gal = $("#gallery");
  gal.innerHTML = GALLERY.map(([src, cap, tags, w, h], i) => '<button class="g-item" data-i="' + i + '" data-tags="' + tags.join(" ") + '" aria-label="Enlarge: ' + cap + '">' +
    '<img src="assets/img/' + src + '.webp" alt="' + cap + '" width="' + w + '" height="' + h + '" loading="lazy"><span class="g-cap">' + cap + '</span></button>').join("");
  let visible = GALLERY.map((_, i) => i), lbIndex = 0, galFilter = "all", galExpanded = false;
  const GAL_COLLAPSED = 6, galMore = $("#gallery-more"), mqGal = matchMedia("(max-width: 720px)");
  function renderGallery() {
    const collapse = mqGal.matches && !galExpanded;
    let n = 0; visible = [];
    $$(".g-item").forEach(it => {
      const match = galFilter === "all" || it.dataset.tags.split(" ").includes(galFilter);
      if (match) { n++; visible.push(+it.dataset.i); }
      it.hidden = !match || (collapse && n > GAL_COLLAPSED);
    });
    galMore.hidden = !(collapse && n > GAL_COLLAPSED);
  }
  $("#gallery-filters").addEventListener("click", e => {
    const b = e.target.closest(".pill"); if (!b) return;
    $$(".pill").forEach(p => { p.classList.toggle("is-active", p === b); p.setAttribute("aria-pressed", p === b); });
    galFilter = b.dataset.filter; renderGallery();
  });
  galMore.addEventListener("click", () => {
    const firstHidden = $$(".g-item").find(it => it.hidden && (galFilter === "all" || it.dataset.tags.split(" ").includes(galFilter)));
    galExpanded = true; renderGallery();
    if (firstHidden) firstHidden.focus({ preventScroll: true });
  });
  (mqGal.addEventListener ? mqGal.addEventListener("change", renderGallery) : mqGal.addListener(renderGallery));
  renderGallery();
  const lb = $("#lightbox");
  function openLb(i) { lbIndex = i; const g = GALLERY[i]; $("#lb-img").src = "assets/img/" + g[0] + ".webp"; $("#lb-img").alt = g[1]; $("#lb-cap").textContent = g[1]; if (!lb.open) lb.showModal(); }
  gal.addEventListener("click", e => { const it = e.target.closest(".g-item"); if (it) openLb(+it.dataset.i); });
  function step(d) { const pos = visible.indexOf(lbIndex); openLb(visible[(pos + d + visible.length) % visible.length]); }
  $("#lb-prev").addEventListener("click", () => step(-1));
  $("#lb-next").addEventListener("click", () => step(1));
  lb.addEventListener("keydown", e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });

  // ---- Resources: modal reader on desktop, inline accordion on mobile ----
  const rd = $("#reader"), mqMobile = matchMedia("(max-width: 720px)");
  const srcLink = r => 'Adapted from our article: <a href="' + r.src + '" target="_blank" rel="noopener">read the original</a>.';
  $("#resource-grid").innerHTML = RESOURCES.map((r, i) => '<div class="r-item"><button class="r-card" data-r="' + i + '" aria-expanded="false" aria-controls="r-body-' + i + '"><span class="r-kicker">' + r.kicker + '</span><h3>' + r.title + '</h3><p>' + r.teaser + '</p><span class="r-more">Read the guide →</span></button>' +
    '<div class="r-body" id="r-body-' + i + '" hidden>' + r.body.map(p => '<p>' + p + '</p>').join("") + '<p class="fine">' + srcLink(r) + '</p></div></div>').join("");
  $("#resource-grid").addEventListener("click", e => {
    const c = e.target.closest(".r-card"); if (!c) return; const r = RESOURCES[+c.dataset.r];
    if (mqMobile.matches) {
      const body = document.getElementById(c.getAttribute("aria-controls")), open = c.getAttribute("aria-expanded") === "true";
      c.setAttribute("aria-expanded", String(!open)); body.hidden = open; return;
    }
    $("#rd-title").textContent = r.title; $("#rd-body").innerHTML = r.body.map(p => '<p>' + p + '</p>').join("");
    $("#rd-src").innerHTML = srcLink(r);
    rd.showModal();
  });

  // ---- Quote form (preview only: never transmits data) ----
  const form = $("#quote-form");
  function showStep(n) {
    $("#q-step-1").hidden = n !== 1; $("#q-step-2").hidden = n !== 2; $("#q-done").hidden = n !== 3;
    $("#st-1").className = n === 1 ? "is-current" : "is-done"; $("#st-2").className = n === 2 ? "is-current" : (n === 3 ? "is-done" : "");
  }
  function err(id, msg) { const el = $(id); el.textContent = msg || ""; el.hidden = !msg; }
  $("#to-step-2").addEventListener("click", () => {
    const aud = form.querySelector('input[name="audience"]:checked');
    if (!aud) return err("#err-1", "Choose who the project is for.");
    if (!sel.value) { sel.focus(); return err("#err-1", "Choose a product interest (or \u201cNot sure yet\u201d)."); }
    if (!$("#q-city").value.trim()) { $("#q-city").focus(); return err("#err-1", "Add the project city or ZIP."); }
    err("#err-1"); showStep(2); $("#q-name").focus();
  });
  $("#back-1").addEventListener("click", () => showStep(1));
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (!$("#q-name").value.trim()) { $("#q-name").focus(); return err("#err-2", "Add your name."); }
    if (!$("#q-phone").value.trim() && !$("#q-email").value.trim()) { $("#q-phone").focus(); return err("#err-2", "Add a phone number or an email."); }
    err("#err-2");
    const aud = form.querySelector('input[name="audience"]:checked').value;
    $("#q-summary").textContent = "You entered: " + aud + " · " + sel.value + " · " + $("#q-city").value.trim() + ". Nothing was transmitted.";
    showStep(3); $("#q-done").focus();
  });
  $("#q-reset").addEventListener("click", () => { form.reset(); showStep(1); });

  // ---- Footer year ----
  const yr = $("#copy-year"); if (yr) yr.textContent = String(new Date().getFullYear());

  // ---- Mobile drawer ----
  const toggle = $(".menu-toggle"), drawer = $("#drawer");
  function closeDrawer() { drawer.hidden = true; toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-label", "Open menu"); document.body.style.overflow = ""; }
  toggle.addEventListener("click", () => {
    const open = drawer.hidden; drawer.hidden = !open; toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu"); document.body.style.overflow = open ? "hidden" : "";
  });
  $$("#drawer a:not([data-route]):not([data-scroll-quote])").forEach(a => a.addEventListener("click", closeDrawer));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !drawer.hidden) closeDrawer(); });
})();
