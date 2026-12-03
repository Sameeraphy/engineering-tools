const SIEVES = [
  { label: "75 μm", sizeMicrons: 75 },
  { label: "150 μm", sizeMicrons: 150 },
  { label: "212 μm", sizeMicrons: 212 },
  { label: "300 μm", sizeMicrons: 300 },
  { label: "425 μm", sizeMicrons: 425 },
  { label: "600 μm", sizeMicrons: 600 },
  { label: "1.18 mm", sizeMicrons: 1180 },
  { label: "2.36 mm", sizeMicrons: 2360 },
  { label: "4.75 mm", sizeMicrons: 4750 },
  { label: "6.70 mm", sizeMicrons: 6700 },
  { label: "9.50 mm", sizeMicrons: 9500 },
  { label: "13.2 mm", sizeMicrons: 13200 },
  { label: "19.0 mm", sizeMicrons: 19000 },
  { label: "26.5 mm", sizeMicrons: 26500 },
  { label: "37.5 mm", sizeMicrons: 37500 },
  { label: "63.0 mm", sizeMicrons: 63000 },
  { label: "75.0 mm", sizeMicrons: 75000 },
  { label: "200 mm", sizeMicrons: 200000 }
];

const FRACTIONS = [
  { label: "Clay", min: 1, max: 2, color: "#b89c87" },
  { label: "Silt", min: 2, max: 75, color: "#d1b6c7" },
  { label: "Fine sand", min: 75, max: 210, color: "#f5d8a4" },
  { label: "Medium sand", min: 210, max: 600, color: "#efd08a" },
  { label: "Coarse sand", min: 600, max: 2360, color: "#e6c26f" },
  { label: "Fine gravel", min: 2360, max: 6700, color: "#acd4c3" },
  { label: "Medium gravel", min: 6700, max: 19000, color: "#86c6b0" },
  { label: "Coarse gravel", min: 19000, max: 63000, color: "#62af95" },
  { label: "Cobbles", min: 63000, max: 200000, color: "#91b9dd" },
  { label: "Boulders", min: 200000, max: 250000, color: "#719cc8" }
];

const COLORS = [
  "#5b50c6",
  "#d1495b",
  "#168aad",
  "#e07a1f",
  "#2a9d6f",
  "#8f3faf",
  "#8b6f47",
  "#cc3f91"
];

const STORAGE_KEY = "psd-plotter-state-v2";
const tableHead = document.getElementById("tableHead");
const tableBody = document.getElementById("tableBody");
const dataTab = document.getElementById("dataTab");
const chartTab = document.getElementById("chartTab");
const dataPanel = document.getElementById("dataPanel");
const chartPanel = document.getElementById("chartPanel");
const validationMessage = document.getElementById("validationMessage");
const chartContainer = document.getElementById("chartContainer");
const chartLegend = document.getElementById("chartLegend");
const chartSummary = document.getElementById("chartSummary");
const exportChartButton = document.getElementById("exportChartButton");
const printButton = document.getElementById("printButton");

let samples = [];

function createSample(index) {
  return {
    name: `Sample ${index}`,
    values: Array(SIEVES.length).fill("")
  };
}

function defaultSamples() {
  return [createSample(1)];
}

function escapeHtml(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (
      saved &&
      Array.isArray(saved.samples) &&
      saved.samples.every(
        (sample) =>
          typeof sample.name === "string" &&
          Array.isArray(sample.values) &&
          sample.values.length === SIEVES.length
      )
    ) {
      samples = saved.samples;
      return;
    }
  } catch (error) {
    console.warn("Could not restore the saved PSD worksheet.", error);
  }
  samples = defaultSamples();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ samples }));
  } catch (error) {
    console.warn("Could not save the PSD worksheet in this browser.", error);
  }
}

