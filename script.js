
// ================= THEME TOGGLE (WITH SAVE) =================

const root = document.documentElement;
const themeBtn = document.getElementById("theme-toggle");

themeBtn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
});


// ================= MOBILE MENU =================

const menu = document.getElementById("nav-menu");
const menuBtn = document.getElementById("menu-toggle");

function setMenu(open) {
    menu.classList.toggle("show", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("show")));

// Close menu after clicking a link
menu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
});


// ================= HEADER BORDER + ACTIVE LINK =================

const header = document.querySelector(".site-header");
window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 8);
}, { passive: true });

const navLinks = menu.querySelectorAll("a");
const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
            link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
    });
}, { rootMargin: "-45% 0px -50% 0px" });

document.querySelectorAll("main section[id]").forEach(s => sectionObserver.observe(s));


// ================= REVEAL ON SCROLL =================

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));


// ================= PROJECT FILTER =================

const filters = document.querySelectorAll(".filter");
const projects = document.querySelectorAll(".project");

filters.forEach(btn => {
    btn.addEventListener("click", () => {
        const type = btn.dataset.filter;

        filters.forEach(b => {
            b.classList.toggle("is-active", b === btn);
            b.setAttribute("aria-pressed", b === btn);
        });

        projects.forEach(p => {
            p.hidden = type !== "all" && p.dataset.type !== type;
        });
    });
});


// ================= LIGHTBOX SYSTEM =================

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");

let images = [];
let currentIndex = 0;
let lastFocused = null;

// Open the project's full gallery at the clicked image
document.querySelectorAll(".project-media button").forEach(btn => {
    btn.addEventListener("click", () => {
        const project = btn.closest(".project");
        images = Array.from(project.querySelectorAll(".project-gallery img"));
        if (images.length === 0) return;

        currentIndex = Math.min(Number(btn.dataset.index) || 0, images.length - 1);
        lastFocused = btn;
        lightbox.hidden = false;
        document.body.style.overflow = "hidden";
        updateImage();
        lightbox.querySelector(".lb-close").focus();
    });
});

function updateImage() {
    const img = images[currentIndex];
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = `${img.alt} — ${currentIndex + 1} / ${images.length}`;
}

function step(dir) {
    currentIndex = (currentIndex + dir + images.length) % images.length;
    updateImage();
}

function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused) lastFocused.focus();
}

lightbox.querySelector(".lb-next").addEventListener("click", () => step(1));
lightbox.querySelector(".lb-prev").addEventListener("click", () => step(-1));
lightbox.querySelector(".lb-close").addEventListener("click", closeLightbox);

// Click outside the image to close
lightbox.addEventListener("click", e => {
    if (e.target === lightbox) closeLightbox();
});

// Keyboard: Esc to close, arrows to navigate
document.addEventListener("keydown", e => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
});
