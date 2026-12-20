// === Språkbytte (NO/EN) ===
const langBtn = document.getElementById("lang-toggle");

function setLang(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-no]").forEach(el => {
    el.textContent = el.dataset[lang];
  });
  langBtn.textContent = lang === "no" ? "EN" : "NO";
  localStorage.setItem("lang", lang);
  document.dispatchEvent(new CustomEvent("langchange"));
}

langBtn.addEventListener("click", () => {
  setLang(document.documentElement.lang === "no" ? "en" : "no");
});

if (localStorage.getItem("lang") === "en") setLang("en");

// === Årstall i footer ===
document.getElementById("year").textContent = new Date().getFullYear();

// === Bilde som følger musa over prosjektlista ===
const preview = document.querySelector(".preview");
let px = 0, py = 0, tx = 0, ty = 0, raf = null;

function follow() {
  px += (tx - px) * 0.18;
  py += (ty - py) * 0.18;
  preview.style.transform = `translate(${px + 24}px, ${py - 100}px) rotate(${(tx - px) * 0.04}deg)`;
  raf = requestAnimationFrame(follow);
}

document.querySelectorAll(".project").forEach(item => {
  item.addEventListener("mouseenter", e => {
    preview.src = item.dataset.img;
    tx = px = e.clientX;
    ty = py = e.clientY;
    preview.classList.add("on");
    if (!raf) follow();
  });
  item.addEventListener("mousemove", e => {
    tx = e.clientX;
    ty = e.clientY;
  });
  item.addEventListener("mouseleave", () => {
    preview.classList.remove("on");
    cancelAnimationFrame(raf);
    raf = null;
  });
});