function renderTable() {
  tableHead.innerHTML = `
    <tr>
      <th class="sample-column" scope="col">Sample name</th>
      ${SIEVES.map(
        (sieve) => `
          <th scope="col">
            ${sieve.label}
            <span>percentage passing</span>
          </th>
        `
      ).join("")}
    </tr>
  `;

  tableBody.innerHTML = samples
    .map(
      (sample, sampleIndex) => `
        <tr data-sample-index="${sampleIndex}">
          <td class="sample-column">
            <div class="sample-cell-wrap">
              <input
                class="sample-input"
                data-field="name"
                data-sample="${sampleIndex}"
                value="${escapeHtml(sample.name)}"
                maxlength="80"
                aria-label="Sample ${sampleIndex + 1} name"
              />
              <button
                class="remove-sample"
                type="button"
                data-remove-sample="${sampleIndex}"
                aria-label="Remove ${escapeHtml(sample.name || `sample ${sampleIndex + 1}`)}"
                title="Remove sample"
              >×</button>
            </div>
          </td>
          ${SIEVES.map(
            (sieve, sieveIndex) => `
              <td>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  inputmode="decimal"
                  data-field="value"
                  data-sample="${sampleIndex}"
                  data-sieve="${sieveIndex}"
                  value="${escapeHtml(sample.values[sieveIndex])}"
                  aria-label="${sieve.label} percentage passing for ${escapeHtml(
                    sample.name || `sample ${sampleIndex + 1}`
                  )}"
                />
              </td>
            `
          ).join("")}
        </tr>
      `
    )
    .join("");

  tableBody.querySelectorAll(".remove-sample").forEach((button) => {
    button.disabled = samples.length === 1;
  });
}

function showMessage(message, type = "") {
  validationMessage.textContent = message;
  validationMessage.className = `validation-message${message ? " is-visible" : ""}${
    type ? ` is-${type}` : ""
  }`;
}

function updateSampleFromInput(input) {
  const sampleIndex = Number(input.dataset.sample);
  if (input.dataset.field === "name") {
    samples[sampleIndex].name = input.value;
    const displayName = input.value.trim() || `sample ${sampleIndex + 1}`;
    tableBody
      .querySelectorAll(`[data-field="value"][data-sample="${sampleIndex}"]`)
      .forEach((valueInput) => {
        const sieve = SIEVES[Number(valueInput.dataset.sieve)];
        valueInput.setAttribute(
          "aria-label",
          `${sieve.label} percentage passing for ${displayName}`
        );
      });
    const removeButton = tableBody.querySelector(
      `[data-remove-sample="${sampleIndex}"]`
    );
    removeButton?.setAttribute("aria-label", `Remove ${displayName}`);
  } else {
    samples[sampleIndex].values[Number(input.dataset.sieve)] = input.value;
  }
  saveState();
}

function pasteTableData(event) {
  const target = event.target.closest("input[data-sample]");
  if (!target || !event.clipboardData) return;

  const rows = event.clipboardData
    .getData("text/plain")
    .replace(/\r/g, "")
    .split("\n")
    .filter((row) => row.length > 0)
    .map((row) => row.split("\t"));

  if (rows.length === 1 && rows[0].length === 1) return;

  event.preventDefault();
  const startRow = Number(target.dataset.sample);
  const startColumn = target.dataset.field === "name" ? -1 : Number(target.dataset.sieve);
  const requiredRows = startRow + rows.length;
  while (samples.length < requiredRows) {
    samples.push(createSample(samples.length + 1));
  }

  rows.forEach((cells, rowOffset) => {
    const sample = samples[startRow + rowOffset];
    cells.forEach((value, columnOffset) => {
      const column = startColumn + columnOffset;
      if (column === -1) {
        sample.name = value.trim();
      } else if (column >= 0 && column < SIEVES.length) {
        sample.values[column] = value.trim();
      }
    });
  });

  saveState();
  renderTable();
  showMessage(`${rows.length} row${rows.length === 1 ? "" : "s"} pasted into the worksheet.`);
}

