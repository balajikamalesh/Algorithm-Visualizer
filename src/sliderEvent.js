const slider = document.getElementById("changeSize");
const container = document.getElementById("data-container");
const warningContainer = document.getElementById("warning");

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
  container.innerHTML = '';
  warningContainer.innerHTML = '';

  if (slider.value > 150) {
    showWarning("Dataset size is very high. Quick sort recommended!");
  }

  generateBlocks(Number(slider.value));
}

function generateBlocks(num = 45) {
  dataset = Array.from({ length: num - 1 }, (_, i) => i + 1);
  shuffleArray(dataset);

  const fragment = document.createDocumentFragment();

  dataset.forEach((value) => {
    const block = document.createElement("div");
    block.classList.add("block");
    block.setAttribute('block-value', value);

    const heightMultiplier = calculateHeightMultiplier(num);
    setBlockStyles(block, value, heightMultiplier);

    fragment.append(block);
  });

  container.classList.toggle("dense", num > 150);
  container.append(fragment);
  loadBars(getAllBlocks());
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
