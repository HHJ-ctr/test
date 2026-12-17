const dishes = [
  {
    id: "pizza",
    name: "玛格丽特披萨",
    italian: "Pizza Margherita",
    category: "披萨",
    price: 168,
    alt: "焦香的薄底披萨上铺着番茄酱、马苏里拉奶酪和新鲜罗勒",
    summary: "番茄、马苏里拉与新鲜罗勒，搭配薄脆饼底。",
    ingredients: ["小麦面粉", "番茄", "马苏里拉奶酪", "罗勒", "橄榄油"],
    description: "将发酵面团用手轻轻拉开，抹上番茄酱，再铺上马苏里拉奶酪。高温烘烤让饼边鼓起，留下斑驳的焦香。出炉后趁热点上罗勒和橄榄油，入口先是番茄的酸甜，随后是奶酪的柔滑。"
  },
  {
    id: "risotto",
    name: "蘑菇烩饭",
    italian: "Risotto ai Funghi",
    category: "烩饭",
    price: 58,
    alt: "白色浅盘中盛着蘑菇烩饭",
    summary: "米粒吸收蘑菇高汤，拌入黄油和帕尔马奶酪。",
    ingredients: ["意大利烩饭米", "蘑菇", "蘑菇高汤", "洋葱", "黄油", "帕尔马奶酪"],
    description: "蘑菇煎至边缘微焦，烩饭米与洋葱炒香后，分次加入热高汤，慢慢搅拌。米粒中心还留着一点嚼劲时离火，拌入黄油和帕尔马奶酪，让浓郁的菌香裹住每一粒米。"
  },
  {
    id: "tiramisu",
    name: "提拉米苏",
    italian: "Tiramisù",
    category: "甜点",
    price: 38,
    alt: "撒着可可粉的提拉米苏，切面露出手指饼干与奶酪夹层",
    summary: "浓缩咖啡浸润手指饼干，与马斯卡彭奶酪分层铺叠。",
    ingredients: ["马斯卡彭奶酪", "手指饼干", "浓缩咖啡", "鸡蛋", "糖", "可可粉"],
    description: "手指饼干快速蘸过浓缩咖啡，与打至轻盈的马斯卡彭奶酪糊交替铺叠。冷藏后筛上一层无糖可可粉。用勺子从上往下挖一口，可可的微苦、咖啡的醇香和奶酪的绵滑便融在一起。"
  }
];

const homeView = document.getElementById("home-view");
const detailView = document.getElementById("detail-view");
const menuSection = document.getElementById("menu");
const homeTitle = "橄榄树意式小馆 · Trattoria Oliva";
let activeDish = null;

function priceMarkup(price) {
  return '<span class="price"><small>¥</small>' + price + '</span>';
}

// All content rendered here comes from the fixed menu above.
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
  if (previousDish && hash !== "#home") {
    const card = document.getElementById("card-" + previousDish.id);
    card.focus({ preventScroll: true });
    card.scrollIntoView({ block: "nearest", behavior: "instant" });
  } else if (hash === "#menu") {
    document.getElementById("menu-title").focus({ preventScroll: true });
    menuSection.scrollIntoView({ behavior: initial ? "instant" : "auto" });
  } else if (!initial) {
    document.getElementById("hero-title").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }
}

document.getElementById("dish-list").innerHTML = dishes.map(dishCard).join("");
window.addEventListener("hashchange", () => renderRoute());
renderRoute(true);
