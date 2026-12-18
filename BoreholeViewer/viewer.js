import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const boreholeInput = document.getElementById("boreholeInput");
const boreholeList = document.getElementById("boreholeList");
const boreholeCount = document.getElementById("boreholeCount");
const emptyList = document.getElementById("emptyList");
const importMessage = document.getElementById("importMessage");
const viewport = document.getElementById("viewport");
const viewportEmpty = document.getElementById("viewportEmpty");
const crsStatus = document.getElementById("crsStatus");
const selectionPanel = document.getElementById("selectionPanel");
const sceneLegend = document.getElementById("sceneLegend");
const clearButton = document.getElementById("clearButton");
const resetViewButton = document.getElementById("resetViewButton");
const exportSceneButton = document.getElementById("exportSceneButton");
const exportLayersButton = document.getElementById("exportLayersButton");
const verticalScaleInput = document.getElementById("verticalScale");
const boreholeWidthInput = document.getElementById("boreholeWidth");
const verticalScaleOutput = document.getElementById("verticalScaleOutput");
const boreholeWidthOutput = document.getElementById("boreholeWidthOutput");
const showGroundInput = document.getElementById("showGround");
const showLabelsInput = document.getElementById("showLabels");
const showUnknownInput = document.getElementById("showUnknown");

const SOIL_COLOURS = {
  Clay: 0x76503a,
  CLAY: 0x76503a,
  Silt: 0xa8825b,
  SILT: 0xa8825b,
  SAND: 0xd7b978,
  Sand: 0xd7b978,
  GRAVEL: 0x7d847e,
  Gravel: 0x7d847e,
};

const FALLBACK_COLOURS = [
  0x7b6f63, 0x6d7f76, 0x8b765f, 0x7d8490, 0x9a7a63,
  0x667b6d, 0x8b8a72, 0x6f6877, 0x9a895f, 0x71838c,
];

let boreholes = [];
let selectedBoreholeId = null;
let selectedLayerId = null;
let scene;
let camera;
let renderer;
let controls;
let siteGroup;
let groundGroup;
let labelGroup;
let raycaster;
let pointer;
let resizeObserver;
let sceneScale = 1;
let reference = null;
let renderObjects = [];

function message(text, isError = false) {
  importMessage.textContent = text;
  importMessage.classList.toggle("visible", Boolean(text));
  importMessage.classList.toggle("error", isError);
}

