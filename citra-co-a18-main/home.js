(() => {
  const el = (id) => document.getElementById(id);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hour = new Date().getHours();
  el("home-greeting").textContent = hour < 12 ? "GOOD MORNING" : hour < 18 ? "GOOD AFTERNOON" : "GOOD EVENING";
  const finishes = [["Peach", "#efb49c"], ["Mist", "#bccbd1"], ["Sand", "#ddc7a5"]];
  function makeFinishPicker(id, paint) {
    const parent = el(id);
    const label = document.createElement("span");
    label.className = "home-finish-label";
    const buttons = finishes.map(([name, colour]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "home-finish";
      button.style.backgroundColor = colour;
      button.setAttribute("aria-label", name + " finish");
      button.addEventListener("click", () => choose(name, colour, button));
      parent.append(button);
      return button;
    });
    function choose(name, colour, selected) {
      buttons.forEach((button) => button.setAttribute("aria-pressed", String(button === selected)));
      label.textContent = "Finish: " + name;
      paint(colour);
    }
    parent.append(label);
    choose(finishes[0][0], finishes[0][1], buttons[0]);
  }
  makeFinishPicker("hero-finishes", (colour) => {
    el("hero-vase").setAttribute("fill", colour);
    el("hero-vase-rim").setAttribute("fill", colour);
  });
  makeFinishPicker("product-finishes", (colour) => {
    document.querySelector(".mini-amber-vase").style.background = colour;
  });

  const quotes = [
    ["The peach vase changed the whole mood of my living room. It feels like golden hour all day long.", "AMARA L., COLOMBO"],
    ["I reach for the little cup every morning.", "MAYA R."],
    ["The bowl looks beautiful on our table.", "NILA S."]
  ];
  const quote = document.querySelector(".quote");
  const quoteText = quote.querySelector("p");
  let quoteIndex = 0;
  const quoteDots = quotes.map((_, i) => makeDot(el("quote-dots"), "Testimonial " + (i + 1), () => showQuote(i)));
  function makeDot(parent, label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.addEventListener("click", onClick);
    parent.append(button);
    return button;
  }
  function showQuote(i) {
    quoteIndex = (i + quotes.length) % quotes.length;
    const [message, author] = quotes[quoteIndex];
    const credit = document.createElement("small");
    credit.textContent = "— " + author;
    quoteText.replaceChildren(document.createTextNode("“" + message + "”"), credit);
    quoteDots.forEach((dot, j) => {
      dot.textContent = j === quoteIndex ? "●" : "○";
      dot.setAttribute("aria-pressed", String(j === quoteIndex));
    });
  }
  el("quote-prev").addEventListener("click", () => showQuote(quoteIndex - 1));
  el("quote-next").addEventListener("click", () => showQuote(quoteIndex + 1));
  if (!reduceMotion) setInterval(() => {
    if (!quote.matches(":hover") && !quote.contains(document.activeElement) && !document.hidden) showQuote(quoteIndex + 1);
  }, 5000);
  showQuote(0);

  const collections = [
    ["Small Rituals", "Tableware for slower mornings.", "tableware"],
    ["Quiet Botanicals", "Dried stems and delicate arrangements.", "botanicals"],
    ["Glow & Scent", "Warm candlelight and bright citrus scent.", "candles"]
  ];
  const collectionDots = collections.map(([name], i) => makeDot(el("collection-dots"), name, () => showCollection(i)));
  function showCollection(i) {
    const [name, description, category] = collections[i];
    el("collection-name").textContent = name;
    el("collection-description").textContent = description;
    el("collection-link").href = "shop.html?cat=" + category;
    collectionDots.forEach((dot, j) => {
      dot.textContent = i === j ? "●" : "○";
      dot.setAttribute("aria-pressed", String(i === j));
    });
  }
  showCollection(0);

  const oranges = [["Valencia Orange", "#ec8c29", 1], ["Blood Orange", "#c95d39", 0.85], ["Navel Orange", "#ff9b31", 1.08]];
  let fresh = 0;
  function showFresh(i) {
    fresh = (i + oranges.length) % oranges.length;
    const [name, colour, size] = oranges[fresh];
    const orange = document.querySelector(".big-orange");
    orange.style.background = colour;
    orange.style.transform = "scale(" + size + ")";
    el("fresh-name").textContent = name;
  }
  el("fresh-prev").addEventListener("click", () => showFresh(fresh - 1));
  el("fresh-next").addEventListener("click", () => showFresh(fresh + 1));
  showFresh(0);

  const counterObserver = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    counterObserver.unobserve(target);
    const end = Number(target.dataset.target);
    const suffix = target.dataset.suffix || "";
    const start = performance.now();
    function tick(time) {
      const progress = reduceMotion ? 1 : Math.min((time - start) / 900, 1);
      target.textContent = Math.round(end * progress).toLocaleString("en") + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }));
  document.querySelectorAll("[data-target]").forEach((node) => counterObserver.observe(node));
  if (!reduceMotion) {
    const revealObserver = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add("home-reveal");
      revealObserver.unobserve(target);
    }), { threshold: 0.12 });
    document.querySelectorAll(".benefits, .feature-grid, .journal-grid").forEach((node) => revealObserver.observe(node));
  }

  const journal = el("journal-toggle");
  journal.addEventListener("click", () => {
    const open = el("journal-extra").hidden;
    el("journal-extra").hidden = !open;
    journal.setAttribute("aria-expanded", String(open));
    journal.textContent = open ? "Show less" : "Read the journal";
    el("reading-time").textContent = open ? "07 MIN" : "05 MIN";
  });

  document.querySelectorAll("[data-home-add]").forEach((button) => button.addEventListener("click", () => {
    addToBag(button.dataset.homeAdd);
  }));

  const form = el("newsletter-form");
  const emailInput = el("email");
  const message = document.querySelector(".form-message");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = emailInput.value.trim().toLowerCase();
    emailInput.setAttribute("aria-invalid", "false");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      emailInput.setAttribute("aria-invalid", "true");
      message.textContent = "Enter a valid email address.";
      form.classList.remove("shake");
      requestAnimationFrame(() => requestAnimationFrame(() => form.classList.add("shake")));
      emailInput.focus();
      return;
    }
    let list = [];
    try {
      const saved = JSON.parse(localStorage.getItem("citra-newsletter") || "[]");
      if (Array.isArray(saved)) list = saved;
    } catch { /* Start with an empty list if saved data is invalid. */ }
    if (list.includes(email)) {
      message.textContent = "You are already on the list.";
      return;
    }
    list.push(email);
    localStorage.setItem("citra-newsletter", JSON.stringify(list));
    message.textContent = "Welcome to the Citra Letter!";
    form.reset();
  });
})();
