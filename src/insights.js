// Live stats and the info panel (description, complexity, pseudocode).
// Pseudocode lines are [key, text]; algorithms highlight a line by its key.
const ALGORITHM_INFO = {
  bubble: {
    name: "Bubble Sort",
    description:
      "Compares neighbouring bars and swaps them when they are out of order, so the largest remaining bar moves to the end on each pass. This version has no early exit, so it always makes the same number of comparisons.",
    complexity: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    pseudocode: [
      ["outer", "for i from 0 to n - 2"],
      ["inner", "  for j from 0 to n - i - 2"],
      ["compare", "    if a[j] > a[j + 1]"],
      ["swap", "      swap(a[j], a[j + 1])"],
    ],
  },
  selection: {
    name: "Selection Sort",
    description:
      "Scans the unsorted part for its smallest bar, then swaps that bar into place. It makes many comparisons but at most n - 1 swaps.",
    complexity: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    pseudocode: [
      ["outer", "for i from 0 to n - 2"],
      ["init", "  min = i"],
      ["inner", "  for j from i + 1 to n - 1"],
      ["compare", "    if a[j] < a[min]"],
      ["update", "      min = j"],
      ["swap", "  swap(a[i], a[min])"],
    ],
  },
  quick: {
    name: "Quick Sort",
    description:
      "Picks the last bar of a range as the pivot, moves smaller bars to its left, then repeats on the parts either side. It is usually fast, but slows down when the pivots split the ranges unevenly.",
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n²)",
      space: "O(log n) average",
    },
    pseudocode: [
      ["range", "while ranges remain: take (low, high)"],
      ["pivot", "  pivot = a[high], i = low - 1"],
      ["loop", "  for j from low to high - 1"],
      ["compare", "    if a[j] <= pivot"],
      ["swap", "      i = i + 1, swap(a[i], a[j])"],
      ["place", "  swap(a[i + 1], a[high])"],
      ["split", "  add the left and right parts as ranges"],
    ],
  },
  insertion: {
    name: "Insertion Sort",
    description:
      "Grows a sorted section from the left, moving each new bar back until it fits. It does very little work when the bars are nearly sorted.",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    pseudocode: [
      ["outer", "for i from 1 to n - 1"],
      ["init", "  j = i"],
      ["compare", "  while j > 0 and a[j] < a[j - 1]"],
      ["swap", "    swap(a[j], a[j - 1]), j = j - 1"],
    ],
  },
  cocktail: {
    name: "Cocktail Sort",
    description:
      "A bubble sort that alternates direction: one pass moves the largest bar right, the next moves the smallest bar left. It stops as soon as a pass makes no swaps.",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    pseudocode: [
      ["outer", "repeat while the last pass swapped"],
      ["forward", "  for i from start to end - 1"],
      ["compareForward", "    if a[i] > a[i + 1]"],
      ["swapForward", "      swap(a[i], a[i + 1])"],
      ["check", "  if nothing was swapped: stop"],
      ["shrinkEnd", "  end = end - 1"],
      ["backward", "  for j from end - 1 down to start"],
      ["compareBackward", "    if a[j] > a[j + 1]"],
      ["swapBackward", "      swap(a[j], a[j + 1])"],
      ["shrinkStart", "  start = start + 1"],
    ],
  },
  linear: {
    name: "Linear Search",
    description:
      "Checks each bar in turn until it finds the target or runs out of bars. It works on bars in any order.",
    complexity: { best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)" },
    pseudocode: [
      ["loop", "for i from 0 to n - 1"],
      ["compare", "  if a[i] == target"],
      ["found", "    return i"],
      ["missing", "return not found"],
    ],
  },
  binary: {
    name: "Binary Search",
    description:
      "Checks the middle bar and discards the half that cannot contain the target. The bars must be sorted, so a quick sort runs first; these counts cover the search only.",
    complexity: { best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)" },
    pseudocode: [
      ["init", "low = 0, high = n - 1"],
      ["loop", "while low <= high"],
      ["mid", "  mid = floor((low + high) / 2)"],
      ["equal", "  if a[mid] == target"],
      ["found", "    return mid"],
      ["less", "  if a[mid] < target"],
      ["right", "    low = mid + 1"],
      ["left", "  else high = mid - 1"],
      ["missing", "return not found"],
    ],
  },
};

const comparisonCountEl = document.getElementById("comparisonCount");
const swapCountEl = document.getElementById("swapCount");
const infoPanel = document.getElementById("info-panel");

let comparisonCount = 0;
let swapCount = 0;
let codeLines = new Map();
let activeCodeLine = null;

// Call at the start of every run: resets the counts and shows the algorithm's details
function startRun(algorithmKey) {
  resetStats();
  showAlgorithmInfo(ALGORITHM_INFO[algorithmKey]);
}

function resetStats() {
  comparisonCount = 0;
  swapCount = 0;
  comparisonCountEl.textContent = "0";
  swapCountEl.textContent = "0";
  highlightLine(null);
}

function countComparison() {
  comparisonCount += 1;
  comparisonCountEl.textContent = comparisonCount.toLocaleString();
}

function countSwap() {
  swapCount += 1;
  swapCountEl.textContent = swapCount.toLocaleString();
}

function highlightLine(key) {
  activeCodeLine?.classList.remove("active");
  activeCodeLine = codeLines.get(key) ?? null;
  activeCodeLine?.classList.add("active");
}

// Highlights a line and, below full speed, pauses so it can be read
async function step(key, minimumPause = 0) {
  highlightLine(key);

  const speed = Number(sortSpeedValue);
  const pause = speed >= 10 ? 0 : ANIMATION_DURATION / (speed * speed);
  const duration = Math.max(pause, minimumPause);

  if (duration > 0) {
    await delayAnimation(duration);
  }
}

function showAlgorithmInfo(info) {
  document.getElementById("infoName").textContent = info.name;
  document.getElementById("infoDescription").textContent = info.description;

  for (const [name, value] of Object.entries(info.complexity)) {
    infoPanel.querySelector(`[data-complexity="${name}"]`).textContent = value;
  }

  codeLines = new Map();
  const lines = info.pseudocode.map(([key, text]) => {
    const line = document.createElement("span");
    line.className = "code-line";
    line.textContent = text;
    codeLines.set(key, line);
    return line;
  });
  document.getElementById("pseudocode").replaceChildren(...lines);

  infoPanel.classList.add("has-algorithm");
}