function validateSamples() {
  const errors = [];
  const series = [];

  tableBody.querySelectorAll(".is-invalid").forEach((input) => {
    input.classList.remove("is-invalid");
  });

  samples.forEach((sample, sampleIndex) => {
    const points = [];
    const name = sample.name.trim() || `Sample ${sampleIndex + 1}`;
    let previousPassing = -Infinity;

    SIEVES.forEach((sieve, sieveIndex) => {
      const raw = String(sample.values[sieveIndex]).trim();
      if (!raw) return;

      const input = tableBody.querySelector(
        `[data-field="value"][data-sample="${sampleIndex}"][data-sieve="${sieveIndex}"]`
      );
      const value = Number(raw);

      if (!Number.isFinite(value) || value < 0 || value > 100) {
        errors.push(`${name}: ${sieve.label} must be between 0% and 100%.`);
        input?.classList.add("is-invalid");
        return;
      }

      if (value < previousPassing - 0.001) {
        errors.push(
          `${name}: percentage passing at ${sieve.label} is lower than the previous smaller sieve result.`
        );
        input?.classList.add("is-invalid");
        return;
      }

      previousPassing = value;
      points.push({
        x: sieve.sizeMicrons,
        y: value,
        sieve: sieve.label
      });
    });

    if (points.length === 0) return;
    if (points.length < 2) {
      errors.push(`${name}: enter at least two tested sieve results to create a curve.`);
      return;
    }

    series.push({
      name,
      points,
      color: COLORS[series.length % COLORS.length]
    });
  });

  if (series.length === 0 && errors.length === 0) {
    errors.push("Enter at least one sample with two or more percentage-passing results.");
  }

  return { series, errors };
}

function switchTab(tab) {
  const showChart = tab === "chart";
  dataPanel.hidden = showChart;
  chartPanel.hidden = !showChart;
  dataTab.classList.toggle("is-active", !showChart);
  chartTab.classList.toggle("is-active", showChart);
  dataTab.setAttribute("aria-selected", String(!showChart));
  chartTab.setAttribute("aria-selected", String(showChart));
}

function logPosition(value, min, max, start, length) {
  return start + ((Math.log10(value) - Math.log10(min)) / (Math.log10(max) - Math.log10(min))) * length;
}

function tickLabel(value) {
  if (value >= 1000000) return `${Number((value / 1000000).toFixed(2))}M`;
  if (value >= 1000) return `${Number((value / 1000).toFixed(2))}k`;
  return `${value}`;
}

