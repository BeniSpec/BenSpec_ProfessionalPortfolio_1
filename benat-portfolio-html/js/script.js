/* ===========================
   BENAT PORTFOLIO — script.js
   =========================== */

/* Reveal on Scroll */
const revealElements = document.querySelectorAll(".reveal");

function revealOnScroll() {
    revealElements.forEach((el) => {
        const top = el.getBoundingClientRect().top;
        if (top < window.innerHeight - 100) {
            el.classList.add("active");
        }
    });
}

window.addEventListener("scroll", () => {
    revealOnScroll();
    document.getElementById("topBtn").style.display =
        window.scrollY > 400 ? "block" : "none";
});

revealOnScroll();

/* Back To Top */
document.getElementById("topBtn").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

/* Typewriter Effect — personalised to Benat */
const typingElement = document.getElementById("typing");

const words = [
    "Computer Science Student",
    "Data Science Fellow @ ALX",
    "Data-Driven Web Developer",
    "UI/UX Designer",
    "ML Enthusiast"
];

let wordIndex = 0;
let charIndex = 0;
let deleting = false;

function typeEffect() {
    const currentWord = words[wordIndex];

    if (!deleting) {
        typingElement.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
        if (charIndex === currentWord.length) {
            deleting = true;
            setTimeout(typeEffect, 1800);
            return;
        }
    } else {
        typingElement.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
        if (charIndex === 0) {
            deleting = false;
            wordIndex = (wordIndex + 1) % words.length;
        }
    }

    setTimeout(typeEffect, deleting ? 45 : 95);
}

typeEffect();

/* Contact Form */
function sendMessage() {
    const name  = document.getElementById("nameInput").value.trim();
    const email = document.getElementById("emailInput").value.trim();
    const msg   = document.getElementById("msgInput").value.trim();
    const out   = document.getElementById("formMessage");

    if (!name || !email || !msg) {
        out.innerHTML = "⚠️ Please fill in all fields.";
        out.style.color = "#f472b6";
        return;
    }

    out.innerHTML = "✅ Message sent! I'll get back to you soon, " + name + ".";
    out.style.color = "#34d399";

    document.getElementById("nameInput").value  = "";
    document.getElementById("emailInput").value = "";
    document.getElementById("msgInput").value   = "";
}

/* Active nav link highlight on scroll */
const sections = document.querySelectorAll("section[id]");
const navLinks  = document.querySelectorAll(".nav-link");

window.addEventListener("scroll", () => {
    let current = "";
    sections.forEach(sec => {
        if (window.scrollY >= sec.offsetTop - 80) current = sec.id;
    });
    navLinks.forEach(link => {
        link.style.color = "";
        if (link.getAttribute("href") === "#" + current) {
            link.style.color = "var(--purple-2)";
        }
    });
});
