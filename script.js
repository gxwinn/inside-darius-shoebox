const memories = [
  {
    title: "Jackfruit Seeds & Pressed Leaf",
    chapterTitle: "Remembering Bardhan",
    age: "Age 8",
    chapter: 2,
    theme: "Memory",
    image: "jackfruit",
    quote: "“Don’t forget me, eh, Darius?” (V, ch. 2)",
    description: "Saved from the garden behind his childhood home, these seeds belong to Bardhan, the family gardener Darius’s parents ignored, but the boy treated like a best friend. After Bardhan dies, Darius learns his first real lesson about mortality: people don’t vanish as long as someone carries their memory forward.",
  },
  {
    title: "Half-Burnt Cigarette & Charred Feather",
    chapterTitle: "Losing Zaffar",
    age: "Age 20",
    chapter: 3,
    theme: "Loss",
    image: "cigarette",
    quote: "“They go away, but you don’t realize all the parts of you that they were holding up until after.” (V, ch. 3)",
    description: "Left over from a party in Parel right after Darius’s best friend Zaffar died in a fire and Danika broke his heart. Sharing this cigarette on a balcony marks the moment grief stops feeling distant and starts tearing pieces out of who Darius is.",
  },
  {
    title: "Folded Newspaper Clipping",
    chapterTitle: "Menaka’s Death",
    age: "Age 36",
    chapter: 4,
    theme: "Obsession",
    image: "newspaper",
    quote: "“But we mortals... we don’t work without each other.” (V, ch. 4)",
    description: "A torn headline announcing the death of Darius’s wife and business partner, Menaka, from cancer. This is the breaking point where sorrow turns into rage, pushing Darius to declare war on Death itself so it can never take anyone from him again.",
  },
  {
    title: "Unsent Letter to Neel & Torn Poem",
    chapterTitle: "The Cost of Obsession",
    age: "Age 36 to 64",
    chapter: 5,
    theme: "The Cost",
    image: "letter",
    quote: "“And perhaps along the way I forgot there were others who needed me, too.” (V, ch. 5)",
    description: "Creased from years of hesitation, this letter represents the quiet cost of Darius’s obsession. While he spent decades chasing a cure for Menaka’s loss, his own son grew up without a father, proving that fighting the past can make us abandon the living.",
  },
  {
    title: "The Sealed Envelope & Sketch of a Stray Pup",
    chapterTitle: "Rejecting Immortality",
    age: "Age 64",
    chapter: 5,
    theme: "The Choice",
    image: "envelope",
    quote: "“And here, the real miracle is a three-legged pup clinging desperately to life.” (V, ch. 5)",
    description: "Darius actually solved death, and then tucked the answer away on his top shelf forever. Spending his last years in Goa caring for injured strays and calling Neel back home, he realizes that endless time would only erase the urgency that makes love and forgiveness matter.",
  },
];

const byId = (id) => document.getElementById(id);
const inspection = byId("inspection");
const memoryVisual = byId("memory-visual");
const inspectSize = inspection.querySelector(".inspect-size");
const infoDialogs = { about: byId("about"), "works-cited": byId("works-cited") };
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const screens = document.querySelectorAll(".screen");
const storageKey = "darius-shoebox-examined";
const envelopeIndex = memories.length - 1;
const lockMessage = "Open the marked keepsake first to uncover this memory.";
const shoreLockMessage = "Explore all five keepsakes before walking to the shore.";
const openingDuration = 2700;
const closingDuration = 1880;
const lockNotes = document.querySelectorAll(".lock-note");
let currentScreen = "home";
let currentMemory = null;
let transition;
let hold;
let heldArtifact;

function restoreProgress() {
  let stored;
  try {
    stored = JSON.parse(localStorage.getItem(storageKey));
  } catch {
    // Progress can start fresh when browser storage is unavailable.
  }
  if (!Array.isArray(stored)) {
    return new Set();
  }
  return new Set(stored.filter((item) =>
    Number.isInteger(item) && item >= 0 && item < memories.length));
}

const examined = restoreProgress();

