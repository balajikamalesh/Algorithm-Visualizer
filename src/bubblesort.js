function recordBubbleSort(recorder) {
  const { values } = recorder;
  recorder.startPhase("bubble");

  for (let i = 0; i < values.length - 1; i++) {
    recorder.step("outer");

    for (let j = 0; j < values.length - i - 1; j++) {
      recorder.compare("compare", j, j + 1);

      if (values[j] > values[j + 1]) {
        recorder.swap("swap", j, j + 1);
      }
    }

    recorder.markSorted(values.length - i - 1);
  }

  recorder.finishSort();
}
