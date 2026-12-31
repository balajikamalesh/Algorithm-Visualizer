const slider = document.getElementById("changeSize");
const container = document.getElementById("data-container");
const warningContainer = document.getElementById("warning");

const REARRANGE_DURATION = 450; // ms
const TALLEST_BAR = 92; // % of the stage, leaving room for the finish wave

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
  warningContainer.textContent =
    slider.value > 150 ? "Large array: quick sort is recommended." : "";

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
  blocks.forEach((block) =>
    setBlockStyles(block, (getValue(block) / dataset.length) * TALLEST_BAR)
  );
  loadBars(blocks);
}

// A new bar starts flat, already in its own column
function createBlock(value, index) {
  const block = document.createElement("div");
  block.classList.add("block");
  block.setAttribute("block-value", value);
  setBlockStyles(block, 0);
  block.style.transform = `translateX(${index * 100}%)`;
  return block;
}

// Heights are a share of the stage, so the bars scale with the window
function setBlockStyles(block, height) {
  block.style.height = `${height}%`;
  block.style.width = `${100 / dataset.length}%`;
}
