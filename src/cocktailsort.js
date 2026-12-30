function recordCocktailSort(recorder) {
  const { values } = recorder;
  recorder.startPhase("cocktail");

  let swapped = true;
  let start = 0;
  let end = values.length - 1;

  while (swapped) {
    swapped = false;
    recorder.step("outer");

    for (let i = start; i < end; i++) {
      recorder.compare("compareForward", i, i + 1);

      if (values[i] > values[i + 1]) {
        recorder.swap("swapForward", i, i + 1);
        swapped = true;
      }
    }

    recorder.step("check");
    if (!swapped) {
      break;
    }

    swapped = false;
    recorder.step("shrinkEnd");
    recorder.markSorted(end);
    end--;

    for (let j = end - 1; j >= start; j--) {
      recorder.compare("compareBackward", j, j + 1);

      if (values[j] > values[j + 1]) {
        recorder.swap("swapBackward", j, j + 1);
        swapped = true;
      }
    }

    recorder.step("shrinkStart");
    recorder.markSorted(start);
    start++;
  }

  recorder.finishSort();
}