function nextUnseenMemory() {
  return memories.findIndex((_, index) => !examined.has(index));
}

function isMemoryLocked(index) {
  return !examined.has(index) && index !== nextUnseenMemory();
}

function lockedDestination(hash) {
  const match = /^memory-([1-5])$/.exec(hash);
  if (match && isMemoryLocked(Number(match[1]) - 1)) return lockMessage;
  if (hash === "shore" && nextUnseenMemory() !== -1) return shoreLockMessage;
  return "";
}

function renderProgress() {
  const next = nextUnseenMemory();
  byId("progress-label").textContent = `${examined.size} / ${memories.length} Memories Examined`;
  document.querySelectorAll(".progress-dots i").forEach((dot, index) => {
    dot.classList.toggle("complete", index < examined.size);
  });
  document.querySelectorAll("[data-memory]").forEach((entry) => {
    const index = Number(entry.dataset.memory);
    const visited = examined.has(index);
    const observed = entry.classList.contains("observed-panel");
    const locked = !observed && isMemoryLocked(index);
    entry.classList.toggle("examined", visited);
    entry.classList.toggle("locked", locked);
    entry.classList.toggle("next-keepsake", !observed && index === next);
    const label = entry.querySelector(".memory-label");
    if (label) label.hidden = observed ? !visited : locked;
    const placeholder = entry.querySelector(".unknown-memory");
    if (placeholder) placeholder.hidden = observed ? visited : !locked;
    const image = entry.querySelector("img");
    if (observed) image.hidden = !visited;
    if (locked) entry.setAttribute("aria-description", lockMessage);
    else if (!observed && index === next) entry.setAttribute("aria-description", "Open next");
    else entry.removeAttribute("aria-description");
    const marker = entry.querySelector(".visit-mark");
    if (marker) marker.hidden = !visited;
  });
  const complete = next === -1;
  const shoreLink = byId("shore-link");
  shoreLink.classList.toggle("locked", !complete);
  if (complete) shoreLink.removeAttribute("aria-description");
  else shoreLink.setAttribute("aria-description", shoreLockMessage);
  byId("finale-cta").hidden = !complete;
}

function remember(index) {
  if (examined.has(index)) return;
  examined.add(index);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...examined]));
  } catch {
    // Progress still works for the current page when browser storage is unavailable.
  }
  renderProgress();
}

function createMemoryEntry(memory, index, variant) {
  const observed = variant === "observed-panel";
  const entry = document.createElement(observed ? "li" : "a");
  if (!observed) entry.href = `#memory-${index + 1}`;
  entry.className = variant;
  entry.dataset.memory = index;

  if (variant === "timeline-link") {
    entry.textContent = memory.age;
    return entry;
  }

  const image = document.createElement("img");
  image.src = `assets/${memory.image}.jpg`;
  image.alt = "";
  image.width = 512;
  image.height = 512;
  image.decoding = "async";

  const text = document.createElement("span");
  text.className = "memory-label";
  const meta = document.createElement("span");
  meta.className = "artifact-meta";
  meta.textContent = observed ? memory.age : `${memory.age} • Chapter ${memory.chapter} • ${memory.theme}`;
  const title = document.createElement("strong");
  title.textContent = memory.title;
  const marker = document.createElement("span");
  marker.className = "visit-mark";
  marker.textContent = "✓";
  marker.setAttribute("aria-label", "Examined");
  marker.hidden = true;

  const placeholder = document.createElement("span");
  placeholder.className = "unknown-memory";
  placeholder.textContent = "?";
  placeholder.setAttribute("aria-label", observed ? "Unobserved item" : "Closed keepsake");
  placeholder.hidden = true;
  text.append(meta, title);
  entry.append(image, text, marker, placeholder);
  return entry;
}

function buildMemoryLinks() {
  memories.forEach((memory, index) => {
    byId("observed-list").append(createMemoryEntry(memory, index, "observed-panel"));
    byId("artifact-layout").append(createMemoryEntry(memory, index, "artifact"));
    byId("timeline").append(createMemoryEntry(memory, index, "timeline-link"));
  });
  const shore = document.createElement("a");
  shore.href = "#shore";
  shore.className = "timeline-link";
  shore.id = "shore-link";
  shore.textContent = "The Sea";
  byId("timeline").append(shore);
}