function createId() {
  return crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function finiteNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseLocationText(text) {
  const projected = String(text || "").match(
    /E\s*([\d,.]+)\s*m\s*,\s*N\s*([\d,.]+)\s*m/i
  );
  if (projected) {
    return {
      type: "projected",
      easting: Number(projected[1].replaceAll(",", "")),
      northing: Number(projected[2].replaceAll(",", "")),
    };
  }
  const geographic = String(text || "").match(
    /Lat\s*(-?[\d.]+).*Lon\s*(-?[\d.]+)/i
  );
  if (geographic) {
    return {
      type: "geographic",
      latitude: Number(geographic[1]),
      longitude: Number(geographic[2]),
      epsg: 4326,
    };
  }
  return null;
}

function coordinateReference(document) {
  if (document.locationReference === "wgs84" || document.coordinates?.type === "geographic") {
    return { type: "geographic", key: "EPSG:4326", label: "WGS84 / EPSG:4326" };
  }
  const epsg = Number(document.coordinates?.epsg);
  const crsMatch = String(document.locationCrs || "").match(
    /Zone\s*(49|50|51|52|53|54|55|56).*EPSG:(78\d\d)/i
  );
  const refMatch = String(document.locationReference || "").match(/mga-(49|50|51|52|53|54|55|56)/);
  const zone = document.coordinates?.zone || Number(crsMatch?.[1]) || Number(refMatch?.[1]);
  const resolvedZone = Number.isFinite(zone) ? zone : 55;
  return {
    type: "projected",
    key: `EPSG:${epsg || 7800 + resolvedZone}`,
    label: `GDA2020 / MGA Zone ${resolvedZone} (EPSG:${epsg || 7800 + resolvedZone})`,
    zone: resolvedZone,
    epsg: epsg || 7800 + resolvedZone,
  };
}

function materialName(zone) {
  if (zone.layerType === "soil") {
    return [zone.soilPrimaryComponent, zone.soilSecondaryComponent, zone.soilClassification]
      .filter(Boolean)
      .join(" · ") || "Soil layer";
  }
  return zone.rockName || "Unnamed rock layer";
}

function stableColour(name) {
  const direct = Object.entries(SOIL_COLOURS).find(([key]) =>
    String(name).toUpperCase().includes(key.toUpperCase())
  );
  if (direct) return direct[1];
  let hash = 0;
  for (const char of String(name)) hash = ((hash << 5) - hash) + char.charCodeAt(0);
  return FALLBACK_COLOURS[Math.abs(hash) % FALLBACK_COLOURS.length];
}

function normaliseBorehole(document, fileName) {
  if (!document || document.schema !== "sameera-core-log" || !Array.isArray(document.zones)) {
    throw new Error(`${fileName}: not a supported Borehole Log Builder export.`);
  }
  const coordinates = document.coordinates || parseLocationText(document.location);
  if (
    !coordinates ||
    (coordinates.type === "projected" &&
      (!Number.isFinite(coordinates.easting) || !Number.isFinite(coordinates.northing))) ||
    (coordinates.type === "geographic" &&
      (!Number.isFinite(coordinates.latitude) || !Number.isFinite(coordinates.longitude)))
  ) {
    throw new Error(
      `${fileName}: no machine-readable coordinates. Re-capture GPS or export a newer borehole file.`
    );
  }

  const crs = coordinateReference(document);
  const zones = document.zones
    .filter((zone) =>
      Number.isFinite(zone.topDepth) && Number.isFinite(zone.bottomDepth)
    )
    .map((zone, index) => ({
      id: String(zone.id || `${fileName}-${index}`),
      topDepth: finiteNumber(zone.topDepth),
      bottomDepth: finiteNumber(zone.bottomDepth),
      type: zone.layerType === "soil" ? "Soil" : "Rock",
      name: materialName(zone),
      colour: stableColour(materialName(zone)),
      description: [
        zone.layerType === "soil" ? zone.soilPrimaryComponent : zone.rockName,
        zone.soilSecondaryComponent,
        zone.soilMinorComponent,
        zone.soilClassification,
        zone.soilColour || zone.colour,
        zone.soilMoistureCondition || zone.moistureContent,
        zone.soilConsistency || zone.rockMaterialStrength,
        zone.soilRelativeDensity,
        zone.soilOrigin,
        zone.note || zone.soilNote,
      ].filter(Boolean).join(" · "),
      raw: zone,
    }))
    .sort((a, b) => a.topDepth - b.topDepth);

  const deepestRun = Math.max(
    0,
    ...(document.runs || []).map((run) => finiteNumber(run.bottomDepth)),
    ...(document.coreRuns || []).map((run) => finiteNumber(run.toDepth)),
    ...zones.map((zone) => zone.bottomDepth)
  );
  const groundLevelRl = finiteNumber(document.groundLevelRl);

  return {
    id: createId(),
    fileName,
    name: String(document.name || fileName.replace(/\.(?:bhlog|json)$/i, "")),
    coordinates: {
      ...coordinates,
      type: crs.type,
      epsg: crs.epsg || coordinates.epsg || null,
      zone: crs.zone || coordinates.zone || null,
    },
    crs,
    groundLevelRl,
    elevationDatum: String(document.elevationDatum || ""),
    totalDepth: deepestRun,
    zones,
    visible: true,
    importedAt: new Date().toISOString(),
    rawSummary: {
      images: Array.isArray(document.images) ? document.images.length : 0,
      runs: Array.isArray(document.runs) ? document.runs.length : 0,
      coreRuns: Array.isArray(document.coreRuns) ? document.coreRuns.length : 0,
    },
  };
}

async function importFiles(files) {
  const imported = [];
  const errors = [];
  for (const file of files) {
    try {
      const extension = file.name.split(".").pop()?.toLowerCase();
      if (!["bhlog", "json"].includes(extension)) {
        throw new Error(`${file.name}: choose a .bhlog or .json borehole file.`);
      }
      let document;
      try {
        document = JSON.parse(await file.text());
      } catch {
        throw new Error(`${file.name}: the borehole file is not valid or may be corrupted.`);
      }
      imported.push(normaliseBorehole(document, file.name));
    } catch (error) {
      errors.push(error.message);
    }
  }

  const candidates = [...boreholes, ...imported];
  const crsKeys = new Set(candidates.map((item) => item.crs.key));
  if (crsKeys.size > 1) {
    message(
      "Mixed coordinate references cannot be plotted together safely. " +
      "Import boreholes using the same MGA zone and EPSG, or the same WGS84 reference.",
      true
    );
    return;
  }

  boreholes = candidates;
  selectedBoreholeId ||= boreholes[0]?.id || null;
  renderBoreholes();
  message(
    [
      `${imported.length} borehole${imported.length === 1 ? "" : "s"} imported.`,
      errors.join(" "),
    ].filter(Boolean).join(" "),
    errors.length > 0
  );
}

function coordinateText(borehole) {
  if (borehole.coordinates.type === "geographic") {
    return `${borehole.coordinates.latitude.toFixed(6)}, ${borehole.coordinates.longitude.toFixed(6)}`;
  }
  return `E ${borehole.coordinates.easting.toFixed(1)} · N ${borehole.coordinates.northing.toFixed(1)}`;
}

function renderBoreholeList() {
  emptyList.hidden = boreholes.length > 0;
  boreholeCount.textContent = boreholes.length
    ? `${boreholes.length} borehole${boreholes.length === 1 ? "" : "s"} loaded`
    : "No boreholes imported";
  boreholeList.innerHTML = boreholes.map((borehole) => `
    <article class="borehole-card${borehole.id === selectedBoreholeId ? " is-selected" : ""}">
      <input
        type="checkbox"
        data-visible-borehole="${borehole.id}"
        ${borehole.visible ? "checked" : ""}
        aria-label="Show ${escapeHtml(borehole.name)}"
      />
      <button class="borehole-select" data-select-borehole="${borehole.id}" type="button">
        <strong>${escapeHtml(borehole.name)}</strong>
        <span>${coordinateText(borehole)}</span>
        <span>GL ${borehole.groundLevelRl.toFixed(2)} m · TD ${borehole.totalDepth.toFixed(2)} m</span>
      </button>
      <button
        class="remove-borehole"
        data-remove-borehole="${borehole.id}"
        type="button"
        aria-label="Remove ${escapeHtml(borehole.name)}"
      >×</button>
    </article>
  `).join("");
}

function renderBoreholes() {
  renderBoreholeList();
  clearButton.disabled = boreholes.length === 0;
  exportSceneButton.disabled = boreholes.length === 0;
  exportLayersButton.disabled = boreholes.length === 0;
  reference = boreholes[0]?.crs || null;
  crsStatus.textContent = reference
    ? `${reference.label} · ${boreholes.filter((item) => item.visible).length} visible`
    : "No coordinate reference loaded";
  viewportEmpty.hidden = boreholes.length > 0;
  buildScene();
  renderLegend();
  if (selectedBoreholeId) selectBorehole(selectedBoreholeId);
}

function escapeHtml(value) {
  const node = document.createElement("span");
  node.textContent = value;
  return node.innerHTML;
}

function createScene() {
  scene = new THREE.Scene();
  scene.background = null;
  camera = new THREE.PerspectiveCamera(45, 1, 0.1, 5000);
  camera.position.set(35, 32, 42);
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  viewport.appendChild(renderer.domElement);
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xf4f1df, 0x44534a, 2.5));
  const sun = new THREE.DirectionalLight(0xffffff, 3.2);
  sun.position.set(25, 45, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  scene.add(sun);

  groundGroup = new THREE.Group();
  labelGroup = new THREE.Group();
  siteGroup = new THREE.Group();
  scene.add(groundGroup, siteGroup, labelGroup);
  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();
  resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(viewport);
  renderer.domElement.addEventListener("pointerdown", onSceneClick);
  resize();
  animate();
}

