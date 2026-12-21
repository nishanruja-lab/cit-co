const products = [
  [
    "amber-bud-vase",
    "Amber Bud Vase",
    48,
    "vases",
    4.9,
    "Studio Pick",
    "Hand-glazed stoneware, 14 cm. Perfect for a single stem or dried grass.",
    "14 cm",
    "Stoneware"
  ],
  [
    "mist-vase",
    "Chalk Moon Vase",
    64,
    "vases",
    4.8,
    "Bestseller",
    "A round, chalky white vessel with a matte glaze for olive branches.",
    "22 cm",
    "Stoneware"
  ],
  [
    "peach-vase",
    "Peach Column Vase",
    42,
    "vases",
    4.6,
    "",
    "Tall and slender in soft peach clay. Lovely in pairs on a shelf.",
    "21 cm",
    "Clay"
  ],
  [
    "citrus-bowl",
    "Citrus Fruit Bowl",
    56,
    "tableware",
    4.9,
    "New",
    "A wide, deep bowl for piles of seasonal fruit.",
    "26 cm",
    "Stoneware"
  ],
  [
    "ritual-cup",
    "Morning Cup",
    18,
    "tableware",
    4.7,
    "",
    "Holds 300 ml of tea or coffee, with a glazed interior.",
    "300 ml",
    "Ceramic"
  ],
  [
    "trinket-dish",
    "Trinket Dish",
    14,
    "tableware",
    4.5,
    "",
    "A little dish for rings, keys or something sweet.",
    "12 cm",
    "Ceramic"
  ],
  [
    "glow-candle",
    "Golden Hour Candle",
    24,
    "candles",
    4.8,
    "Bestseller",
    "Soy wax scented with neroli, bergamot and warm amber.",
    "8 cm",
    "Soy wax"
  ],
  [
    "citrus-candle",
    "Orange Peel Tin",
    16,
    "candles",
    4.4,
    "",
    "A travel candle scented like freshly peeled orange.",
    "6 cm",
    "Soy wax"
  ],
  [
    "dried-stems",
    "Dried Pampas Bundle",
    32,
    "botanicals",
    4.6,
    "",
    "Soft dried stems with warm golden tones.",
    "40 cm",
    "Dried grass"
  ],
  [
    "still-bouquet",
    "Olive Stem Bunch",
    28,
    "botanicals",
    4.7,
    "New",
    "Preserved olive branches with silvery green leaves.",
    "35 cm",
    "Olive stems"
  ],
  [
    "sand-plate",
    "Dried Citrus Garland",
    19,
    "botanicals",
    4.5,
    "",
    "Slow-dried orange slices strung on cotton twine.",
    "60 cm",
    "Dried citrus"
  ],
  [
    "morning-set",
    "Morning Set",
    96,
    "sets",
    5,
    "Save 15%",
    "Two cups, a trinket dish and a candle for slow mornings.",
    "4 pieces",
    "Ceramic and wax"
  ]
].map(([id, name, price, category, rating, badge, description, size, material]) =>
  ({ id, name, price, category, rating, badge, description, size, material, image: "images/" + id + ".svg" }));

const $ = (id) => document.getElementById(id);
const money = (amount) => new Intl.NumberFormat("en-US", {style:"currency", currency:"USD", maximumFractionDigits:2, minimumFractionDigits:0}).format(amount);
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
let bag = read("citra-bag", {});
const wishlist = new Set(read("citra-wishlist", []));
document.querySelectorAll("[data-year]").forEach((el) => el.textContent = new Date().getFullYear());

// Shared menu and back-to-top button
const menuToggle = $("menu-toggle");
const sharedNav = $("home-nav");
function setMenu(open) {
  sharedNav.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", open);
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuToggle.textContent = open ? "×" : "☰";
}
menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
sharedNav.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") setMenu(false); });
const backTop = $("back-to-top");
function updateBackTop() { backTop.hidden = window.scrollY < 400; }
window.addEventListener("scroll", updateBackTop, { passive: true });
backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
updateBackTop();

