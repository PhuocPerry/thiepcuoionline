// Ngày cưới - sửa ở đây
const NGAY_CUOI = new Date("2026-12-26T17:30:00");

const env = document.getElementById("envelope");
const intro = document.getElementById("intro");
const card = document.getElementById("card");

let daMo = false;
env.addEventListener("click", () => {
  if (daMo) return;
  daMo = true;
  disc.classList.remove("hidden");
  phatNhac();
  env.classList.add("s1");                                 // gỡ sáp, lật nắp
  setTimeout(() => env.classList.add("s1b"), 450);         // nắp lật qua nửa thì nằm ra sau
  setTimeout(() => env.classList.add("s2"), 850);          // rút thư lên
  setTimeout(() => env.classList.add("s3"), 1950);         // thư ra trước, phong bì rơi xuống
  setTimeout(() => intro.classList.add("fade"), 3300);
  setTimeout(() => {
    clearInterval(petalTimer);
    intro.classList.add("hidden");
    card.classList.remove("hidden");
    window.scrollTo(0, 0);
  }, 4100);
});

// Cánh hoa rơi nhẹ ở màn hình phong thư
const petals = document.getElementById("petals");
function roiCanhHoa() {
  const p = document.createElement("span");
  p.className = "petal";
  const dur = 7 + Math.random() * 6;
  p.style.left = Math.random() * 100 + "%";
  p.style.animationDuration = dur + "s";
  p.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
  p.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
  p.style.transform = `scale(${0.6 + Math.random() * 0.8})`;
  petals.appendChild(p);
  setTimeout(() => p.remove(), dur * 1000);
}
const petalTimer = setInterval(roiCanhHoa, 700);

function demNguoc() {
  let t = Math.max(0, NGAY_CUOI - new Date()) / 1000;
  const d = Math.floor(t / 86400); t %= 86400;
  const h = Math.floor(t / 3600); t %= 3600;
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  [["d", d], ["h", h], ["m", m], ["s", s]].forEach(([id, v]) =>
    document.getElementById(id).textContent = String(v).padStart(2, "0"));
}
demNguoc();
setInterval(demNguoc, 1000);

const lb = document.getElementById("lightbox");
document.querySelectorAll(".slider img").forEach(img =>
  img.addEventListener("click", () => { lb.querySelector("img").src = img.src; lb.classList.remove("hidden"); }));
lb.addEventListener("click", () => lb.classList.add("hidden"));

document.getElementById("rsvp").addEventListener("submit", e => {
  e.preventDefault();
  e.target.classList.add("hidden");
  document.getElementById("thanks").classList.remove("hidden");
});

// Đĩa nhạc: tự phát khi mở thư, bấm đĩa để bật/tắt
const disc = document.getElementById("disc");
const music = document.getElementById("music");
music.volume = 0.6;
function phatNhac() {
  disc.classList.add("playing");          // đĩa quay ngay khi mở thư
  music.play().catch(() => {});
}
disc.addEventListener("click", () => {
  if (music.paused) phatNhac();
  else { music.pause(); disc.classList.remove("playing"); }
});

// Hiện dần từng mục khi cuộn tới
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// Sao chép số tài khoản
document.querySelectorAll(".copy").forEach(b => b.addEventListener("click", () => {
  const stk = b.parentElement.querySelector(".stk").textContent;
  navigator.clipboard.writeText(stk).then(() => { b.textContent = "Đã sao chép ✓"; setTimeout(() => b.textContent = "Sao chép STK", 1800); });
}));

// Album lướt: vuốt, nút trái phải, chấm, tự chạy
const slider = document.getElementById("slider");
const slides = [...slider.querySelectorAll("img")];
const dotsBox = document.getElementById("dots");
slides.forEach((_, i) => { const d = document.createElement("i"); d.onclick = () => toiAnh(i); dotsBox.appendChild(d); });
let hienTai = 0;
function toiAnh(i) {
  hienTai = (i + slides.length) % slides.length;
  const im = slides[hienTai];
  slider.scrollTo({ left: im.offsetLeft - (slider.clientWidth - im.clientWidth) / 2, behavior: "smooth" });
}
function capNhat() {
  const mid = slider.scrollLeft + slider.clientWidth / 2;
  let best = 0, bd = 1e9;
  slides.forEach((im, i) => { const d = Math.abs(im.offsetLeft + im.clientWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
  hienTai = best;
  slides.forEach((im, i) => im.classList.toggle("act", i === best));
  [...dotsBox.children].forEach((d, i) => d.classList.toggle("act", i === best));
}
slider.addEventListener("scroll", () => requestAnimationFrame(capNhat));
let tuChay = setInterval(() => toiAnh(hienTai + 1), 3500);
slider.addEventListener("pointerdown", () => clearInterval(tuChay));
capNhat();

// Kéo tay bằng chuột trên máy tính
let keo = false, x0 = 0, sl0 = 0, daKeo = false;
slider.addEventListener("mousedown", e => { keo = true; daKeo = false; x0 = e.pageX; sl0 = slider.scrollLeft; slider.classList.add("drag"); e.preventDefault(); });
window.addEventListener("mousemove", e => { if (!keo) return; const dx = e.pageX - x0; if (Math.abs(dx) > 5) daKeo = true; slider.scrollLeft = sl0 - dx; });
window.addEventListener("mouseup", () => { if (!keo) return; keo = false; slider.classList.remove("drag"); capNhat(); toiAnh(hienTai); });
slider.addEventListener("click", e => { if (daKeo) { e.stopPropagation(); e.preventDefault(); } }, true);
