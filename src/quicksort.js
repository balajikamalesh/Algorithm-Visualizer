function recordQuickSort(recorder) {
  const { values } = recorder;
  recorder.startPhase("quick");

  const ranges = [[0, values.length - 1]];

  while (ranges.length > 0) {
    const [low, high] = ranges.pop();
    recorder.step("range", [low, high]);
    recorder.step("pivot", [high]);

    const pivot = values[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
      recorder.compare("compare", j, high);

      if (values[j] <= pivot) {
        i++;
        recorder.swap("swap", i, j);
      }
    }

    const middle = i + 1;
    recorder.swap("place", middle, high);
    recorder.markSorted(middle);
    recorder.step("split");

    for (const [start, end] of [[low, middle - 1], [middle + 1, high]]) {
      if (start < end) {
        ranges.push([start, end]);
      } else if (start === end) {
        recorder.markSorted(start);
      }
    }
  }

  recorder.finishSort();
}
