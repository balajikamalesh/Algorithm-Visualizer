// Replays the steps recorded for an algorithm: play, pause, step and scrub.
const RECORDERS = {
  bubble: recordBubbleSort,
  selection: recordSelectionSort,
  quick: recordQuickSort,
  insertion: recordInsertionSort,
  cocktail: recordCocktailSort,
  linear: recordLinearSearch,
  binary: recordBinarySearch,
};

// Tiny bar charts for the picker; the lit bars hint at what each algorithm looks at
const ALGORITHM_ICONS = {
  bubble: { heights: [45, 90, 60, 30, 100], lit: [1, 2] }, // neighbours
  selection: { heights: [70, 100, 25, 85, 50], lit: [2] }, // the smallest
  quick: { heights: [45, 30, 60, 100, 80], lit: [2] }, // the pivot
  insertion: { heights: [35, 60, 85, 45, 70], lit: [3] }, // the next to insert
  cocktail: { heights: [25, 70, 50, 80, 100], lit: [0, 4] }, // both ends
  linear: { heights: [60, 35, 80, 50, 95], lit: [0] }, // from the start
  binary: { heights: [20, 40, 60, 80, 100], lit: [2] }, // the middle
};

const MIN_STEPS_PER_SECOND = 2;
const MAX_STEPS_PER_SECOND = 350;
const MAX_SEARCH_STEPS_PER_SECOND = 6; // searches take few steps, so keep each one visible
const MANUAL_STEP_DURATION = 250; // ms
const WAVE_SWEEP = 600; // ms for the finish wave to cross all the bars
const WAVE_BAR_DURATION = 350; // ms each bar takes to rise and settle

const barContainer = document.getElementById("data-container");
const playButton = document.getElementById("playPause");
const stepBackButton = document.getElementById("stepBack");
const stepForwardButton = document.getElementById("stepForward");
const scrubber = document.getElementById("scrubber");
const stepLabel = document.getElementById("stepLabel");
const speedSlider = document.getElementById("changeSpeed");
const searchInput = document.getElementById("search");
const runMessage = document.getElementById("result");
const algorithmButtons = document.querySelectorAll(".algorithmButton");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let bars = []; // bar elements in their current left-to-right order
let run = null; // { name, steps, phases, result }
let position = 0; // how many steps have been applied
let comparisons = 0;
let swaps = 0;
let sortedBars = new Set(); // positions already in their final place
let litPositions = []; // positions coloured by the current step
let shownPhase = null;
let playing = false;
let frameRequest = null;
let resumeAfterScrub = false;
let waveAnimations = [];

algorithmButtons.forEach((button) => {
  decorateAlgorithmButton(button);
  button.addEventListener("click", () => startAlgorithm(button.dataset.algorithm));
});
// Pressing Enter in the search box would otherwise submit the form and reload the page
searchInput.form.addEventListener("submit", (event) => event.preventDefault());
playButton.addEventListener("click", () => (playing ? pause() : play()));
stepBackButton.addEventListener("click", () => stepBy(-1));
stepForwardButton.addEventListener("click", () => stepBy(1));
scrubber.addEventListener("input", () => {
  // Read this first: pausing redraws the scrubber at the old position
  const target = Number(scrubber.value);
  if (playing) {
    resumeAfterScrub = true;
    pause();
  }
  seek(target);
});
scrubber.addEventListener("change", () => {
  if (resumeAfterScrub && position < run.steps.length) {
    play();
  }
  resumeAfterScrub = false;
});

// Adds the bar icon and average time to a button that starts as just a name
function decorateAlgorithmButton(button) {
  const key = button.dataset.algorithm;
  const { name, complexity } = ALGORITHM_INFO[key];
  const { heights, lit } = ALGORITHM_ICONS[key];

  const icon = document.createElement("span");
  icon.className = "algorithm-icon";
  heights.forEach((height, index) => {
    const bar = document.createElement("span");
    bar.style.height = `${height}%`;
    bar.style.setProperty("--order", index);
    bar.classList.toggle("lit", lit.includes(index));
    icon.append(bar);
  });

  const cost = document.createElement("span");
  cost.className = "algorithm-cost";
  cost.textContent = complexity.average;

  const label = document.createElement("span");
  label.className = "algorithm-name";
  label.textContent = button.textContent;

  button.replaceChildren(icon, cost, label);
  button.setAttribute("aria-label", `${name}, average time ${complexity.average}`);
}

