async function quickSort(delay) {
  let blocks = document.querySelectorAll(".block");

  if (blocks.length > 250) {
    delay = delay / 8;
  }

  // disable menu
  disableMenu();
  startRun("quick");

  // reset results section
  document.getElementById("result").innerHTML = '';
  const result = document.getElementById("result");
  const res = document.createElement('h3');

  // check array is sorted or not
  const arr = Array.from(blocks, block => getValue(block));

  if (isSorted(arr)) {
    res.innerHTML = 'Array is already Sorted!!';
    result.appendChild(res);

    // enable menu
    enableMenu();
  } else {
    res.innerHTML = 'Quick Sorting Started...';
    result.appendChild(res);

    const start = performance.now();

    const stack = [0, blocks.length - 1];

    while (stack.length > 0) {
      const h = stack.pop();
      const l = stack.pop();

      await step("range");

      let p;
      const x = getValue(blocks[h]);
      let i = l - 1;

      blocks[h].style.backgroundColor = "#FF4949";
      await step("pivot");
      await new Promise(resolve =>
        setTimeout(() => {
          resolve();
        }, delay)
      );
      blocks[h].style.backgroundColor = "#58B7FF";

      for (let j = l; j <= h - 1; j++) {
        const bar = blocks[j];
        const barColor = bar.style.backgroundColor;
        bar.style.backgroundColor = "#FF4949";
        countComparison();
        await step("compare");
        bar.style.backgroundColor = barColor;

        if (getValue(bar) <= x) {
          i++;
          highlightLine("swap");
          await swap(blocks[i], blocks[j]);
          blocks = document.querySelectorAll(".block");
        }
      }

      blocks[i + 1].style.backgroundColor = "#FF4949";
      blocks[h].style.backgroundColor = "#FF4949";

      highlightLine("place");
      await swap(blocks[i + 1], blocks[h]);
      blocks = document.querySelectorAll(".block");

      await new Promise(resolve =>
        setTimeout(() => {
          resolve();
        }, 5 * delay)
      );

      blocks[i + 1].style.backgroundColor = "#58B7FF";
      blocks[h].style.backgroundColor = "#58B7FF";

      blocks[i + 1].style.backgroundColor = "#13CE66";
      blocks[h].style.backgroundColor = "#13CE66";

      if (i > 0 && h > 1) {
        blocks[i].style.backgroundColor = "#13CE66";
        blocks[h - 1].style.backgroundColor = "#13CE66";
      }
      p = i + 1;
      await step("split");

      if (p - 1 > l) {
        stack.push(l);
        stack.push(p - 1);
      }

      if (p + 1 < h) {
        stack.push(p + 1);
        stack.push(h);
      }
    }

    highlightLine(null);
    res.innerHTML = res.innerHTML + ` Sorting Complete!!`;
    const end = performance.now();
    const time = document.createElement('p');
    time.innerHTML = `Time taken: ${((end - start) / 1000).toFixed(4)} Sec `;
    res.appendChild(time);

    // enable menu and remove highlight
    enableMenu();
  }
}
