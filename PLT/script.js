const materialTable = {
  rock: { label: 'Rock', exponent: 0.45 }
};

const sampleConfig = {
  diametral: {
    label: 'Diametral core',
    description: 'Core loaded across its diameter. AS 4133.4.1 uses the core diameter directly for equivalent core diameter.',
    parameterImage: 'assets/diametral-parameters.png',
    parameterCaption: 'Diametral loading parameters for a cylindrical core specimen.',
    fields: [
      { id: 'diameter', label: 'Core diameter, D (mm)' }
    ]
  },
  axial: {
    label: 'Axial core',
    description: 'Core loaded along its axis. Equivalent diameter is calculated from the D by W cross-sectional area through the loading points.',
    parameterImage: 'assets/axial-parameters.png',
    parameterCaption: 'Axial loading parameters for a cylindrical core specimen.',
    fields: [
      { id: 'diameter', label: 'Core diameter, D (mm)' },
      { id: 'width', label: 'Measured width, W (mm)' }
    ]
  },
  block: {
    label: 'Block',
    description: 'Block specimen with width and thickness dimensions across the failure plane. Equivalent diameter is calculated from the cross-sectional area.',
    parameterImage: 'assets/other-parameters.png',
    parameterCaption: 'Block specimen parameters for an equivalent core diameter calculation.',
    fields: [
      { id: 'width', label: 'Width, W (mm)' },
      { id: 'thickness', label: 'Minimum cross-section thickness, D (mm)' }
    ]
  },
  irregular: {
    label: 'Irregular lump',
    description: 'Irregular specimen approximated by a mean failure-plane width and thickness. Equivalent diameter is calculated from the approximate area.',
    parameterImage: 'assets/other-parameters.png',
    parameterCaption: 'Irregular lump parameters for an equivalent core diameter calculation.',
    fields: [
      { id: 'width', label: 'Approx. width, W (mm)' },
      { id: 'thickness', label: 'Minimum cross-section thickness, D (mm)' }
    ]
  }
};

const typeSelect = document.getElementById('sampleType');
const rockTypeInput = document.getElementById('rockType');
const dynamicInputs = document.getElementById('dynamicInputs');
const peakLoadInput = document.getElementById('peakLoad');
const loadUnit = document.getElementById('loadUnit');
const resultsContainer = document.getElementById('results');

function inputMarkup(typeKey) {
  const config = sampleConfig[typeKey];
  return config.fields
    .map(
      (field) => `
        <div class="field-group">
          <label for="${field.id}">${field.label}</label>
          <input id="${field.id}" type="number" step="0.01" />
        </div>
      `
    )
    .join('');
}

function renderTypeInputs() {
  const key = typeSelect.value;
  dynamicInputs.innerHTML = inputMarkup(key);
}

function validatePositive(value, label) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error(`${label} must be greater than zero.`);
  }
  return num;
}

function calculateEquivalentDiameter(typeKey, values) {
  switch (typeKey) {
    case 'diametral':
      return validatePositive(values.diameter, 'Core diameter');
    case 'axial':
      const axialArea = validatePositive(values.diameter, 'Core diameter') *
        validatePositive(values.width, 'Measured width');
      return Math.sqrt((4 * axialArea) / Math.PI);
    case 'block':
    case 'irregular':
      const area = validatePositive(values.width, 'Width') * validatePositive(values.thickness, 'Thickness');
      return Math.sqrt((4 * area) / Math.PI);
    default:
      throw new Error('Unsupported sample type.');
  }
}

function formatNumber(value, digits = 3) {
  return Number(value).toFixed(digits);
}

function buildParameterFigure(typeKey) {
  const config = sampleConfig[typeKey];
  return `
    <figure class="parameter-figure">
      <figcaption>Specimen parameters — ${config.parameterCaption}</figcaption>
      <img src="${config.parameterImage}" alt="${config.parameterCaption}" />
    </figure>
  `;
}