// Called whenever a new set of bars is generated
function loadBars(newBars) {
  unloadRun();
  bars = newBars;
  bars.forEach((bar, index) => paintBar(index));
}

function unloadRun() {
  pause();
  cancelFinishWave();
  run = null;
  position = 0;
  comparisons = 0;
  swaps = 0;
  sortedBars.clear();
  litPositions = [];
  shownPhase = null;
  resumeAfterScrub = false;
  highlightLine(null);
  setSelectedAlgorithm(null);
  updateControls();
}

function startAlgorithm(key) {
  const record = RECORDERS[key];
  const { name, isSearch } = ALGORITHM_INFO[key];

  const target = searchInput.value === "" ? null : Number(searchInput.value);
  const missingTarget = isSearch && target === null;
  searchInput.setAttribute("aria-invalid", missingTarget);
  if (missingTarget) {
    searchInput.focus();
    return;
  }

  unloadRun();
  bars.forEach((bar, index) => paintBar(index));
  // Settle any shuffle still in progress so the run starts from a still picture
  barContainer.getAnimations({ subtree: true }).forEach((animation) => animation.finish());

  const values = bars.map(getValue);

  if (!isSearch && isSorted(values)) {
    showAlgorithmInfo(ALGORITHM_INFO[key]);
    runMessage.textContent = "The array is already sorted. Randomize it to sort again.";
    return;
  }

  const recorder = new Recorder(values);
  const foundAt = record(recorder, target);

  let result = `${name}: complete`;
  if (isSearch) {
    result =
      foundAt === -1
        ? `${name}: ${target} is not in the array`
        : `${name}: found ${target} at index ${foundAt}`;
  }

  run = { name, steps: recorder.steps, phases: recorder.phases, result };
  setSelectedAlgorithm(key);

  // Playing disables the picker, which would drop keyboard focus, so hand it to Pause
  const startedFromPicker = [...algorithmButtons].includes(document.activeElement);
  play();
  if (startedFromPicker) {
    playButton.focus({ preventScroll: true });
  }
}

function play() {
  if (position === run.steps.length) {
    seek(0);
  }

  playing = true;
  disableMenu();
  render();

  let previousTime = performance.now();
  let pendingSteps = 0;

  function onFrame(time) {
    // Cap the gap so returning to a background tab does not skip ahead
    const elapsed = Math.min(Math.max(time - previousTime, 0), 100);
    previousTime = time;

    const rate = stepsPerSecond();
    pendingSteps += (elapsed / 1000) * rate;

    const wholeSteps = Math.floor(pendingSteps);
    if (wholeSteps > 0) {
      pendingSteps -= wholeSteps;
      setMoveDuration(Math.min(MANUAL_STEP_DURATION, 800 / rate));
      // Stop at a new phase so its first steps play at that phase's speed
      const nextPhase = run.phases.find((phase) => phase.start > position);
      seek(Math.min(position + wholeSteps, nextPhase?.start ?? Infinity));
    }

    if (position === run.steps.length) {
      pause();
      if (!ALGORITHM_INFO[currentPhase().algorithm].isSearch) {
        playFinishWave();
      }
      return;
    }
    frameRequest = requestAnimationFrame(onFrame);
  }

  frameRequest = requestAnimationFrame(onFrame);
}

function pause() {
  if (!playing) {
    return;
  }

  playing = false;
  cancelAnimationFrame(frameRequest);
  enableMenu();
  updateControls();
}

function stepBy(count) {
  resumeAfterScrub = false;
  pause();
  setMoveDuration(MANUAL_STEP_DURATION);
  seek(position + count);
}

// Speed 1-10 maps to a rate that rises by the same factor each notch
function stepsPerSecond() {
  const fraction = (Number(speedSlider.value) - 1) / 9;
  const rate =
    MIN_STEPS_PER_SECOND * (MAX_STEPS_PER_SECOND / MIN_STEPS_PER_SECOND) ** fraction;

  return ALGORITHM_INFO[currentPhase().algorithm].isSearch
    ? Math.min(rate, MAX_SEARCH_STEPS_PER_SECOND)
    : rate;
}

// Moves to any point in the run by applying or undoing the steps in between
function seek(target) {
  cancelFinishWave();
  const goal = Math.min(Math.max(target, 0), run.steps.length);
  if (Math.abs(goal - position) > 1 && !playing) {
    setMoveDuration(0);
  }

  const changed = new Set();

  while (position < goal) {
    applyStep(run.steps[position], 1, changed);
    position++;
  }
  while (position > goal) {
    position--;
    applyStep(run.steps[position], -1, changed);
  }

  render(changed);
}

