/* ================= LOADER ================= */
const loader = document.getElementById('loader');
const loadNum = document.getElementById('loadNum');
let progress = 0;

const li = setInterval(() => {
  progress += Math.random() * 15 + 5;
  if (progress >= 100) {
    progress = 100;
    clearInterval(li);
    setTimeout(() => loader.classList.add('hidden'), 400);
  }
  loadNum.textContent = Math.floor(progress);
  loader.querySelector('.loader-bar').style.setProperty('--progress', progress + '%');
}, 120);

/* ================= CUSTOM CURSOR ================= */
const dot = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX;
  my = e.clientY;
  dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
});

function animRing() {
  rx += (mx - rx) * 0.18;
  ry += (my - ry) * 0.18;
  ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
  requestAnimationFrame(animRing);
}
animRing();

document.querySelectorAll('a, .hobby-card, .fact-card, .music-btn, .footer-social a, .project, .product').forEach(el => {
  el.addEventListener('mouseenter', () => ring.classList.add('hover'));
  el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
});

/* ================= TYPEWRITER ================= */
const roles = ["Basketball Player", "Free Fire Gamer", "Coding Enthusiast", "Astronomy Nasa"];
const tw = document.getElementById('tw');
let ri = 0, ci = 0, del = false;

function type() {
  const w = roles[ri];
  tw.textContent = w.substring(0, ci);
  if (!del && ci < w.length) {
    ci++;
    setTimeout(type, 80);
  } else if (del && ci > 0) {
    ci--;
    setTimeout(type, 40);
  } else {
    if (!del) {
      del = true;
      setTimeout(type, 1800);
    } else {
      del = false;
      ri = (ri + 1) % roles.length;
      setTimeout(type, 300);
    }
  }
}
type();

/* ================= SCROLL REVEAL ================= */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('on');
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ================= MARQUEE ================= */
const mq = document.getElementById('marquee');
if (mq) {
  mq.innerHTML += mq.innerHTML;
}

/* ================= SMOOTH NAVIGATION ================= */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (t) {
      e.preventDefault();
      t.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ================= MUSIC PLAYER ================= */
const bgm = document.getElementById('bgm');
const musicBtn = document.getElementById('musicToggle');

if (bgm && musicBtn) {
  bgm.volume = 0.4; // Ubah volume (0.0 - 1.0)
  
  musicBtn.addEventListener('click', () => {
    if (bgm.paused) {
      bgm.play();
      musicBtn.classList.add('playing');
    } else {
      bgm.pause();
      musicBtn.classList.remove('playing');
    }
  });
}