function recordSelectionSort(recorder) {
  const { values } = recorder;
  recorder.startPhase("selection");

  for (let i = 0; i < values.length - 1; i++) {
    recorder.step("outer", [i]);
    let min = i;

    for (let j = i + 1; j < values.length; j++) {
      recorder.compare("compare", j, min);

      if (values[j] < values[min]) {
        min = j;
        recorder.step("update", [min]);
      }
    }

    recorder.swap("swap", i, min);
    recorder.markSorted(i);
  }

  recorder.finishSort();
}