function calculate() {
  try {
    const typeKey = typeSelect.value;
    const rockType = rockTypeInput.value.trim();
    if (!rockType) {
      throw new Error('Select or enter a rock type.');
    }
    const rawValues = {};
    sampleConfig[typeKey].fields.forEach((field) => {
      rawValues[field.id] = document.getElementById(field.id).value;
    });

    const loadValue = validatePositive(peakLoadInput.value, 'Peak load');
    const loadInNewtons = loadUnit.value === 'kN' ? loadValue * 1000 : loadValue;

    const geometryValues = {};
    sampleConfig[typeKey].fields.forEach((field) => {
      geometryValues[field.id] = Number(rawValues[field.id]);
    });

    const de = calculateEquivalentDiameter(typeKey, geometryValues);
    const isIndex = loadInNewtons / (de * de);
    const material = materialTable.rock;
    const sizeCorrection = Math.pow(de / 50, material.exponent);
    const is50 = isIndex * sizeCorrection;

    const resultMarkup = `
      <div class="result-card">
        <div class="summary-grid">
          <div class="metric">
            <span class="label">Sample type</span>
            <strong>${sampleConfig[typeKey].label}</strong>
          </div>
          <div class="metric">
            <span class="label">Rock type</span>
            <strong>${escapeHtml(rockType)}</strong>
          </div>
          <div class="metric">
            <span class="label">Peak load</span>
            <strong>${formatNumber(loadValue, 2)} ${loadUnit.value}</strong>
          </div>
          <div class="metric">
            <span class="label">Equivalent diameter, De</span>
            <strong>${formatNumber(de, 2)} mm</strong>
          </div>
          <div class="metric">
            <span class="label">Is</span>
            <strong>${formatNumber(isIndex, 3)} MPa</strong>
          </div>
          <div class="metric">
            <span class="label">Correction factor</span>
            <strong>${formatNumber(sizeCorrection, 4)}</strong>
          </div>
          <div class="metric">
            <span class="label">Size exponent, m</span>
            <strong>${material.exponent.toFixed(2)}</strong>
          </div>
          <div class="metric">
            <span class="label">Is(50)</span>
            <strong>${formatNumber(is50, 3)} MPa</strong>
          </div>
        </div>

        <div class="formula-box">
          <h3>Calculation summary</h3>
          <div class="equation">Is = P / De²</div>
          <div>${formatNumber(loadInNewtons, 2)} N / (${formatNumber(de, 2)} mm)² = ${formatNumber(isIndex, 3)} MPa</div>
          <div class="equation">Is(50) = Is × (De / 50)^m</div>
          <div>${formatNumber(isIndex, 3)} × (${formatNumber(de, 2)} / 50)^${material.exponent.toFixed(2)} = ${formatNumber(is50, 3)} MPa</div>
        </div>

        ${buildParameterFigure(typeKey)}

        <p class="note">AS 4133.4.1 size correction uses De/50 and the standard rock exponent, m = 0.45.</p>
        <p class="note">${sampleConfig[typeKey].description}</p>
      </div>
    `;

    resultsContainer.classList.remove('results-empty');
    resultsContainer.innerHTML = resultMarkup;
  } catch (error) {
    resultsContainer.classList.remove('results-empty');
    resultsContainer.innerHTML = `<div class="error">${error.message}</div>`;
  }
}

function resetForm() {
  typeSelect.value = 'diametral';
  rockTypeInput.value = '';
  peakLoadInput.value = '';
  loadUnit.value = 'kN';
  renderTypeInputs();
  resultsContainer.innerHTML = 'Select a sample type and enter the test data to calculate the point load strength index.';
  resultsContainer.classList.add('results-empty');
}

typeSelect.addEventListener('change', () => {
  renderTypeInputs();
  resultsContainer.innerHTML = 'Select a sample type and enter the test data to calculate the point load strength index.';
  resultsContainer.classList.add('results-empty');
});

function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = value;
  return element.innerHTML;
}

document.getElementById('calculateBtn').addEventListener('click', calculate);
document.getElementById('resetBtn').addEventListener('click', resetForm);

renderTypeInputs();
