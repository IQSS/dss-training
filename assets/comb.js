// Switch the honeycomb readout and apply the catalogue filters.
(() => {
  // Quarto's navigation treats every link.href as a string. SVG links expose
  // SVGAnimatedString instead; bridge only our links while retaining native
  // SVG navigation through the underlying href attribute.
  document.querySelectorAll("a.hex").forEach(link => {
    if (typeof link.href !== "string") {
      Object.defineProperty(link, "href", {
        configurable: true,
        get() { return this.getAttribute("href") || ""; },
        set(value) { this.setAttribute("href", value); }
      });
    }
  });
  const card = document.getElementById("card");
  if (!card) return;
  let visibleReadout = card.querySelector(".readout:not([inert])");

  function show(hex) {
    const readout = card.querySelector(`[data-readout="${hex.dataset.key}"]`);
    if (!readout || readout === visibleReadout) return;
    document.querySelector(".hex.on")?.classList.remove("on");
    hex.classList.add("on");
    visibleReadout.inert = true;
    readout.inert = false;
    visibleReadout = readout;
  }

  // Pointing at a hexagon previews it; clicking opens it, which the browser does by itself because the hexagon
  // is an <a>. The preview is sticky: the last hexagon you passed stays in the card, so you can read it after
  // the cursor has moved away -- the card sits off to the side, so reverting on mouse-out would empty it just
  // as you moved over to read.
  // Keyboard focus previews too, so tabbing the comb reads the same way as pointing at it.
  // Touch has no hover: a first tap previews and a second tap on the same hexagon opens. Without this a phone
  // would jump straight to the material having never shown the description.
  const coarse = window.matchMedia("(hover: none)").matches;
  let pinned = null;
  document.querySelectorAll(".hex[data-key]").forEach(h => {
    const key = h.dataset.key;
    if (!coarse) h.addEventListener("mouseenter", () => show(h));
    h.addEventListener("focus", () => show(h));
    h.addEventListener("click", e => {
      if (coarse && pinned !== key) { e.preventDefault(); show(h); pinned = key; }
    });
  });

  document.querySelectorAll(".catalogue-shortcuts a").forEach(link => {
    link.addEventListener("click", () => { document.querySelector(link.hash).open = true; });
  });

  document.querySelectorAll(".chips button").forEach(b => b.addEventListener("click", () => {
    document.body.dataset.filter = b.dataset.filter;
    document.querySelectorAll(".chips button").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
  }));
})();
