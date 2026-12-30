function setMenuDisabled(disabled) {
  const elements = [
    document.getElementById("changeSize"),
    document.getElementById("genBlocks"),
    ...document.querySelectorAll(".algorithmButton"),
  ];

  elements.forEach((el) => {
    el.disabled = disabled;
    el.classList.toggle("disableClick", disabled);
  });
}

// Locks the menu while an algorithm is playing
function disableMenu() {
  setMenuDisabled(true);
}

function enableMenu() {
  setMenuDisabled(false);
}

function isSorted(arr) {
  return arr.every((val, i, array) => i === 0 || array[i - 1] <= val);
}

function getValue(block) {
  return parseInt(block.getAttribute('block-value'), 10);
}

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function getAllBlocks() {
  return Array.from(document.querySelectorAll('.block'));
}
