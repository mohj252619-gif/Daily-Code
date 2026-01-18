const codes = [
  "zuX9ybtGyCT3c7E8LxxJ",
  "ZghtFRZUbLnbQsvPXfFD",
  "5cN4UZyjbXQxqbEBzoyx",
  "JNrHML87uro2hQUSF3YV",
  "1QkvCLcbr8LS8Zwbgfiy",
  "jvsLiUecoDL6eRS4WAkt",
  "TG4SEThSBzXMtnwK7eMs",
  "Bee3DSezQHij5mYfxkGh",
  "xfAUvjUntXjkvgAJ2avL",
  "aJBD6abMbi6awv2A4Mj9",
  "sUhaN8tAea9bU9SpYF92",
  "TGKVqXhN3mKVZjKcCFqC"
];

const STORAGE_KEY = "dailyCodeData";
const DAY_MS = 24 * 60 * 60 * 1000;

const codeText = document.getElementById("codeText");
const copyBtn = document.getElementById("copyBtn");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const themeToggle = document.getElementById("themeToggle");
const yearEl = document.getElementById("year");
// Secret modal logic
const logo = document.querySelector(".brand-logo");
const modal = document.getElementById("secretModal");
const secretInput = document.getElementById("secretInput");
const secretSubmit = document.getElementById("secretSubmit");
const secretClose = document.getElementById("secretClose");

logo.addEventListener("click", () => {
  modal.classList.remove("hidden");
  secretInput.value = "";
  secretInput.focus();
});

secretClose.addEventListener("click", () => {
  modal.classList.add("hidden");
});

secretSubmit.addEventListener("click", () => {
  if (secretInput.value === "2221") {
    // existing behavior
    localStorage.clear();
    location.reload();
  } else if (secretInput.value === "1001") {
    // set remaining time to 1 minute
    const code = pickRandomCode();
    const timestamp = Date.now() - (DAY_MS - 60 * 1000); // trick: make it look like only 1 min left
    setStored(code, timestamp);
    codeText.textContent = code;
    updateCountdown(timestamp);
    modal.classList.add("hidden");
  } else {
    alert("Coming soooooon.");
  }
});

yearEl.textContent = new Date().getFullYear();

function getStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setStored(code, timestamp) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ code, timestamp }));
}

function pickRandomCode() {
  const idx = Math.floor(Math.random() * codes.length);
  return codes[idx];
}

function getDailyCode() {
  const now = Date.now();
  const stored = getStored();

  if (stored && now - stored.timestamp < DAY_MS) {
    return stored;
  } else {
    const code = pickRandomCode();
    const timestamp = now;
    setStored(code, timestamp);
    return { code, timestamp };
  }
}

function updateCountdown(timestamp) {
  const tick = () => {
    const now = Date.now();
    const elapsed = now - timestamp;
    const remaining = Math.max(DAY_MS - elapsed, 0);

    const h = Math.floor(remaining / (60 * 60 * 1000));
    const m = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
    const s = Math.floor((remaining % (60 * 1000)) / 1000);

    hoursEl.textContent = String(h).padStart(2, "0");
    minutesEl.textContent = String(m).padStart(2, "0");
    secondsEl.textContent = String(s).padStart(2, "0");

    if (remaining === 0) {
      // Refresh code when countdown hits zero
      const fresh = getDailyCode();
      codeText.textContent = fresh.code;
      timestamp = fresh.timestamp;
    }
  };
  tick();
  return setInterval(tick, 1000);
}

function initTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "light") {
    document.body.classList.add("light");
  }
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light");
    const mode = document.body.classList.contains("light") ? "light" : "dark";
    localStorage.setItem("theme", mode);
  });
}

function initCopy() {
  copyBtn.addEventListener("click", async () => {
    const code = codeText.textContent.trim();
    try {
      await navigator.clipboard.writeText(code);
      copyBtn.classList.add("btn-success");
      copyBtn.innerHTML = '<span class="icon-copy" aria-hidden="true"></span> Copied';
      setTimeout(() => {
        copyBtn.classList.remove("btn-success");
        copyBtn.innerHTML = '<span class="icon-copy" aria-hidden="true"></span> Copy';
      }, 1500);
    } catch {
      copyBtn.classList.add("btn-warning");
      copyBtn.innerHTML = '<span class="icon-copy" aria-hidden="true"></span> Copy manually';
      setTimeout(() => {
        copyBtn.classList.remove("btn-warning");
        copyBtn.innerHTML = '<span class="icon-copy" aria-hidden="true"></span> Copy';
      }, 1500);
    }
  });
}

(function boot() {
  initTheme();
  initCopy();
  const { code, timestamp } = getDailyCode();
  codeText.textContent = code;
  updateCountdown(timestamp);
})();