function applyStep(step, direction, changed) {
  if (step.comparison) {
    comparisons += direction;
  }

  if (step.swap) {
    const [i, j] = step.swap;
    [bars[i], bars[j]] = [bars[j], bars[i]];
    swaps += direction;
    changed.add(i).add(j);
  }

  step.sorted?.forEach((index) => {
    if (direction > 0) {
      sortedBars.add(index);
    } else {
      sortedBars.delete(index);
    }
    changed.add(index);
  });
}

function currentPhase() {
  return run.phases.findLast((phase) => phase.start < position) ?? run.phases[0];
}

function render(changed = new Set()) {
  const step = run.steps[position - 1];
  const phase = currentPhase();

  if (phase !== shownPhase) {
    shownPhase = phase;
    showAlgorithmInfo(ALGORITHM_INFO[phase.algorithm]);
    bars.forEach((bar, index) => changed.add(index));
  }

  litPositions.forEach((index) => changed.add(index));
  litPositions = step ? [...step.active] : [];
  if (step?.found !== undefined) {
    litPositions.push(step.found);
  }
  litPositions.forEach((index) => changed.add(index));

  changed.forEach((index) => paintBar(index, step));
  highlightLine(step?.line);
  updateControls();
}

function paintBar(index, step) {
  const bar = bars[index];
  let state = "";

  if (step?.found === index) {
    state = "found";
  } else if (step?.active.includes(index)) {
    state = "active";
  } else if (sortedBars.has(index) && !ALGORITHM_INFO[shownPhase.algorithm].isSearch) {
    state = "sorted";
  }

  bar.dataset.state = state;
  bar.style.transform = `translateX(${index * 100}%)`;
}

// Sweeps a brighter green across the bars, left to right
function playFinishWave() {
  if (reducedMotion.matches) {
    return;
  }

  waveAnimations = bars.map((bar, index) =>
    bar.animate([{ offset: 0.5, backgroundColor: "#7dffb5", scale: "1 1.08" }], {
      duration: WAVE_BAR_DURATION,
      delay: (index / bars.length) * WAVE_SWEEP,
      easing: "ease-in-out",
    })
  );
}

function cancelFinishWave() {
  waveAnimations.forEach((animation) => animation.cancel());
  waveAnimations = [];
}

function setMoveDuration(milliseconds) {
  // Below about two frames a transition only blurs the movement
  const duration = reducedMotion.matches || milliseconds < 32 ? 0 : milliseconds;
  barContainer.style.setProperty("--move-duration", `${duration}ms`);
}

function updateControls() {
  const total = run?.steps.length ?? 0;
  const atEnd = position === total;

  // Counts cover the current phase only, so a search excludes its sort
  const phaseBase = run ? countsBefore(currentPhase()) : { comparisons: 0, swaps: 0 };
  showStats(comparisons - phaseBase.comparisons, swaps - phaseBase.swaps);

  playButton.disabled = !run;
  stepBackButton.disabled = !run || position === 0;
  stepForwardButton.disabled = !run || atEnd;
  scrubber.disabled = !run;
  scrubber.max = total;
  scrubber.value = position;
  scrubber.setAttribute("aria-valuetext", `Step ${position} of ${total}`);
  stepLabel.textContent = `${position.toLocaleString()} / ${total.toLocaleString()}`;

  const playLabel = playing ? "Pause" : run && atEnd ? "Replay" : "Play";
  playButton.setAttribute("aria-label", playLabel);
  playButton.title = playLabel;
  playButton.classList.toggle("is-playing", playing);

  let message = "Choose an algorithm to start.";
  if (run) {
    message = atEnd ? run.result : `${run.name}: ${playing ? "running" : "paused"}`;
  }
  if (runMessage.textContent !== message) {
    runMessage.textContent = message;
  }
}

// Totals reached before a phase began, worked out once per phase
function countsBefore(phase) {
  if (!phase.base) {
    const earlier = run.steps.slice(0, phase.start);
    phase.base = {
      comparisons: earlier.filter((step) => step.comparison).length,
      swaps: earlier.filter((step) => step.swap).length,
    };
  }
  return phase.base;
}

function setSelectedAlgorithm(key) {
  algorithmButtons.forEach((button) => {
    if (button.dataset.algorithm === key) {
      button.setAttribute("aria-current", "true");
    } else {
      button.removeAttribute("aria-current");
    }
  });
}
