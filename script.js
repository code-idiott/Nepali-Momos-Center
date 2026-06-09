const body = document.body;
const header = document.getElementById("siteHeader");
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const backToTop = document.getElementById("backToTop");
const openStatus = document.getElementById("openStatus");
const loader = document.getElementById("pageLoader");
const lightbox = document.getElementById("lightbox");

function hideLoader() {
  if (!loader) return;
  window.setTimeout(() => loader.classList.add("hidden"), 650);
}

window.addEventListener("load", hideLoader);
window.setTimeout(hideLoader, 1600);

function setNavOpen(isOpen) {
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  navMenu.classList.toggle("open", isOpen);
  body.classList.toggle("nav-open", isOpen);
}

navToggle?.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  setNavOpen(!isOpen);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => setNavOpen(false));
});

function updateHeaderState() {
  const scrolled = window.scrollY > 24;
  header.classList.toggle("scrolled", scrolled);
  backToTop.classList.toggle("visible", window.scrollY > 520);
}

window.addEventListener("scroll", updateHeaderState, { passive: true });
updateHeaderState();

backToTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function getKolkataMinutes() {
  // Shop timing is based on India time, regardless of visitor device locale.
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date());

  const hour = Number(parts.find((part) => part.type === "hour")?.value || 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value || 0);
  return hour * 60 + minute;
}

function updateOpenStatus() {
  if (!openStatus) return;
  const minutes = getKolkataMinutes();
  const isOpen = minutes >= 3 * 60 && minutes < 10 * 60;
  openStatus.textContent = isOpen ? "Open Now" : "Closed Now";
  openStatus.classList.toggle("closed", !isOpen);
}

updateOpenStatus();
window.setInterval(updateOpenStatus, 60 * 1000);

const revealObserver = new IntersectionObserver(
  // One-time reveal keeps motion lightweight and avoids repeated work on scroll.
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const activeLink = navLinks.find((link) => link.getAttribute("href") === `#${entry.target.id}`);
      if (!activeLink) return;
      navLinks.forEach((link) => link.classList.remove("active"));
      activeLink.classList.add("active");
    });
  },
  { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
);

["home", "about", "menu", "gallery", "reviews", "location", "contact"].forEach((id) => {
  const section = document.getElementById(id);
  if (section) sectionObserver.observe(section);
});

function formatCounter(value, label) {
  if (label.includes("Plates") || label.includes("Customers")) return `${value}+`;
  if (label.includes("Vegetarian")) return `${value}%`;
  if (label.includes("Rating")) return `${value}/5`;
  return String(value);
}

function animateCounter(counter) {
  // Animated counters run once when their card enters the viewport.
  const target = Number(counter.dataset.counter || 0);
  const label = counter.nextElementSibling?.textContent || "";
  const duration = 1200;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(target * eased);
    counter.textContent = formatCounter(current, label);
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.5 }
);

document.querySelectorAll("[data-counter]").forEach((counter) => counterObserver.observe(counter));

const filterButtons = Array.from(document.querySelectorAll(".filter-button"));
const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");

    galleryItems.forEach((item) => {
      const shouldShow = filter === "all" || item.dataset.category === filter;
      item.classList.toggle("is-hidden", !shouldShow);
    });
  });
});

let lastFocusedGalleryItem = null;

function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
  body.classList.remove("lightbox-open");
  lastFocusedGalleryItem?.focus();
}

galleryItems.forEach((item) => {
  item.addEventListener("click", () => {
    const image = item.querySelector("img");
    const preview = lightbox.querySelector("img");
    const caption = lightbox.querySelector("p");
    lastFocusedGalleryItem = item;

    preview.src = image.src;
    preview.alt = image.alt;
    caption.textContent = item.dataset.caption || image.alt;
    lightbox.hidden = false;
    body.classList.add("lightbox-open");
    lightbox.querySelector(".lightbox__close").focus();
  });
});

lightbox?.querySelector(".lightbox__close")?.addEventListener("click", closeLightbox);

lightbox?.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setNavOpen(false);
    closeLightbox();
  }
});

document.querySelectorAll(".btn, .filter-button").forEach((control) => {
  control.addEventListener("click", (event) => {
    const rect = control.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    control.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  });
});
