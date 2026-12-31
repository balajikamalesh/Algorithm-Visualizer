const slider = document.getElementById("changeSize");
const container = document.getElementById("data-container");
const warningContainer = document.getElementById("warning");

const REARRANGE_DURATION = 450; // ms

let dataset = [];

init();

function init() {
  generateBlocks(Number(slider.value));
  slider.addEventListener("input", debounce(generateBlockUtil, 100));
}

function debounce(func, delay) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

function generateBlockUtil() {
  warningContainer.innerHTML = '';

  if (slider.value > 150) {
    showWarning("Dataset size is very high. Quick sort recommended!");
  }

  generateBlocks(Number(slider.value));
}

function generateBlocks(num = 45) {
  dataset = Array.from({ length: num - 1 }, (_, i) => i + 1);
  shuffleArray(dataset);

  // Reuse the bars already on screen so they glide to their new place and size
  const existing = new Map(getAllBlocks().map((block) => [getValue(block), block]));
  const fragment = document.createDocumentFragment();

  const blocks = dataset.map((value, index) => {
    const block = existing.get(value) ?? createBlock(value, index);
    if (!existing.delete(value)) {
      fragment.append(block);
    }
    return block;
  });

  existing.forEach((block) => block.remove());
  container.classList.toggle("dense", num > 150);
  container.append(fragment);
  container.getBoundingClientRect(); // lay out new bars at zero height so they grow from there

  setMoveDuration(REARRANGE_DURATION);
  const heightMultiplier = calculateHeightMultiplier(num);
  blocks.forEach((block) => setBlockStyles(block, getValue(block), heightMultiplier));
  loadBars(blocks);
}

// A new bar starts flat, already in its own column
function createBlock(value, index) {
  const block = document.createElement("div");
  block.classList.add("block");
  block.setAttribute("block-value", value);
  setBlockStyles(block, value, 0);
  block.style.transform = `translateX(${index * 100}%)`;
  return block;
}

function calculateHeightMultiplier(num) {
  if (num < 40) return 7;
  else if (num < 100) return 3;
  else if (num < 200) return 1.35;
  else if (num < 300) return 0.9;
  else if (num < 400) return 0.6;
  else return 0.5;
}

function setBlockStyles(block, value, heightMultiplier) {
  block.style.height = `${value * heightMultiplier}px`;
  block.style.width = `${100 / dataset.length}%`;
}

function showWarning(message) {
  const res = document.createElement('h3');
  res.innerHTML = `Warning: ${message}`;
  warningContainer.appendChild(res);
}