function showMemory(index) {
  const memory = memories[index];
  currentMemory = index;
  remember(index);
  byId("memory-title").textContent = memory.title;
  byId("memory-chapter").textContent = `${memory.age} • Chapter ${memory.chapter} • ${memory.chapterTitle}`;
  byId("memory-quote").textContent = memory.quote;
  byId("memory-description").textContent = memory.description;
  memoryVisual.replaceChildren(byId(`visual-${index + 1}`).content.cloneNode(true));

  const next = byId("next-memory");
  const previous = byId("previous-memory");
  previous.hidden = index === 0;
  previous.href = index ? `#memory-${index}` : "#box";
  if (!reducedMotion.matches) {
    inspection.querySelector(".inspection-body").animate(
      [{ opacity: .55, transform: "scale(.985) rotate(-.12deg)" }, { opacity: 1, transform: "none" }],
      { duration: 430, easing: "ease-out" },
    );
  }
  const last = index === envelopeIndex;
  next.hidden = last;
  next.href = last ? "#box" : `#memory-${index + 2}`;
  byId("finish-memory").hidden = !last || nextUnseenMemory() !== -1;

  if (!inspection.open) inspection.showModal();
  inspection.scrollTop = 0;
  const focusTarget = inspection.classList.contains("is-closeup") ? inspectSize : byId("memory-title");
  focusTarget.focus({ preventScroll: true });
}

