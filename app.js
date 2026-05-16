const pet = document.querySelector("#pet");
const petImage = pet.querySelector("img");
const tailLayer = pet.querySelector(".tail-layer");
const petZone = document.querySelector("#petZone");
const shadow = document.querySelector(".shadow");
const speech = document.querySelector("#speech");
const sparkles = document.querySelector("#sparkles");
const petMood = document.querySelector("#petMood");
const snackMeter = document.querySelector("#snackMeter");
const cuddleMeter = document.querySelector("#cuddleMeter");
const feedButton = document.querySelector("#feedButton");
const playButton = document.querySelector("#playButton");
const napButton = document.querySelector("#napButton");
const wanderButton = document.querySelector("#wanderButton");

const lines = {
  idle: [
    "soft patrol in progress.",
    "i found a warm pixel.",
    "tiny tail, big feelings.",
    "standing by for snacks.",
    "your desktop is safe."
  ],
  pat: ["aw, right there.", "best human detected.", "tail systems online."],
  feed: ["cronch.", "snack accepted.", "quality biscuit."],
  play: ["zoom!", "again again.", "small dog, large bounce."],
  nap: ["sleep mode.", "dreaming of toast.", "charging paws."]
};

let snack = 74;
let cuddle = 86;
let wander = true;
let dragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;
let speechTimer;

function makeTransparentSprite() {
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    context.drawImage(image, 0, 0);

    const frame = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = frame.data;
    const bg = [data[0], data[1], data[2]];

    for (let index = 0; index < data.length; index += 4) {
      const dist =
        Math.abs(data[index] - bg[0]) +
        Math.abs(data[index + 1] - bg[1]) +
        Math.abs(data[index + 2] - bg[2]);

      if (dist < 76) {
        data[index + 3] = 0;
      }
    }

    context.putImageData(frame, 0, 0);
    const spriteUrl = canvas.toDataURL("image/png");
    petImage.src = spriteUrl;
    tailLayer.style.backgroundImage = `url("${spriteUrl}")`;
  };
  image.src = petImage.getAttribute("src");
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function say(text, mood = "cozy") {
  clearTimeout(speechTimer);
  speech.textContent = text;
  speech.classList.remove("is-hidden");
  petMood.textContent = mood;
  speechTimer = setTimeout(() => speech.classList.add("is-hidden"), 2600);
}

function updateMeters() {
  snackMeter.value = Math.round(snack);
  cuddleMeter.value = Math.round(cuddle);

  if (snack < 28) {
    petMood.textContent = "snacky";
  } else if (cuddle < 30) {
    petMood.textContent = "needs pats";
  }
}

function burst(count = 8) {
  sparkles.replaceChildren();
  for (let index = 0; index < count; index += 1) {
    const dot = document.createElement("span");
    dot.className = "sparkle";
    dot.style.left = `${18 + Math.random() * 112}px`;
    dot.style.top = `${10 + Math.random() * 58}px`;
    dot.style.animationDelay = `${Math.random() * 160}ms`;
    sparkles.append(dot);
  }
}

function setPetClass(className, duration = 900) {
  pet.classList.remove("is-happy", "is-napping", "is-playing");
  if (className) {
    pet.classList.add(className);
    if (duration > 0) {
      setTimeout(() => pet.classList.remove(className), duration);
    }
  }
}

function nudgeNeed() {
  snack = clamp(snack - 0.7, 0, 100);
  cuddle = clamp(cuddle - 0.45, 0, 100);
  updateMeters();
}

function movePet(x, y) {
  const zone = petZone.getBoundingClientRect();
  const petBounds = pet.getBoundingClientRect();
  const maxX = zone.width - petBounds.width;
  const maxY = zone.height - petBounds.height - 18;
  const nextX = clamp(x, 10, maxX - 10);
  const nextY = clamp(y, 80, maxY);

  pet.style.left = `${nextX}px`;
  pet.style.bottom = "auto";
  pet.style.top = `${nextY}px`;
  shadow.style.left = `${nextX + petBounds.width / 2}px`;
  shadow.style.bottom = "auto";
  shadow.style.top = `${nextY + petBounds.height - 8}px`;
}

function wanderStep() {
  if (!wander || dragging || pet.classList.contains("is-napping")) {
    return;
  }

  const zone = petZone.getBoundingClientRect();
  const petBounds = pet.getBoundingClientRect();
  const maxX = zone.width - petBounds.width - 16;
  const maxY = zone.height - petBounds.height - 36;
  const x = 16 + Math.random() * Math.max(1, maxX - 16);
  const y = 95 + Math.random() * Math.max(1, maxY - 95);

  pet.style.transition = "left 900ms ease, top 900ms ease";
  movePet(x, y);
  setTimeout(() => {
    pet.style.transition = "";
  }, 920);
}

pet.addEventListener("pointerdown", (event) => {
  dragging = true;
  pet.setPointerCapture(event.pointerId);
  const bounds = pet.getBoundingClientRect();
  dragOffsetX = event.clientX - bounds.left;
  dragOffsetY = event.clientY - bounds.top;
});

pet.addEventListener("pointermove", (event) => {
  if (!dragging) {
    return;
  }
  const zone = petZone.getBoundingClientRect();
  movePet(event.clientX - zone.left - dragOffsetX, event.clientY - zone.top - dragOffsetY);
});

pet.addEventListener("pointerup", (event) => {
  dragging = false;
  pet.releasePointerCapture(event.pointerId);
  cuddle = clamp(cuddle + 8, 0, 100);
  updateMeters();
  setPetClass("is-happy", 900);
  burst(7);
  say(pick(lines.pat), "happy");
});

feedButton.addEventListener("click", () => {
  snack = clamp(snack + 18, 0, 100);
  cuddle = clamp(cuddle + 3, 0, 100);
  updateMeters();
  setPetClass("is-happy", 900);
  burst(10);
  say(pick(lines.feed), "fed");
});

playButton.addEventListener("click", () => {
  snack = clamp(snack - 5, 0, 100);
  cuddle = clamp(cuddle + 14, 0, 100);
  updateMeters();
  setPetClass("is-playing", 950);
  burst(12);
  say(pick(lines.play), "zoomy");
});

napButton.addEventListener("click", () => {
  snack = clamp(snack - 2, 0, 100);
  cuddle = clamp(cuddle + 7, 0, 100);
  updateMeters();
  pet.classList.remove("is-happy", "is-playing");
  pet.classList.toggle("is-napping");
  say(pet.classList.contains("is-napping") ? pick(lines.nap) : "awake again.", "sleepy");
});

wanderButton.addEventListener("click", () => {
  wander = !wander;
  wanderButton.setAttribute("aria-pressed", String(wander));
  say(wander ? "i will roam politely." : "i will sit nicely.", wander ? "curious" : "still");
});

setInterval(nudgeNeed, 3200);
setInterval(() => say(pick(lines.idle)), 9000);
setInterval(wanderStep, 4200);
setTimeout(() => speech.classList.add("is-hidden"), 3000);
makeTransparentSprite();
