// Both searches return the position of the target, or -1
function recordLinearSearch(recorder, target) {
  const { values } = recorder;
  recorder.startPhase("linear");

  for (let i = 0; i < values.length; i++) {
    recorder.compare("compare", i);

    if (values[i] === target) {
      recorder.step("found", [], { found: i });
      return i;
    }
  }

  recorder.step("missing");
  return -1;
}

function recordBinarySearch(recorder, target) {
  const { values } = recorder;

  if (!isSorted(values)) {
    recordQuickSort(recorder);
  }

  recorder.startPhase("binary");

  let low = 0;
  let high = values.length - 1;

  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    recorder.step("mid", [low, high]);
    recorder.compare("equal", middle);

    if (values[middle] === target) {
      recorder.step("found", [], { found: middle });
      return middle;
    }

    recorder.compare("less", middle);

    if (values[middle] < target) {
      low = middle + 1;
      recorder.step("right", low <= high ? [low, high] : []);
    } else {
      high = middle - 1;
      recorder.step("left", low <= high ? [low, high] : []);
    }
  }

  recorder.step("missing");
  return -1;
}