function showScreen(screen) {
  currentScreen = screen;
  const coverLink = document.querySelector(".wordmark");
  if (screen === "home") coverLink.setAttribute("aria-label", "Cover");
  else coverLink.removeAttribute("aria-label");
  screens.forEach((section) => { section.hidden = section.id !== screen; });
  document.querySelectorAll(".site-header a").forEach((link) => {
    if (link.hash === `#${screen}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

function showLockNote(message) {
  const id = inspection.open ? "memory-lock-note" : "box-lock-note";
  const note = byId(id);
  note.textContent = message;
  note.scrollIntoView({ block: "nearest" });
}

function showInfo(dialog) {
  if (dialog.open) return;
  const background = history.state?.background;
  if (background && currentScreen !== background) showScreen(background);
  dialog.showModal();
  dialog.querySelector("h2").focus({ preventScroll: true });
}

function route(focus = true) {
  const target = location.hash.slice(1);
  const hash = target === "overview" ? "about" : target === "paper" ? "works-cited" : target;
  if (hash === "main") return;

  lockNotes.forEach((note) => { note.textContent = ""; });
  const openInfo = document.querySelector(".info-dialog[open]");
  const info = Object.hasOwn(infoDialogs, hash) ? infoDialogs[hash] : null;
  if (openInfo && openInfo !== info) openInfo.close();
  if (info) {
    if (inspection.open) {
      inspection.close();
      setCloseup(false);
      currentMemory = null;
    }
    showInfo(info);
    return;
  }

  const blocked = lockedDestination(hash);
  if (blocked) {
    navigate("box", true);
    showLockNote(blocked);
    return;
  }
  const match = /^memory-([1-5])$/.exec(hash);
  if (match) {
    if (currentScreen !== "box") showScreen("box");
    showMemory(Number(match[1]) - 1);
    return;
  }

  const previousMemory = currentMemory;
  currentMemory = null;
  if (inspection.open) {
    inspection.close();
    setCloseup(false);
  }
  const previousScreen = currentScreen;
  const screen = hash === "box" || hash === "shore" ? hash : "home";
  showScreen(screen);

  if (focus && !(openInfo && previousScreen === screen)) {
    if (screen === "box" && previousMemory !== null) {
      document.querySelector(`.artifact[data-memory="${previousMemory}"]`).focus();
      return;
    }
    window.scrollTo(0, 0);
    byId(screen).querySelector("h1").focus({ preventScroll: true });
  }
}

function navigate(hash, replace = false, focus = true) {
  const blocked = lockedDestination(hash);
  if (blocked) {
    showLockNote(blocked);
    return;
  }
  cancelTransition();
  if (location.hash !== `#${hash}`) {
    const state = Object.hasOwn(infoDialogs, hash) ? { background: currentScreen } : null;
    if (replace) history.replaceState(state, "", `#${hash}`);
    else history.pushState(state, "", `#${hash}`);
  }
  route(focus);
}

function cancelTransition() {
  if (!transition) return;
  clearTimeout(transition.timer);
  transition.element.classList.remove(transition.className);
  transition = undefined;
}

function changeScene(element, className, destination, duration) {
  if (transition) return;
  if (reducedMotion.matches) {
    navigate(destination);
    return;
  }
  element.classList.add(className);
  transition = { element, className, timer: setTimeout(() => navigate(destination), duration) };
}

async function revealMemoryDetail(button) {
  const letter = button.closest(".letter-stage");
  if (letter && !reducedMotion.matches) {
    if (letter.dataset.turning) return;
    letter.dataset.turning = "true";
    const page = [letter.querySelector(".prop-illustration"), letter.querySelector(".ink-reveals")];
    const shut = "perspective(850px) rotateY(-78deg) scale(.94)";
    const open = "perspective(850px) rotateY(78deg) scale(.94)";
    await Promise.all(page.map((layer) => layer.animate(
      [{ transform: "none" }, { transform: shut }],
      { duration: 280, easing: "ease-in", fill: "forwards" },
    ).finished));
    if (!button.isConnected) return;
    applyMemoryDetail(button);
    await Promise.all(page.map((layer) => layer.animate(
      [{ transform: open }, { transform: "none" }],
      { duration: 360, easing: "ease-out" },
    ).finished));
    page.forEach((layer) => layer.getAnimations().filter((animation) => animation.playState === "finished").forEach((animation) => animation.cancel()));
    delete letter.dataset.turning;
    return;
  }
  applyMemoryDetail(button);
}

function applyMemoryDetail(button) {
  const detail = byId(button.dataset.reveal);
  const toggles = button.hasAttribute("data-toggle");
  const stage = button.closest(".prop-stage");
  const reveals = stage.querySelector(".ink-reveals");
  const show = !toggles || detail.hidden;
  Array.from(reveals.children).forEach((child) => {
    child.hidden = child === detail ? !show : !(child.hasAttribute("data-alternate") && !show);
  });
  if (toggles) {
    button.setAttribute("aria-expanded", show);
    const label = button.querySelector("span");
    button.dataset.initialLabel ||= label.textContent;
    label.textContent = show ? button.dataset.openLabel : button.dataset.initialLabel;
  } else {
    memoryVisual.querySelectorAll("[aria-pressed]").forEach((action) => {
      action.setAttribute("aria-pressed", action === button);
    });
  }

  stage.dataset.active = show ? detail.id : "";
  if (button.hasAttribute("data-resist") && !reducedMotion.matches) {
    stage.querySelector(".prop-illustration").animate(
      [{ transform: "none" }, { transform: "translateX(-5px) rotate(-1deg)" },
        { transform: "translateX(3px) rotate(.65deg)" }, { transform: "none" }],
      { duration: 520, easing: "ease-in-out" },
    );
  }
}

function setCloseup(enabled) {
  inspection.classList.toggle("is-closeup", enabled);
  inspectSize.setAttribute("aria-pressed", enabled);
  inspectSize.textContent = enabled ? "Return to spread" : "Look closer";
  inspection.scrollTop = 0;
}

inspectSize.addEventListener("click", () => setCloseup(!inspection.classList.contains("is-closeup")));
document.querySelector(".replay-drift").addEventListener("click", () => {
  const panel = document.querySelector(".shore-scene");
  panel.scrollIntoView({ block: "start" });
  panel.getAnimations({ subtree: true }).forEach((animation) => {
    animation.currentTime = 0;
    animation.play();
  });
});

document.addEventListener("click", (event) => {
  const openBox = event.target.closest("[data-open-box]");
  const closeBox = event.target.closest("[data-close-box]");
  const reveal = event.target.closest("[data-reveal]");
  if (openBox && !byId("home").hidden) {
    changeScene(cover, "opening", "box", openingDuration);
  } else if (openBox) {
    navigate("box");
  } else if (closeBox) {
    if (nextUnseenMemory() !== -1) {
      showLockNote(shoreLockMessage);
      return;
    }
    if (inspection.open) navigate("box", true);
    changeScene(document.querySelector(".box-scene"), "closing", "shore", closingDuration);
  } else if (reveal) {
    if (reveal !== heldArtifact) revealMemoryDetail(reveal);
    heldArtifact = undefined;
  }
});

memoryVisual.addEventListener("pointerdown", (event) => {
  const pods = event.target.closest(".seed-hotspot");
  if (!pods || event.button !== 0) return;
  heldArtifact = undefined;
  if (pods.getAttribute("aria-expanded") === "true") return;
  hold = setTimeout(() => {
    if (!pods.isConnected) return;
    heldArtifact = pods;
    revealMemoryDetail(pods);
  }, 390);
});

["pointerup", "pointercancel", "pointerleave"].forEach((type) => {
  memoryVisual.addEventListener(type, () => clearTimeout(hold));
});

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || link.hash === "#main" || event.defaultPrevented ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(link.hash.slice(1));
});

