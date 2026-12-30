const DURATION_MS =
  ((8 * 24 + 23) * 60 + 55) * 60 * 1000 + 41 * 1000;

const STORAGE_KEY = "launch_target_timestamp_v1";

function getTargetTime() {
  const saved = Number(localStorage.getItem(STORAGE_KEY));
  if (Number.isFinite(saved) && saved > Date.now()) return saved;
  const target = Date.now() + DURATION_MS;
  localStorage.setItem(STORAGE_KEY, String(target));
  return target;
}

const targetTime = getTargetTime();
const prevValues = {};

const units = Object.fromEntries(
  [...document.querySelectorAll("[data-unit]")].map((card) => [
    card.dataset.unit,
    {
      card,
      top: card.querySelector("[data-top]"),
      bottom: card.querySelector("[data-bottom]"),
      flapTop: card.querySelector("[data-flap-top]"),
      flapBottom: card.querySelector("[data-flap-bottom]"),
    },
  ])
);

function pad2(n) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function flipUnit(name, nextVal) {
  const el = units[name];
  if (!el) return;

  const currentVal = prevValues[name];
  if (currentVal === nextVal) return;

  const srEl = el.card.parentElement?.querySelector(".sr-only");
  if (srEl) srEl.textContent = nextVal;

  if (currentVal === undefined) {
    el.top.textContent = nextVal;
    el.bottom.textContent = nextVal;
    el.flapTop.textContent = nextVal;
    el.flapBottom.textContent = nextVal;
    prevValues[name] = nextVal;
    return;
  }

  el.flapTop.textContent = currentVal;
  el.flapBottom.textContent = nextVal;
  el.card.classList.remove("is-flipping");
  void el.card.offsetWidth;
  el.top.textContent = nextVal;
  el.card.classList.add("is-flipping");

  // window.setTimeout(() => {
  //   // el.top.textContent = nextVal;
  // }, 320);

  window.setTimeout(() => {
    el.bottom.textContent = nextVal;
    el.flapTop.textContent = nextVal;
    el.flapBottom.textContent = nextVal;
    // el.top.textContent = nextVal;
    el.card.classList.remove("is-flipping");
    prevValues[name] = nextVal;
  }, 640);

}

function tick() {
  const diff = Math.max(0, targetTime - Date.now());

  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1_000);

  flipUnit("days", pad2(days));
  flipUnit("hours", pad2(hours));
  flipUnit("minutes", pad2(minutes));
  flipUnit("seconds", pad2(seconds));

  if (diff === 0) {
    clearInterval(timerId);
    localStorage.removeItem(STORAGE_KEY);
  }
}

tick();
const timerId = window.setInterval(tick, 1000);