function resize() {
  const width = viewport.clientWidth || 900;
  const height = viewport.clientHeight || 660;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

function clearThreeGroup(group) {
  while (group.children.length) {
    const child = group.children.pop();
    child.geometry?.dispose();
    child.material?.map?.dispose();
    child.material?.dispose();
  }
  renderObjects = [];
}

function metricCoordinates(borehole, origin) {
  if (reference?.type === "projected") {
    return {
      x: borehole.coordinates.easting - origin.x,
      z: -(borehole.coordinates.northing - origin.z),
    };
  }
  const latitudeRadians = THREE.MathUtils.degToRad(origin.latitude);
  const metresPerDegreeLatitude = 111320;
  const metresPerDegreeLongitude = 111320 * Math.cos(latitudeRadians);
  return {
    x: (borehole.coordinates.longitude - origin.longitude) * metresPerDegreeLongitude,
    z: -(borehole.coordinates.latitude - origin.latitude) * metresPerDegreeLatitude,
  };
}

function colourFor(zone) {
  return new THREE.Color(zone.colour);
}

function spriteLabel(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 112;
  const context = canvas.getContext("2d");
  context.fillStyle = "rgba(255,255,255,.92)";
  context.strokeStyle = "#30463a";
  context.lineWidth = 4;
  context.beginPath();
  context.roundRect(8, 8, 496, 84, 16);
  context.fill();
  context.stroke();
  context.fillStyle = "#1c3127";
  context.font = "700 32px system-ui";
  context.textAlign = "center";
  context.textBaseline = "middle";
  const label = text.length > 26 ? `${text.slice(0, 24)}…` : text;
  context.fillText(label, 256, 50);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false })
  );
  sprite.scale.set(6.5, 1.42, 1);
  sprite.renderOrder = 10;
  sprite.userData.isLabel = true;
  return sprite;
}