function closeInspection() {
  navigate("box", true);
}

function closeInfo() {
  navigate(currentScreen, true, false);
}

function bindDialogClose(dialog, close) {
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  dialog.querySelector(".close-dialog").addEventListener("click", close);
}

bindDialogClose(inspection, closeInspection);
Object.values(infoDialogs).forEach((dialog) => bindDialogClose(dialog, closeInfo));
window.addEventListener("hashchange", () => {
  cancelTransition();
  route();
});

byId("about-intro").textContent = byId("landing-intro").textContent;
buildMemoryLinks();
renderProgress();
route(location.hash.length > 1);

function turnMemory(direction) {
  const index = currentMemory + direction;
  if (index >= 0 && index < memories.length) navigate(`memory-${index + 1}`);
}

inspection.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  turnMemory(event.key === "ArrowLeft" ? -1 : 1);
});

function bindPageGesture(surface, onDrag, onTurn) {
  let start;
  let suppressClick = false;
  surface.addEventListener("dragstart", (event) => event.preventDefault());
  surface.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    start = { x: event.clientX, y: event.clientY, id: event.pointerId, target: event.target };
    suppressClick = false;
  });
  surface.addEventListener("pointermove", (event) => {
    if (start?.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 15 && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.5) {
      surface.setPointerCapture(event.pointerId);
      onDrag?.(dx, start.target);
    }
  });
  function reset() {
    if (start) onDrag?.(0, start.target);
    start = undefined;
  }
  surface.addEventListener("pointercancel", reset);
  surface.addEventListener("pointerleave", (event) => {
    if (!surface.hasPointerCapture(event.pointerId)) reset();
  });
  surface.addEventListener("pointerup", (event) => {
    if (start?.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const target = start.target;
    reset();
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    suppressClick = true;
    onTurn(dx, target);
  });
  surface.addEventListener("click", (event) => {
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.stopPropagation();
    event.preventDefault();
  }, true);
}

const cover = document.querySelector(".hero-scene");
bindPageGesture(cover, (dx) => {
  cover.style.setProperty("--pull", Math.min(Math.abs(dx) / 100, 1));
}, () => changeScene(cover, "opening", "box", openingDuration));

const paperHotspots = ".newspaper-hotspot, .letter-hotspot";
bindPageGesture(inspection.querySelector(".inspection-body"), (dx, origin) => {
  if (dx) clearTimeout(hold);
  const paper = origin.closest(paperHotspots);
  if (paper) paper.closest(".prop-stage").style.setProperty("--paper-drag", Math.max(-1, Math.min(1, dx / 90)));
}, (dx, origin) => {
  const detail = origin.closest(paperHotspots);
  if (detail) revealMemoryDetail(detail);
  else turnMemory(dx < 0 ? 1 : -1);
});