const toast = document.createElement("p");
toast.className = "site-toast";
toast.setAttribute("role", "status");
toast.hidden = true;
document.body.append(toast);
let toastTimer;
function announce(text) {
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2400);
}

// Shared shopping bag
const drawer = document.createElement("dialog");
drawer.className = "bag-drawer";
drawer.setAttribute("aria-labelledby", "bag-title");
drawer.innerHTML = `<div class="bag-head"><h2 id="bag-title">Your bag <span id="drawer-count"></span></h2><form method="dialog"><button aria-label="Close bag">×</button></form></div><div class="bag-progress"><p id="shipping-text"></p><progress id="shipping" max="80" value="0"></progress></div><div id="bag-items"></div><div class="bag-bottom"><p id="subtotal"></p><button class="button" type="button" id="checkout">Checkout</button><form method="dialog"><button class="continue-button">Continue shopping</button></form><p id="bag-status" aria-live="polite"></p></div>`;
document.body.append(drawer);
const bagButtons = document.querySelectorAll("[data-bag], .header-actions .bag");
function addToBag(id, quantity = 1) {
  const product = products.find((item) => item.id === id);
  if (!product) return;
  bag[id] = (Number(bag[id]) || 0) + quantity;
  save("citra-bag", bag);
  renderBag();
  announce(product.name + " added to your bag.");
}
function renderBag() {
  const items = products.filter((product) => Number(bag[product.id]) > 0);
  const count = items.reduce((sum, p) => sum + Number(bag[p.id]), 0);
  const total = items.reduce((sum, p) => sum + p.price * Number(bag[p.id]), 0);
  bagButtons.forEach((button) => { button.textContent = "Bag (" + count + ")"; });
  $("drawer-count").textContent = "(" + count + ")";
  $("bag-items").innerHTML = items.map((p) => `<article class="bag-row">
    <img src="${p.image}" alt="" width="90" height="56">
    <div><h3>${p.name}</h3><span>${p.category}</span>
      <div class="bag-quantity"><button type="button" data-change="-1" data-id="${p.id}" aria-label="Decrease quantity">−</button><span>${Number(bag[p.id])}</span><button type="button" data-change="1" data-id="${p.id}" aria-label="Increase quantity">+</button><button type="button" data-change="0" data-id="${p.id}">Remove</button></div>
    </div><strong>${money(p.price * Number(bag[p.id]))}</strong>
  </article>`).join("") || "<p>Your bag is empty.</p>";
  $("subtotal").innerHTML = "<span>Subtotal</span><strong>" + money(total) + "</strong>";
  $("shipping").value = Math.min(total, 80);
  $("shipping-text").textContent = total >= 80 ? "Free shipping unlocked!" : money(80 - total) + " to free shipping";
  $("checkout").disabled = !count;
}
bagButtons.forEach((button) => button.addEventListener("click", (event) => {
  event.preventDefault();
  $("bag-status").textContent = "";
  drawer.showModal();
}));
$("bag-items").addEventListener("click", (event) => {
  const button = event.target.closest("[data-change]");
  if (!button) return;
  const { id, change } = button.dataset;
  const quantity = Number(bag[id]) + Number(change);
  if (change === "0" || quantity < 1) delete bag[id];
  else bag[id] = quantity;
  save("citra-bag", bag);
  renderBag();
  $("bag-status").textContent = "Bag updated.";
});
$("checkout").addEventListener("click", () => {
  bag = {};
  save("citra-bag", bag);
  renderBag();
  $("bag-status").textContent = "Demo order placed: CITRA-" + Date.now().toString().slice(-6);
});
function closeOnBackdrop(dialog) {
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}
closeOnBackdrop(drawer);
renderBag();
window.addEventListener("pageshow", () => { bag = read("citra-bag", {}); renderBag(); });

