const nav = document.querySelector(".primary-nav");
const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector("#site-menu");
const yearEl = document.querySelector("#year");

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  menu?.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

const header = document.querySelector(".site-header");
const observer = new IntersectionObserver(
  ([entry]) => {
    header?.classList.toggle("is-stuck", !entry.isIntersecting);
  },
  { threshold: 0 }
);

const hero = document.querySelector(".hero");
if (hero) {
  observer.observe(hero);
}