function buildScene() {
  clearThreeGroup(siteGroup);
  clearThreeGroup(labelGroup);
  clearThreeGroup(groundGroup);
  if (!boreholes.length) return;

  const visible = boreholes.filter((borehole) => borehole.visible);
  if (!visible.length) return;
  const first = visible[0];
  const origin = reference.type === "projected"
    ? { x: first.coordinates.easting, z: first.coordinates.northing }
    : { latitude: first.coordinates.latitude, longitude: first.coordinates.longitude };
  const positions = visible.map((borehole) => metricCoordinates(borehole, origin));
  const xValues = positions.map((item) => item.x);
  const zValues = positions.map((item) => item.z);
  const spanX = Math.max(...xValues) - Math.min(...xValues);
  const spanZ = Math.max(...zValues) - Math.min(...zValues);
  const horizontalSpan = Math.max(spanX, spanZ, 20);
  sceneScale = 42 / horizontalSpan;
  const verticalScale = Number(verticalScaleInput.value);
  const displayWidth = Number(boreholeWidthInput.value) * sceneScale;
  const levelRl = Math.min(...visible.map((item) => item.groundLevelRl));

  if (showGroundInput.checked) {
    const groundSize = Math.max(52, horizontalSpan * sceneScale * 1.45);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(groundSize, groundSize),
      new THREE.MeshStandardMaterial({
        color: 0x77936f,
        roughness: 1,
        transparent: true,
        opacity: 0.64,
        side: THREE.DoubleSide,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.position.y = -0.04;
    groundGroup.add(ground);
    const grid = new THREE.GridHelper(groundSize, 20, 0x47624d, 0x8fa48f);
    grid.position.y = 0.01;
    groundGroup.add(grid);
  }

  visible.forEach((borehole, index) => {
    const position = positions[index];
    const x = position.x * sceneScale;
    const z = position.z * sceneScale;
    const groundY = (borehole.groundLevelRl - levelRl) * sceneScale;
    const group = new THREE.Group();
    group.position.set(x, groundY, z);
    group.userData.boreholeId = borehole.id;
    siteGroup.add(group);

    const groundMarker = new THREE.Mesh(
      new THREE.CylinderGeometry(displayWidth * 0.72, displayWidth * 0.72, 0.08, 32),
      new THREE.MeshStandardMaterial({ color: 0xe7eee9, roughness: 0.8 })
    );
    groundMarker.position.y = 0;
    group.add(groundMarker);

    const intervals = [...borehole.zones];
    let cursor = 0;
    const segments = [];
    intervals.forEach((zone) => {
      if (showUnknownInput.checked && zone.topDepth > cursor + 0.001) {
        segments.push({
          id: `${borehole.id}-unknown-${cursor}`,
          topDepth: cursor,
          bottomDepth: zone.topDepth,
          type: "Unknown",
          name: "Undescribed interval",
          colour: 0xd5d5ce,
          description: "No logged layer supplied for this depth interval.",
          raw: {},
          unknown: true,
        });
      }
      segments.push(zone);
      cursor = Math.max(cursor, zone.bottomDepth);
    });
    if (showUnknownInput.checked && cursor < borehole.totalDepth - 0.001) {
      segments.push({
        id: `${borehole.id}-unknown-bottom`,
        topDepth: cursor,
        bottomDepth: borehole.totalDepth,
        type: "Unknown",
        name: "Undescribed interval",
        colour: 0xd5d5ce,
        description: "No logged layer supplied for this depth interval.",
        raw: {},
        unknown: true,
      });
    }

    segments.forEach((zone) => {
      const height = Math.max(0.02, (zone.bottomDepth - zone.topDepth) * sceneScale * verticalScale);
      const material = new THREE.MeshStandardMaterial({
        color: colourFor(zone),
        roughness: 0.92,
        transparent: Boolean(zone.unknown),
        opacity: zone.unknown ? 0.36 : 0.95,
      });
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(displayWidth, displayWidth, height, 24),
        material
      );
      mesh.position.y =
        -(zone.topDepth * sceneScale * verticalScale + height / 2);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { boreholeId: borehole.id, zoneId: zone.id, layer: zone };
      group.add(mesh);
      renderObjects.push(mesh);
    });

    const label = spriteLabel(borehole.name);
    label.position.set(x, groundY + 2.2, z);
    label.visible = showLabelsInput.checked;
    labelGroup.add(label);
  });

  if (verticalScaleInput.value !== "1") {
    crsStatus.textContent =
      `${reference.label} · vertical exaggeration ${Number(verticalScaleInput.value).toFixed(1)}×`;
  }
  fitCamera();
}

function fitCamera() {
  if (!siteGroup.children.length) return;
  const box = new THREE.Box3().setFromObject(siteGroup);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const largest = Math.max(size.x, size.y, size.z, 20);
  controls.target.copy(center);
  camera.position.copy(center).add(new THREE.Vector3(largest * 0.9, largest * 0.75, largest));
  camera.near = Math.max(0.1, largest / 1000);
  camera.far = largest * 30;
  camera.updateProjectionMatrix();
  controls.update();
}

function onSceneClick(event) {
  const bounds = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(renderObjects, false);
  if (!hits.length) return;
  const { boreholeId, zoneId } = hits[0].object.userData;
  selectedBoreholeId = boreholeId;
  selectedLayerId = zoneId;
  renderBoreholeList();
  renderSelection();
}

function selectBorehole(id) {
  selectedBoreholeId = id;
  selectedLayerId = null;
  renderBoreholeList();
  renderSelection();
}

function renderSelection() {
  const borehole = boreholes.find((item) => item.id === selectedBoreholeId);
  if (!borehole) {
    selectionPanel.innerHTML =
      '<p class="empty-selection">Select a borehole in the list or click a segment in the model.</p>';
    return;
  }
  const layer = borehole.zones.find((zone) => zone.id === selectedLayerId);
  selectionPanel.innerHTML = `
    <div class="selection-title">
      <div>
        <h3>${escapeHtml(borehole.name)}</h3>
        <p>${escapeHtml(coordinateText(borehole))} · ${escapeHtml(borehole.crs.label)}</p>
      </div>
      <strong>${borehole.totalDepth.toFixed(2)} m total depth</strong>
    </div>
    <div class="detail-grid">
      ${detailCard("Ground level", `${borehole.groundLevelRl.toFixed(2)} m ${escapeHtml(borehole.elevationDatum)}`)}
      ${detailCard("Imported source", escapeHtml(borehole.fileName))}
      ${detailCard("Logged layers", String(borehole.zones.length))}
      ${detailCard("Photo rows", String(borehole.rawSummary.runs))}
      ${detailCard("Core runs", String(borehole.rawSummary.coreRuns))}
      ${detailCard("Photos", String(borehole.rawSummary.images))}
    </div>
    ${layer ? `
      <p class="eyebrow" style="margin-top:16px">Selected layer</p>
      <div class="detail-grid">
        ${detailCard("Material", escapeHtml(layer.type))}
        ${detailCard("Layer", escapeHtml(layer.name))}
        ${detailCard("Depth", `${layer.topDepth.toFixed(2)}–${layer.bottomDepth.toFixed(2)} m`)}
        ${detailCard("Thickness", `${(layer.bottomDepth - layer.topDepth).toFixed(2)} m`)}
        ${detailCard("Description", escapeHtml(layer.description || "No additional description"))}
      </div>
    ` : ""}
  `;
}

function detailCard(label, value) {
  return `<div class="detail-card"><span>${label}</span><strong>${value}</strong></div>`;
}

function renderLegend() {
  const names = new Map();
  boreholes.filter((item) => item.visible).forEach((borehole) => {
    borehole.zones.forEach((zone) => {
      if (!names.has(zone.name)) names.set(zone.name, zone.colour);
    });
  });
  if (showUnknownInput.checked) names.set("Undescribed interval", 0xd5d5ce);
  sceneLegend.innerHTML = [...names.entries()].map(
    ([name, colour]) => `
      <span class="legend-item">
        <i style="background:#${colour.toString(16).padStart(6, "0")}"></i>
        ${escapeHtml(name)}
      </span>
    `
  ).join("");
}

function download(filename, contents, type) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function exportScene() {
  download("borehole-site-scene.json", JSON.stringify({
    exportedAt: new Date().toISOString(),
    coordinateReference: reference,
    verticalExaggeration: Number(verticalScaleInput.value),
    boreholes: boreholes.map(({ rawSummary, ...borehole }) => ({
      ...borehole,
      colour: undefined,
      rawSummary,
    })),
  }, null, 2), "application/json;charset=utf-8");
}

function csvCell(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

function exportLayers() {
  const rows = [[
    "Borehole", "CRS", "Easting", "Northing", "Latitude", "Longitude",
    "Ground RL", "Elevation datum", "Layer type", "Layer",
    "Top depth m", "Bottom depth m", "Thickness m", "Description"
  ]];
  boreholes.forEach((borehole) => {
    borehole.zones.forEach((zone) => rows.push([
      borehole.name, borehole.crs.label,
      borehole.coordinates.easting, borehole.coordinates.northing,
      borehole.coordinates.latitude, borehole.coordinates.longitude,
      borehole.groundLevelRl, borehole.elevationDatum, zone.type, zone.name,
      zone.topDepth, zone.bottomDepth, zone.bottomDepth - zone.topDepth, zone.description
    ]));
  });
  download(
    "borehole-layers.csv",
    rows.map((row) => row.map(csvCell).join(",")).join("\r\n"),
    "text/csv;charset=utf-8"
  );
}

boreholeInput.addEventListener("change", async (event) => {
  const input = event.currentTarget;
  await importFiles(Array.from(input.files || []));
  input.value = "";
});

boreholeList.addEventListener("click", (event) => {
  const remove = event.target.closest("[data-remove-borehole]");
  if (remove) {
    boreholes = boreholes.filter((item) => item.id !== remove.dataset.removeBorehole);
    if (selectedBoreholeId === remove.dataset.removeBorehole) {
      selectedBoreholeId = boreholes[0]?.id || null;
      selectedLayerId = null;
    }
    renderBoreholes();
    return;
  }
  const select = event.target.closest("[data-select-borehole]");
  if (select) selectBorehole(select.dataset.selectBorehole);
});

boreholeList.addEventListener("change", (event) => {
  const checkbox = event.target.closest("[data-visible-borehole]");
  if (!checkbox) return;
  const borehole = boreholes.find((item) => item.id === checkbox.dataset.visibleBorehole);
  if (!borehole) return;
  borehole.visible = checkbox.checked;
  renderBoreholes();
});

verticalScaleInput.addEventListener("input", () => {
  verticalScaleOutput.value = `${Number(verticalScaleInput.value).toFixed(1)}×`;
  buildScene();
});
boreholeWidthInput.addEventListener("input", () => {
  boreholeWidthOutput.value = `${Number(boreholeWidthInput.value).toFixed(2)} m`;
  buildScene();
});
[showGroundInput, showLabelsInput, showUnknownInput].forEach((control) => {
  control.addEventListener("change", () => {
    buildScene();
    renderLegend();
  });
});
resetViewButton.addEventListener("click", fitCamera);
clearButton.addEventListener("click", () => {
  if (!window.confirm("Remove all imported boreholes from this viewer?")) return;
  boreholes = [];
  selectedBoreholeId = null;
  selectedLayerId = null;
  renderBoreholes();
  message("All boreholes cleared.");
});
exportSceneButton.addEventListener("click", exportScene);
exportLayersButton.addEventListener("click", exportLayers);

createScene();
