function recordInsertionSort(recorder) {
  const { values } = recorder;
  recorder.startPhase("insertion");

  for (let i = 1; i < values.length; i++) {
    recorder.step("outer", [i]);

    for (let j = i; j > 0; j--) {
      recorder.compare("compare", j, j - 1);

      if (values[j] >= values[j - 1]) {
        break;
      }

      recorder.swap("swap", j, j - 1);
    }
  }

  recorder.finishSort();
}