function buildSvg(series) {
  const width = 1240;
  const height = 760;
  const margin = { top: 104, right: 34, bottom: 92, left: 78 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const minX = 1;
  const maxX = 250000;
  const x = (value) => logPosition(value, minX, maxX, margin.left, plotWidth);
  const y = (value) => margin.top + ((100 - value) / 100) * plotHeight;
  const majorTicks = [1, 10, 100, 1000, 10000, 100000];
  const minorTicks = [];

  for (let decade = 1; decade < maxX; decade *= 10) {
    [2, 5].forEach((multiplier) => {
      const tick = decade * multiplier;
      if (tick > minX && tick < maxX) minorTicks.push(tick);
    });
  }

  const fractions = FRACTIONS.map(
    (fraction) => `
      <rect
        x="${x(Math.max(fraction.min, minX))}"
        y="${margin.top}"
        width="${x(Math.min(fraction.max, maxX)) - x(Math.max(fraction.min, minX))}"
        height="${plotHeight}"
        fill="${fraction.color}"
        opacity="0.11"
      />
      <rect
        x="${x(Math.max(fraction.min, minX))}"
        y="${margin.top - 58}"
        width="${x(Math.min(fraction.max, maxX)) - x(Math.max(fraction.min, minX))}"
        height="${58}"
        fill="${fraction.color}"
        opacity="0.42"
      />
      <text
        x="${(x(Math.max(fraction.min, minX)) + x(Math.min(fraction.max, maxX))) / 2}"
        y="${margin.top - 24}"
        text-anchor="middle"
        font-size="${fraction.label.length > 10 ? 10 : 11}"
        font-weight="650"
        fill="#20212a"
      >${fraction.label}</text>
      <line
        x1="${x(Math.min(fraction.max, maxX))}"
        y1="${margin.top - 58}"
        x2="${x(Math.min(fraction.max, maxX))}"
        y2="${margin.top + plotHeight}"
        stroke="#8b8b95"
        stroke-width="0.8"
        opacity="0.45"
      />
    `
  ).join("");

  const minorGrid = minorTicks
    .map(
      (tick) => `
        <line
          x1="${x(tick)}" y1="${margin.top}"
          x2="${x(tick)}" y2="${margin.top + plotHeight}"
          stroke="#777784" stroke-width="0.55" opacity="0.28"
        />
      `
    )
    .join("");

  const majorGrid = majorTicks
    .map(
      (tick) => `
        <line
          x1="${x(tick)}" y1="${margin.top}"
          x2="${x(tick)}" y2="${margin.top + plotHeight}"
          stroke="#454550" stroke-width="0.9" opacity="0.34"
        />
        <text
          x="${x(tick)}" y="${margin.top + plotHeight + 25}"
          text-anchor="middle" font-size="12" fill="#41414a"
        >${tickLabel(tick)}</text>
      `
    )
    .join("");

  const yGrid = Array.from({ length: 11 }, (_, index) => index * 10)
    .map(
      (value) => `
        <line
          x1="${margin.left}" y1="${y(value)}"
          x2="${margin.left + plotWidth}" y2="${y(value)}"
          stroke="#454550" stroke-width="${value % 20 === 0 ? 0.9 : 0.5}" opacity="0.34"
        />
        <text
          x="${margin.left - 13}" y="${y(value) + 4}"
          text-anchor="end" font-size="12" fill="#41414a"
        >${value}</text>
      `
    )
    .join("");

  const sieveMarkers = SIEVES.map((sieve) => {
    if (sieve.sizeMicrons < minX || sieve.sizeMicrons > maxX) return "";
    return `
      <line
        x1="${x(sieve.sizeMicrons)}" y1="${margin.top + plotHeight}"
        x2="${x(sieve.sizeMicrons)}" y2="${margin.top + plotHeight + 7}"
        stroke="#20212a" stroke-width="1"
      />
      <text
        x="${x(sieve.sizeMicrons)}" y="${margin.top + plotHeight + 44}"
        text-anchor="end"
        transform="rotate(-90 ${x(sieve.sizeMicrons)} ${margin.top + plotHeight + 44})"
        font-size="9.5" fill="#555665"
      >${sieve.label}</text>
    `;
  }).join("");

  const curves = series
    .map((sample) => {
      const points = sample.points
        .slice()
        .sort((a, b) => a.x - b.x)
        .map((point) => `${x(point.x)},${y(point.y)}`)
        .join(" ");
      const circles = sample.points
        .map(
          (point) => `
            <circle
              cx="${x(point.x)}" cy="${y(point.y)}" r="4.2"
              fill="#ffffff" stroke="${sample.color}" stroke-width="2.5"
            >
              <title>${escapeHtml(sample.name)}: ${point.sieve}, ${point.y}% passing</title>
            </circle>
          `
        )
        .join("");
      return `
        <polyline
          points="${points}"
          fill="none"
          stroke="${sample.color}"
          stroke-width="3"
          stroke-linejoin="round"
          stroke-linecap="round"
        />
        ${circles}
      `;
    })
    .join("");

  return `
    <svg
      id="psdChart"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 ${width} ${height}"
      role="img"
      aria-labelledby="chartTitle chartDescription"
    >
      <title id="chartTitle">Particle-size distribution grading curves</title>
      <desc id="chartDescription">
        Percentage passing plotted from 0 to 100 percent against particle size from 1 to
        250000 micrometres on a logarithmic axis.
      </desc>
      <rect width="${width}" height="${height}" fill="#ffffff" />
      ${fractions}
      ${minorGrid}
      ${majorGrid}
      ${yGrid}
      ${sieveMarkers}
      <rect
        x="${margin.left}" y="${margin.top}" width="${plotWidth}" height="${plotHeight}"
        fill="none" stroke="#20212a" stroke-width="1.4"
      />
      ${curves}
      <text
        x="${margin.left + plotWidth / 2}"
        y="${height - 18}"
        text-anchor="middle"
        font-size="15"
        font-weight="650"
        fill="#20212a"
      >Particle size (μm)</text>
      <text
        x="22"
        y="${margin.top + plotHeight / 2}"
        text-anchor="middle"
        transform="rotate(-90 22 ${margin.top + plotHeight / 2})"
        font-size="15"
        font-weight="650"
        fill="#20212a"
      >Percentage passing (%)</text>
      <text
        x="${margin.left}"
        y="22"
        font-size="17"
        font-weight="750"
        fill="#20212a"
      >Particle Size Distribution</text>
      <text
        x="${margin.left}"
        y="40"
        font-size="11"
        fill="#555665"
      >Particle-size fraction boundaries based on the supplied classification table</text>
    </svg>
  `;
}

function renderChart(series) {
  chartContainer.innerHTML = buildSvg(series);
  chartLegend.innerHTML = series
    .map(
      (sample) => `
        <span class="legend-item">
          <span class="legend-line" style="border-color: ${sample.color}"></span>
          ${escapeHtml(sample.name)}
        </span>
      `
    )
    .join("");
  const pointCount = series.reduce((total, sample) => total + sample.points.length, 0);
  chartSummary.textContent = `${series.length} sample${
    series.length === 1 ? "" : "s"
  } plotted from ${pointCount} entered result${pointCount === 1 ? "" : "s"}.`;
  exportChartButton.disabled = false;
  printButton.disabled = false;
}

function generateChart() {
  const { series, errors } = validateSamples();
  if (errors.length > 0) {
    showMessage(errors.join(" "), "error");
    switchTab("data");
    return;
  }

  showMessage("");
  renderChart(series);
  switchTab("chart");
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function exportCsv() {
  const rows = [
    ["Sample name", ...SIEVES.map((sieve) => `${sieve.label} passing (%)`)],
    ...samples.map((sample) => [sample.name, ...sample.values])
  ];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  downloadFile("particle-size-distribution.csv", csv, "text/csv;charset=utf-8");
}

function exportChart() {
  const chart = document.getElementById("psdChart");
  if (!chart) return;
  const copy = chart.cloneNode(true);
  copy.setAttribute("width", chart.viewBox.baseVal.width);
  copy.setAttribute("height", chart.viewBox.baseVal.height);
  downloadFile(
    "particle-size-distribution.svg",
    new XMLSerializer().serializeToString(copy),
    "image/svg+xml;charset=utf-8"
  );
}

tableBody.addEventListener("input", (event) => {
  if (event.target.matches("input[data-sample]")) {
    updateSampleFromInput(event.target);
    event.target.classList.remove("is-invalid");
    showMessage("");
  }
});

tableBody.addEventListener("paste", pasteTableData);

tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-sample]");
  if (!button) return;
  if (samples.length === 1) return;
  samples.splice(Number(button.dataset.removeSample), 1);
  saveState();
  renderTable();
});