// Shop: render the array, then filter or open a product
if ($("product-list")) {
  const params = new URLSearchParams(location.search);
  const categories = ["all", ...new Set(products.map((p) => p.category))];
  let category = categories.includes(params.get("cat")) ? params.get("cat") : "all";
  const modal = $("quick-view");
  closeOnBackdrop(modal);
  function toggleWish(id) {
    if (wishlist.has(id)) wishlist.delete(id); else wishlist.add(id);
    save("citra-wishlist", [...wishlist]);
    renderShop();
  }
  function renderShop() {
    const query = $("search").value.trim().toLowerCase();
    const max = Number($("max-price").value);
    $("price-label").textContent = money(max);
    $("categories").innerHTML = categories.map((name) => {
      const count = name === "all" ? products.length : products.filter((p) => p.category === name).length;
      return '<button type="button" class="rounded border px-2 py-1 capitalize" data-cat="' + name + '" aria-pressed="' + (category === name) + '">' + name + " (" + count + ")</button>";
    }).join("");
    const shown = products.filter((p) => (category === "all" || p.category === category)
      && p.name.toLowerCase().includes(query) && p.price <= max && (!$("wishlist-only").checked || wishlist.has(p.id)));
    const sorters = { price: (a, b) => a.price - b.price, rating: (a, b) => b.rating - a.rating, name: (a, b) => a.name.localeCompare(b.name) };
    const sort = sorters[$("sort").value];
    if (sort) shown.sort(sort);
    $("result-count").textContent = shown.length + " of " + products.length + " pieces";
    if ($("wishlist-count")) $("wishlist-count").textContent = "(" + wishlist.size + ")";
    $("product-list").innerHTML = shown.map((p) => {
      const i = query ? p.name.toLowerCase().indexOf(query) : -1;
      const title = i < 0 ? p.name : p.name.slice(0, i) + "<mark>" + p.name.slice(i, i + query.length) + "</mark>" + p.name.slice(i + query.length);
      return `<article class="catalog-card">
        <div class="catalog-picture"><img src="${p.image}" alt="" width="360" height="206"></div>
        ${p.badge ? '<span class="catalog-badge">' + p.badge + '</span>' : ""}
        <button type="button" class="wish-button" data-action="wish" aria-label="Wishlist: ${p.name}" aria-pressed="${wishlist.has(p.id)}" data-id="${p.id}">${wishlist.has(p.id) ? "♥" : "♡"}</button>
        <div class="catalog-body">
          <p class="catalog-meta"><span>${p.category}</span><span>★ ${p.rating.toFixed(1)}</span></p>
          <h2>${title}</h2><p class="catalog-desc">${p.description}</p>
          <div class="catalog-actions"><strong>${money(p.price)}</strong>
            <button type="button" data-action="view" data-id="${p.id}">View</button>
            <button type="button" class="button" data-action="add" data-id="${p.id}">Add</button>
          </div>
        </div>
      </article>`;
    }).join("") || '<p>No products found. <button type="button" data-action="clear">Clear filters</button></p>';
  }
  function quickView(p) {
    $("quick-content").innerHTML = `<div class="quick-picture"><img src="${p.image}" alt="" width="360" height="206"></div>
    <div class="quick-details"><p class="catalog-meta"><span>${p.category}</span><span>★ ${p.rating.toFixed(1)}</span></p>
      <h2 id="quick-title">${p.name}</h2><p class="quick-price">${money(p.price)}</p>
      <p>${p.description}</p><dl><div><dt>Size</dt><dd>${p.size}</dd></div><div><dt>Material</dt><dd>${p.material}</dd></div></dl>
      <div class="quick-controls"><div class="quantity-stepper"><button type="button" id="qty-down" aria-label="Decrease quantity">−</button><output id="quick-qty">1</output><button type="button" id="qty-up" aria-label="Increase quantity">+</button></div>
      <button type="button" class="button" id="quick-add"></button><button type="button" id="quick-wish" aria-label="Toggle wishlist"></button></div>
    </div>`;
    let quantity = 1;
    function update() {
      $("quick-qty").textContent = quantity;
      $("quick-add").textContent = "Add · " + money(p.price * quantity);
      $("quick-wish").textContent = wishlist.has(p.id) ? "♥" : "♡";
      $("quick-wish").setAttribute("aria-pressed", wishlist.has(p.id));
    }
    $("qty-down").addEventListener("click", () => { quantity = Math.max(1, quantity - 1); update(); });
    $("qty-up").addEventListener("click", () => { quantity += 1; update(); });
    $("quick-wish").addEventListener("click", () => { toggleWish(p.id); update(); });
    $("quick-add").addEventListener("click", () => { addToBag(p.id, quantity); modal.close(); });
    update();
    modal.showModal();
  }
  for (const id of ["search", "max-price"]) $(id).addEventListener("input", renderShop);
  for (const id of ["sort", "wishlist-only"]) $(id).addEventListener("change", renderShop);
  $("categories").addEventListener("click", (event) => {
    const button = event.target.closest("[data-cat]");
    if (button) { category = button.dataset.cat; renderShop(); }
  });
  $("product-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const p = products.find((product) => product.id === button.dataset.id);
    if (button.dataset.action === "add" && p) addToBag(p.id);
    if (button.dataset.action === "wish" && p) toggleWish(p.id);
    if (button.dataset.action === "view" && p) quickView(p);
    if (button.dataset.action === "clear") {
      category = "all";
      $("search").value = "";
      $("sort").value = "featured";
      $("max-price").value = 100;
      $("wishlist-only").checked = false;
      renderShop();
    }
  });
  renderShop();
  const requested = products.find((p) => p.id === params.get("product"));
  if (requested) quickView(requested);
}

