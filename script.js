// script.js — nav highlight, image fallback, fade/reveal observers, side-nav show logic
document.addEventListener("DOMContentLoaded", () => {
  /* 1) Active nav link */
  try {
    const links = Array.from(document.querySelectorAll("nav a"));
    const path = window.location.pathname || "";
    const current = path.substring(path.lastIndexOf("/") + 1) || "index.html";
    links.forEach((a) => {
      const href = a.getAttribute("href") || "";
      const hrefLast = href.substring(href.lastIndexOf("/") + 1) || href;
      if (hrefLast === current) a.classList.add("active");
      else a.classList.remove("active");
    });
  } catch (e) {
    console.warn("nav highlight failed", e);
  }

  /* 2) Image error fallback */
  const placeholderSVG =
    `data:image/svg+xml;utf8,` +
    encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='900' height='540' viewBox='0 0 900 540'>
         <rect width='100%' height='100%' fill='#0b1220'/>
         <text x='50%' y='52%' fill='#9ca3af' font-size='22' font-family='Arial, Helvetica, sans-serif' text-anchor='middle' dominant-baseline='middle'>
           Image not available
         </text>
       </svg>`
    );

  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (!img.dataset.fallbackSet) {
        img.dataset.fallbackSet = "1";
        img.src = placeholderSVG;
        img.alt = img.alt || "Image not available";
        img.style.objectFit = "contain";
      }
    });
    if (img.complete && img.naturalWidth === 0) {
      img.dispatchEvent(new Event("error"));
    }
  });

  /* 3) Classic fade-in support (existing) */
  const oldFaders = document.querySelectorAll(".fade-in");
  if (oldFaders.length) {
    const appearOptions = { threshold: 0.2 };
    const appearOnScroll = new IntersectionObserver((entries, ob) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        ob.unobserve(entry.target);
      });
    }, appearOptions);
    oldFaders.forEach(el => appearOnScroll.observe(el));
  }

  /* 4) New reveal system: stronger motions deeper down */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    const io = new IntersectionObserver((entries, ob) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");   // CSS transitions fire
        ob.unobserve(entry.target);
      });
    }, { threshold: 0.18 });
    reveals.forEach(el => io.observe(el));
  }

  /* 5) Side nav visibility: index shows after overview enters; other pages always visible in HTML */
  const sidenav = document.getElementById("sidenav");
  const overview = document.getElementById("overview");
  if (sidenav) {
    if (overview) {
      const checkOverview = () => {
        const rect = overview.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          sidenav.classList.add("visible");
        } else {
          sidenav.classList.remove("visible");
        }
      };
      checkOverview();
      window.addEventListener("scroll", checkOverview);
      window.addEventListener("resize", checkOverview);
    } else {
      sidenav.classList.add("visible");
    }
  }

  /* 6) Optional header slide-in on index (kept for continuity) */
  const header = document.getElementById("main-header");
  if (header) {
    const checkHeader = () => {
      if (window.scrollY > window.innerHeight * 0.6) {
        header.classList.add("show-header");
      } else {
        header.classList.remove("show-header");
      }
    };
    checkHeader();
    window.addEventListener("scroll", checkHeader);
  }
});