document.getElementById("addSampleButton").addEventListener("click", () => {
  samples.push(createSample(samples.length + 1));
  saveState();
  renderTable();
  tableBody.querySelector(
    `[data-field="name"][data-sample="${samples.length - 1}"]`
  )?.focus();
});

document.getElementById("clearButton").addEventListener("click", () => {
  if (!window.confirm("Clear all PSD samples and percentage-passing results?")) return;
  samples = defaultSamples();
  saveState();
  renderTable();
  chartContainer.innerHTML =
    '<div class="chart-empty">Enter valid results on the Data tab, then select “Generate grading curves”.</div>';
  chartLegend.innerHTML = "";
  chartSummary.textContent = "";
  exportChartButton.disabled = true;
  printButton.disabled = true;
  showMessage("Worksheet cleared.");
  switchTab("data");
});

document.getElementById("generateButton").addEventListener("click", generateChart);
document.getElementById("exportCsvButton").addEventListener("click", exportCsv);
document.getElementById("editDataButton").addEventListener("click", () => switchTab("data"));
exportChartButton.addEventListener("click", exportChart);
printButton.addEventListener("click", () => window.print());
dataTab.addEventListener("click", () => switchTab("data"));
chartTab.addEventListener("click", () => switchTab("chart"));

loadState();
renderTable();
