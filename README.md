# Algorithm Visualizer 🔍📊

A lightweight, browser-based visualizer that demonstrates common sorting and searching algorithms with an interactive slider and step-by-step animations. It's perfect for learners, educators, and anyone who wants to intuitively understand how algorithms operate on arrays.

---

## Features ✅

- Visualizes multiple algorithms: Bubble Sort, Cocktail Sort, Insertion Sort, Selection Sort, Quick Sort, and Searching.
- Algorithm picker grouped into sorts and searches, usable from the keyboard.
- Light and dark themes that follow your system, with a toggle that remembers your choice.
- Layout that adapts from phones to wide screens.
- Interactive slider to control array size and animation speed.
- Step-by-step visual animation of comparisons and swaps.
- Playback controls: play, pause, step forward and back, and a scrubber.
- Bars glide when shuffled or resized, and a wave marks a finished sort. Both are skipped if your system asks for reduced motion.
- Live comparison and swap counts.
- Info panel with a description, complexity and pseudocode that highlights the current line.
- No build tooling — works in any modern browser.

---

## Demo

Open `index.html` in your browser (double-click or serve with a simple HTTP server) and interact with the UI to:

- Generate a new random array
- Change the array size and animation speed
- Select an algorithm and start the visualization

---

## Project Structure 🔧

- `index.html` — main page and UI
- `assets/` — static assets (icons, images)
- `src/` — algorithm implementations and UI scripts
  - `styles.css` — styling for the visualizer
  - `bubblesort.js`
  - `cocktailsort.js`
  - `insertionsort.js`
  - `insights.js` — live stats and info panel
  - `player.js` — replays recorded steps and runs the playback controls
  - `quicksort.js`
  - `recorder.js` — records the steps an algorithm takes
  - `searching.js`
  - `selectionsort.js`
  - `sliderEvent.js`
  - `theme.js` — light/dark toggle
  - `utilityFunctions.js`

---

## How to run (local) ▶️

Option 1 — Open locally
1. Double-click `index.html` to open in your browser.

Option 2 — Serve with a simple HTTP server

---

## How to Use 💡

1. Use the sliders to set the array size and speed.
2. Click an algorithm to run it. For a search, enter a number first.
3. Pause, step through or drag the scrubber to move to any point in the run.
4. Click **Randomize** to start again with new data.

---

## Contributing 🤝

Contributions are welcome! Suggestions:

- Add more algorithms (e.g., Merge Sort, Heap Sort)
- Improve performance for large arrays
- Add keyboard accessibility or touchscreen support
- Add tests for algorithm correctness

Please open an issue or submit a pull request with a clear description of your change.

---

## Acknowledgements

Inspired by common educational algorithm visualizers and built for simplicity and clarity. If you find the project useful, consider starring the repo.

