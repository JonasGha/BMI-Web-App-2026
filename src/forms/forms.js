const weightForm = document.querySelector('#weight-form');
const weightInput = document.querySelector('#weight');
const heightInput = document.querySelector('#height');
const weightResult = document.querySelector('#weight-result');
const submitButton = weightForm.querySelector('button[type="submit"]');

const LIMITS = {
  weight: { min: 0.1, max: 500, message: 'Bitte ein Gewicht zwischen 0,1 und 500 kg eingeben.' },
  height: { min: 50, max: 260, message: 'Bitte eine Körpergröße zwischen 50 und 260 cm eingeben.' },
};

let currentSettings = {};

function setFieldError(input, message) {
  const output = document.querySelector(`#${input.id}-error`);
  if (output) output.textContent = message;
  if (message) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function validateField(input) {
  const { min, max, message } = LIMITS[input.name];
  const value = input.valueAsNumber;
  const valid = Number.isFinite(value) && value >= min && value <= max;
  setFieldError(input, valid ? '' : message);
  return valid;
}

function showStatus(message, type = '') {
  weightResult.textContent = message;
  weightResult.classList.toggle('weight-status--success', type === 'success');
  weightResult.classList.toggle('weight-status--error', type === 'error');
}

const formatNumber = (value, digits) => value.toLocaleString('de-DE', {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits,
});

async function loadSettings() {
  try {
    currentSettings = await BmiStorage.getSettings();
    if (currentSettings.theme) document.documentElement.setAttribute('data-theme', currentSettings.theme);
    if (currentSettings.height) heightInput.value = currentSettings.height;
  } catch (error) {
    showStatus(`Einstellungen konnten nicht geladen werden: ${error.message}`, 'error');
  }
}

weightForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const weightValid = validateField(weightInput);
  const heightValid = validateField(heightInput);
  if (!weightValid || !heightValid) {
    (weightValid ? heightInput : weightInput).focus();
    return;
  }

  submitButton.disabled = true;
  try {
    const height = String(heightInput.valueAsNumber);
    // Die Größe gehört zum Profil: geänderte Werte in den Einstellungen sichern,
    // damit die BMI-Berechnung (lokal und in der API) sie verwendet.
    if (String(currentSettings.height ?? '') !== height) {
      currentSettings = { ...currentSettings, height };
      await BmiStorage.saveSettings(currentSettings);
    }

    const entry = await BmiStorage.saveWeight(weightInput.valueAsNumber);
    const bmi = Number(entry?.bmi);
    showStatus(
      Number.isFinite(bmi)
        ? `Gespeichert – BMI ${formatNumber(bmi, 1)} (${entry.category}). Du findest den Eintrag in der Tabelle.`
        : 'Gewicht gespeichert – du findest es in der Tabelle.',
      'success',
    );
    weightInput.value = '';
  } catch (error) {
    showStatus(`Speichern fehlgeschlagen: ${error.message}`, 'error');
  } finally {
    submitButton.disabled = false;
  }
});

[weightInput, heightInput].forEach((input) => {
  input.addEventListener('input', () => {
    setFieldError(input, '');
    showStatus('');
  });
});

loadSettings();
