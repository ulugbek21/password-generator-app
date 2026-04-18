const outputEl = document.getElementById("passwordOutput");
const lengthInput = document.getElementById("lengthInput");
const lengthValue = document.getElementById("lengthValue");
const copyBtn = document.getElementById("copyBtn");
const copyText = document.getElementById("copyText");
const generateBtn = document.getElementById("generateBtn");
const strengthText = document.getElementById("strengthText");
const bars = Array.from(document.querySelectorAll(".bar"));
const includeUpper = document.getElementById("includeUpper");
const includeLower = document.getElementById("includeLower");
const includeNumbers = document.getElementById("includeNumbers");
const includeSymbols = document.getElementById("includeSymbols");

const SYMBOLS = "!@#$%^&*()_+-=[]{};:,.<>?";

function updateSliderFill() {
  const value = Number(lengthInput.value);
  const min = Number(lengthInput.min);
  const max = Number(lengthInput.max);
  const percentage = ((value - min) / (max - min)) * 100;
  lengthInput.style.background =
    `linear-gradient(to right, var(--accent) ${percentage}%, var(--track) ${percentage}%)`;
  lengthValue.value = String(value);
}

function getSelectedSets() {
  const sets = [];
  if (includeUpper.checked) {
    sets.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  }
  if (includeLower.checked) {
    sets.push("abcdefghijklmnopqrstuvwxyz");
  }
  if (includeNumbers.checked) {
    sets.push("0123456789");
  }
  if (includeSymbols.checked) {
    sets.push(SYMBOLS);
  }
  return sets;
}

function getRandomChar(characterSet) {
  const index = Math.floor(Math.random() * characterSet.length);
  return characterSet[index];
}

function shuffleString(value) {
  const array = value.split("");
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array.join("");
}

function generatePassword() {
  const selectedSets = getSelectedSets();
  if (selectedSets.length === 0) {
    return "";
  }

  const targetLength = Number(lengthInput.value);
  const allChars = selectedSets.join("");
  let password = "";

  for (const set of selectedSets) {
    password += getRandomChar(set);
  }

  while (password.length < targetLength) {
    password += getRandomChar(allChars);
  }

  return shuffleString(password).slice(0, targetLength);
}

function evaluateStrength() {
  const selectedCount = getSelectedSets().length;
  const length = Number(lengthInput.value);
  let score = 0;

  if (selectedCount >= 1) score += 1;
  if (selectedCount >= 2) score += 1;
  if (selectedCount >= 3) score += 1;
  if (length >= 12) score += 1;

  const strengthMap = [
    { label: "Too weak!", color: "var(--danger)", filled: 1 },
    { label: "Weak", color: "var(--warn)", filled: 2 },
    { label: "Medium", color: "var(--mid)", filled: 3 },
    { label: "Strong", color: "var(--accent)", filled: 4 }
  ];

  const current = strengthMap[Math.max(0, score - 1)] ?? strengthMap[0];
  strengthText.textContent = current.label;

  bars.forEach((bar, index) => {
    if (index < current.filled) {
      bar.style.background = current.color;
      bar.style.borderColor = current.color;
    } else {
      bar.style.background = "transparent";
      bar.style.borderColor = "var(--text)";
    }
  });
}

function renderPassword(password) {
  if (!password) {
    outputEl.textContent = "Select at least one option";
    outputEl.dataset.empty = "true";
    return;
  }
  outputEl.textContent = password;
  outputEl.dataset.empty = "false";
}

async function copyPassword() {
  const password = outputEl.textContent;
  if (!password || outputEl.dataset.empty === "true") {
    return;
  }

  try {
    await navigator.clipboard.writeText(password);
    copyText.textContent = "Copied";
    setTimeout(() => {
      copyText.textContent = "Copy";
    }, 1300);
  } catch (error) {
    copyText.textContent = "Failed";
  }
}

function regenerate() {
  const password = generatePassword();
  renderPassword(password);
  evaluateStrength();
}

lengthInput.addEventListener("input", () => {
  updateSliderFill();
  evaluateStrength();
});
generateBtn.addEventListener("click", regenerate);
copyBtn.addEventListener("click", copyPassword);
[includeUpper, includeLower, includeNumbers, includeSymbols].forEach((checkbox) => {
  checkbox.addEventListener("change", evaluateStrength);
});

updateSliderFill();
regenerate();