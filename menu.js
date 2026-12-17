const homeView = document.getElementById("home-view");
const detailView = document.getElementById("detail-view");
const menuSection = document.getElementById("menu");
const dishList = document.getElementById("dish-list");
const vegetarianFilter = /** @type {HTMLInputElement} */ (document.getElementById("vegetarian-filter"));
const homeTitle = "橄榄树意式小馆 · Trattoria Oliva";
let activeDish = null;

function priceMarkup(price) {
  return '<span class="price"><small>¥</small>' + price + '</span>';
}

// All content rendered here comes from the restaurant's fixed menu in dishes.js.
function dishCard(dish) {
  return `
    <a class="dish-card" id="card-${dish.id}" href="#dish-${dish.id}" aria-labelledby="label-${dish.id}" aria-describedby="summary-${dish.id}">
      <div class="photo-frame">
        <img src="assets/${dish.id}.webp" alt="${dish.alt}" width="1100" height="733">
        <span class="category">${dish.category}</span>
      </div>
      <div class="card-body">
        <h3 id="label-${dish.id}">${dish.name}</h3>
        <span class="italian-name" lang="it">${dish.italian}</span>
        <p class="card-summary" id="summary-${dish.id}">${dish.summary}</p>
        <div class="card-bottom">
          ${priceMarkup(dish.price)}
          <span class="detail-link">查看详情<span class="round-arrow"><svg class="icon" aria-hidden="true"><use href="#arrow"/></svg></span></span>
        </div>
      </div>
    </a>`;
}

function showDetail(dish) {
  document.getElementById("detail-card").innerHTML = `
    <img class="detail-photo" src="assets/${dish.id}.webp" alt="${dish.alt}">
    <div class="detail-copy">
      <span class="category">${dish.category}</span>
      <h1 id="dish-title" tabindex="-1">${dish.name}</h1>
      <p class="italian-name" lang="it">${dish.italian}</p>
      ${priceMarkup(dish.price)}
      <h2>主要食材</h2>
      <ul class="ingredients">${dish.ingredients.map(item => `<li>${item}</li>`).join("")}</ul>
      <h2>做法与口感</h2>
      <p class="description">${dish.description}</p>
    </div>`;
  document.title = dish.name + " · 橄榄树意式小馆";
}

function renderMenu() {
  const visibleDishes = vegetarianFilter.checked
    ? dishes.filter(dish => dish.vegetarianConfirmed === true)
    : dishes;
  dishList.innerHTML = visibleDishes.map(dishCard).join("");
  document.getElementById("dish-count").textContent = `共 ${visibleDishes.length} 道菜品`;
  document.getElementById("empty-menu").hidden = !vegetarianFilter.checked || visibleDishes.length > 0;
}

function renderRoute(initial = false) {
  const previousDish = activeDish;
  const hash = window.location.hash;
  activeDish = dishes.find(dish => hash === "#dish-" + dish.id);
  const menuSelected = Boolean(activeDish) || hash === "#menu";
  const currentNav = document.getElementById(menuSelected ? "nav-menu" : "nav-home");
  document.querySelector("nav [aria-current]")?.removeAttribute("aria-current");
  currentNav.setAttribute("aria-current", "location");
  homeView.hidden = Boolean(activeDish);
  detailView.hidden = !activeDish;

  if (activeDish) {
    showDetail(activeDish);
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("dish-title").focus({ preventScroll: true });
    return;
  }
  document.title = homeTitle;
  const previousCard = previousDish && document.getElementById("card-" + previousDish.id);
  if (previousCard && (hash !== "#home" || history.state?.menuCardId === previousCard.id)) {
    previousCard.focus({ preventScroll: true });
    previousCard.scrollIntoView({ block: "nearest", behavior: "instant" });
  } else if (hash === "#menu") {
    document.getElementById("menu-title").focus({ preventScroll: true });
    menuSection.scrollIntoView({ behavior: initial ? "instant" : "auto" });
  } else if (!initial) {
    document.getElementById("hero-title").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

// Back can return to a card on #home, which is also the target of the home links.
dishList.addEventListener("click", event => {
  const card = event.target instanceof Element && event.target.closest(".dish-card");
  if (card) {
    history.replaceState({ ...history.state, menuCardId: card.id }, "");
  }
});

vegetarianFilter.checked = false;
vegetarianFilter.addEventListener("change", renderMenu);
renderMenu();
document.getElementById("menu-filter").hidden = false;
window.addEventListener("hashchange", () => renderRoute());
renderRoute(true);