// Studio: Colombo hours, field validation, bookings and FAQ
if ($("booking-form")) {
  const form = $("booking-form");
  const field = (name) => form.elements.namedItem(name);
  const prices = { tour: 0, pottery: 90, styling: 35 };
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const totalFor = (experience, guests) => Object.hasOwn(prices, experience) ? prices[experience] : 0;
  const openDays = [0, 4, 5, 6];
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Colombo" }));
  const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
  const minutes = now.getHours() * 60 + now.getMinutes();
  const isOpen = openDays.includes(now.getDay()) && minutes >= 600 && minutes < 1080;
  const nextOffset = Array.from({ length: 8 }, (_, i) => i).find((i) =>
    openDays.includes((now.getDay() + i) % 7) && (i > 0 || minutes < 600));
  const nextLabel = nextOffset === 0 ? "today" : days[(now.getDay() + nextOffset) % 7];
  $("studio-status").textContent = isOpen ? "● Open now" : "● Closed";
  $("studio-status").classList.toggle("open", isOpen);
  $("hours").innerHTML = '<li class="next-hours">' + (isOpen ? (minutes >= 1050 ? "Closing soon at 6 PM" : "Closes at 6 PM") : "Opens " + nextLabel + " at 10 AM") + '</li>' +
    [1, 2, 3, 4, 5, 6, 0].map((i) => '<li><span>' + days[i] + (i === now.getDay() ? ' <b>Today</b>' : '') + '</span><span>' + (openDays.includes(i) ? '10 AM–6 PM' : 'Closed') + '</span></li>').join("");
  let bookings = read("citra-bookings", []);
  field("date").min = today;
  function updateForm() {
    $("booking-total").textContent = money(totalFor(field("experience").value, Number(field("guests").value)));
    $("message-count").textContent = field("message").value.length + "/300";
    for (const option of field("time").options) {
      const [hours, mins] = option.value.split(":").map(Number);
      option.disabled = Boolean(option.value) && field("date").value === today && hours * 60 + mins <= minutes;
      if (option.disabled && option.selected) field("time").value = "";
    }
  }
  function renderBookings() {
    const list = $("bookings");
    list.replaceChildren();
    $("bookings-count").textContent = bookings.length;
    if (!bookings.length) { list.textContent = "No saved bookings yet."; return; }
    [...bookings].sort((a, b) => a.date.localeCompare(b.date)).forEach((booking) => {
      const item = document.createElement("li");
      item.className = "booking-ticket";
      const content = document.createElement("p");
      const title = document.createElement("strong");
      title.textContent = booking.label;
      const price = document.createElement("b");
      price.textContent = money(booking.total);
      const formatted = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" })
        .format(new Date(booking.date + "T12:00"));
      content.textContent = formatted + " · " + booking.time + (booking.guests ? " · " + booking.guests + " guest(s)" : "");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "underline";
      button.textContent = "Cancel booking";
      button.addEventListener("click", () => {
        bookings = bookings.filter((b) => b.date !== booking.date);
        save("citra-bookings", bookings);
        renderBookings();
      });
      item.append(title, price, content, button);
      list.append(item);
    });
  }
  function showError(name, message) {
    const input = field(name);
    const error = document.createElement("span");
    error.className = "booking-error block text-red-700";
    error.id = "error-" + name;
    error.textContent = message;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", error.id);
    input.classList.add("border-red-600");
    input.after(error);
  }
  document.querySelectorAll("[data-experience]").forEach((button) => button.addEventListener("click", () => {
    field("experience").value = button.dataset.experience;
    if (button.dataset.experience === "pottery") field("guests").value = 2;
    updateForm();
    $("booking").scrollIntoView({ behavior: "smooth" });
  }));
  field("experience").addEventListener("change", () => {
    if (field("experience").value === "pottery") field("guests").value = 2;
    updateForm();
  });
  form.addEventListener("input", updateForm);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    form.querySelectorAll(".booking-error").forEach((el) => el.remove());
    form.querySelectorAll("[aria-invalid]").forEach((el) => {
      el.removeAttribute("aria-invalid");
      el.removeAttribute("aria-describedby");
      el.classList.remove("border-red-600");
    });
    $("booking-feedback").textContent = "";
    const values = Object.fromEntries(new FormData(form));
    const guests = Number(values.guests);
    const chosen = new Date(values.date + "T12:00");
    if (!/^[\p{L}\p{M} .'-]+$/u.test(values.name.trim()) || (values.name.match(/\p{L}/gu) || []).length < 2) showError("name", "Enter at least two letters.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) showError("email", "Enter a valid email address.");
    if (values.phone.trim() && !/^\d{9,15}$/.test(values.phone.replace(/[+\s()-]/g, ""))) showError("phone", "Use 9 to 15 digits.");
    if (!Object.hasOwn(prices, values.experience)) showError("experience", "Select an experience.");
    if (!Number.isInteger(guests) || guests < 1 || guests > 6 || (values.experience === "pottery" && guests !== 2)) showError("guests", "Use 1–6 guests, exactly 2 for pottery.");
    if (!values.date || values.date < today || !openDays.includes(chosen.getDay())) showError("date", "Choose today or later, Thursday to Sunday.");
    else if (bookings.some((booking) => booking.date === values.date)) showError("date", "You already have a booking on that date.");
    if (!values.time || field("time").selectedOptions[0]?.disabled) showError("time", "Choose an available time.");
    if (form.querySelector(".booking-error")) {
      $("booking-feedback").textContent = "Please fix the highlighted fields.";
      announce("Please fix the highlighted fields.");
      form.querySelector("[aria-invalid]").focus(); return;
    }
    const label = field("experience").selectedOptions[0].textContent.split(" (")[0];
    bookings.push({ date: values.date, time: values.time, label, guests, total: totalFor(values.experience, guests) });
    save("citra-bookings", bookings);
    renderBookings();
    form.reset();
    updateForm();
    $("booking-feedback").textContent = "Booking saved on this browser.";
    announce("Booking saved.");
  });
  const questions = [...$("faq").querySelectorAll("details")];
  const faqButton = $("faq-toggle");
  questions.forEach((question) => question.querySelector("summary").addEventListener("click", (event) => {
    event.preventDefault();
    const open = !question.open;
    questions.forEach((item) => { item.open = item === question && open; });
    faqButton.textContent = "Open all";
  }));
  faqButton.addEventListener("click", () => {
    const open = !questions.every((question) => question.open);
    questions.forEach((question) => { question.open = open; });
    faqButton.textContent = open ? "Close all" : "Open all";
  });
  updateForm();
  renderBookings();
}
