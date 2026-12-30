// Algorithms run instantly on a Recorder, which lists every step they take.
// The player (player.js) then replays those steps forwards or backwards.
//
// A step is { line, active, found, comparison, swap, sorted }:
//   line        key of the pseudocode line being run
//   active      positions of the bars being looked at
//   found       position of a search match
//   comparison  true when the step counts as a comparison
//   swap        [i, j] when two different bars change places
//   sorted      positions that reach their final place on this step
class Recorder {
  constructor(values) {
    this.values = [...values];
    this.steps = [];
    this.phases = [];
    this.sortedPositions = new Set();
  }

  // Starts a new algorithm; binary search records a quick sort phase first
  startPhase(algorithm) {
    this.phases.push({ algorithm, start: this.steps.length });
  }

  step(line, active = [], extra = {}) {
    this.steps.push({ line, active, ...extra });
  }

  compare(line, ...positions) {
    this.step(line, positions, { comparison: true });
  }

  // Swapping a bar with itself moves nothing, so it is not counted
  swap(line, i, j) {
    if (i === j) {
      this.step(line, [i]);
      return;
    }

    [this.values[i], this.values[j]] = [this.values[j], this.values[i]];
    this.step(line, [i, j], { swap: [i, j] });
  }

  // Attaches to the latest step
  markSorted(...positions) {
    const added = positions.filter((position) => !this.sortedPositions.has(position));
    added.forEach((position) => this.sortedPositions.add(position));

    const latest = this.steps[this.steps.length - 1];
    latest.sorted = [...(latest.sorted ?? []), ...added];
  }

  finishSort() {
    this.step(null);
    this.markSorted(...this.values.keys());
  }
}
