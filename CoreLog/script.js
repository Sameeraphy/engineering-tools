const DB_NAME = "sameera-core-log";
const DB_VERSION = 1;
const METRES_PER_TICK = 1;
const DEFAULT_PIXELS_PER_METRE = 160;
const MAX_PIXELS_PER_METRE = 8000;
const MIN_LOG_ZOOM = 0.5;
const MAX_LOG_ZOOM = 3;
const LOG_ZOOM_STEP = 0.25;
const MIN_DEPTH_MARK_SPACING = 64;
const MAX_DEPTH_MARKS = 5000;
const PDF_PIXELS_PER_METRE = 144;
const PDF_PAGE_DEPTH_METRES = 3.5;
const MAX_DEPTH = 500;
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const MAX_PROJECT_BYTES = 150 * 1024 * 1024;
const ZONE_COLOURS = ["#6d5bd0", "#15827a", "#c77b18", "#b34e68", "#4d79a5"];
const ZONE_DETAIL_FIELDS = [
  "grainSizeAndType",
  "colour",
  "textureFabric",
  "featuresInclusionsMinorComponents",
  "moistureContent",
  "durability",
  "rockMaterialStrength",
  "degreeWeathering",
  "degreeAlteration",
  "descriptionOfDefects",
  "stratigraphicUnit",
  "geologicalStructure",
  "note",
];
const EMPTY_ZONE_DETAILS = Object.fromEntries(ZONE_DETAIL_FIELDS.map((field) => [field, ""]));
const ZONE_SELECT_OPTIONS = {
  grainSizeAndType: ["Coarse grained", "Medium grained", "Fine grained"],
  moistureContent: ["Dry", "Moist", "Wet"],
  rockMaterialStrength: ["Very Low", "Low", "Medium", "High", "Very High", "Extremely High"],
  degreeWeathering: [
    "Fresh (FR)",
    "Slightly Weathered (SW)",
    "Moderately Weathered (MW)",
    "Highly Weathered (HW)",
    "Extremely Weathered (XW)",
  ],
  degreeAlteration: [
    "Slightly Altered",
    "Moderately Altered",
    "Highly Altered",
    "Extremely Altered",
  ],
};
const SOIL_DETAIL_FIELDS = [
  "soilTextureGroup",
  "soilPrimaryComponent",
  "soilSecondaryComponent",
  "soilMinorComponent",
  "soilOrganicContent",
  "soilCarbonateContent",
  "soilPlasticity",
  "soilParticleCharacteristics",
  "soilParticleShape",
  "soilColour",
  "soilClassification",
  "soilMoistureCondition",
  "soilStrengthType",
  "soilConsistency",
  "soilRelativeDensity",
  "soilCementation",
  "soilZoning",
  "soilDefects",
  "soilMixed",
  "soilOrigin",
  "soilNote",
];
const SOIL_OPTIONS = {
  coarse: {
    primary: ["GRAVEL", "SAND"],
    secondary: {
      GRAVEL: ["Silty", "Clayey", "Sandy"],
      SAND: ["Silty", "Clayey", "Gravelly"],
    },
    minor: {
      GRAVEL: ["With clay", "With silt", "With sand", "Trace clay", "Trace silt", "Trace sand"],
      SAND: ["With clay", "With silt", "With gravel", "Trace clay", "Trace silt", "Trace gravel"],
    },
    classification: ["GW", "GP", "GM", "GC", "SW", "SP", "SM", "SC"],
    moisture: ["Dry (D)", "Moist (M)", "Wet (W)"],
  },
  fine: {
    primary: ["SILT", "CLAY"],
    secondary: {
      SILT: ["Clayey", "Sandy", "Gravelly"],
      CLAY: ["Silty", "Sandy", "Gravelly"],
    },
    minor: ["With sand", "With gravel", "Trace sand", "Trace gravel"],
    classification: ["ML", "CL", "CI", "OL", "MH", "CH", "OH", "Pt"],
    moisture: [
      "Moist, dry of plastic limit (w < PL)",
      "Moist, near plastic limit (w ≈ PL)",
      "Moist, wet of plastic limit (w > PL)",
      "Wet, near liquid limit (w ≈ LL)",
      "Wet, wet of liquid limit (w > LL)",
    ],
  },
};
const CRS_OPTIONS = {
  "mga-auto": { label: "GDA2020 / MGA automatic zone" },
  "mga-49": { label: "GDA2020 / MGA Zone 49", zone: 49, epsg: 7849 },
  "mga-50": { label: "GDA2020 / MGA Zone 50", zone: 50, epsg: 7850 },
  "mga-51": { label: "GDA2020 / MGA Zone 51", zone: 51, epsg: 7851 },
  "mga-52": { label: "GDA2020 / MGA Zone 52", zone: 52, epsg: 7852 },
  "mga-53": { label: "GDA2020 / MGA Zone 53", zone: 53, epsg: 7853 },
  "mga-54": { label: "GDA2020 / MGA Zone 54", zone: 54, epsg: 7854 },
  "mga-55": { label: "GDA2020 / MGA Zone 55", zone: 55, epsg: 7855 },
  "mga-56": { label: "GDA2020 / MGA Zone 56", zone: 56, epsg: 7856 },
  "wgs84": { label: "WGS84 latitude / longitude", epsg: 4326 },
};
const LEGACY_ZONE_55_CRS = "GDA2020 / MGA Zone 55";
const BOREHOLE_DETAIL_FIELDS = [
  "projectNumber",
  "boreholeId",
  "drillingStartTime",
  "drillingCompletionDate",
  "drillingContractor",
  "driller",
  "loggedBy",
  "checkedBy",
  "boreholeDiameter",
  "inclination",
  "finalDepth",
  "terminationReason",
];

const get = (id) => document.getElementById(id);
let deferredInstallPrompt = null;
const elements = {
  installAppButton: get("installAppButton"),
  iosInstallDialog: get("iosInstallDialog"),
  projectName: get("projectName"),
  projectLocation: get("projectLocation"),
  projectCrs: get("projectCrs"),
  groundLevelRl: get("groundLevelRl"),
  elevationDatum: get("elevationDatum"),
  useGpsButton: get("useGpsButton"),
  workflowSection: get("workflowSection"),
  detailsView: get("detailsView"),
  detailsViewTab: get("detailsViewTab"),
  logView: get("logView"),
  logViewTab: get("logViewTab"),
  boreholeDetailsPanel: get("boreholeDetailsPanel"),
  drillingDetailsPanel: get("drillingDetailsPanel"),
  groundwaterPanel: get("groundwaterPanel"),
  layerSectionMount: get("layerSectionMount"),
  testingSectionMount: get("testingSectionMount"),
  photosSectionMount: get("photosSectionMount"),
  generateQrButton: get("generateQrButton"),
  downloadQrButton: get("downloadQrButton"),
  qrResult: get("qrResult"),
  boreholeQr: get("boreholeQr"),
  qrBoreholeLabel: get("qrBoreholeLabel"),
  qrStatus: get("qrStatus"),
  boreholeDetails: Object.fromEntries(BOREHOLE_DETAIL_FIELDS.map((field) => [field, get(field)])),
  exportPdfButton: get("exportPdfButton"),
  pdfReport: get("pdfReport"),
  projectStatus: get("projectStatus"),
  newProjectButton: get("newProjectButton"),
  exportProjectButton: get("exportProjectButton"),
  importProjectInput: get("importProjectInput"),
  photoInput: get("photoInput"),
  photoList: get("photoList"),
  photoEmpty: get("photoEmpty"),
  photoEditor: get("photoEditor"),
  activePhotoName: get("activePhotoName"),
  photoPreview: get("photoPreview"),
  photoOverlay: get("photoOverlay"),
  removePhotoButton: get("removePhotoButton"),
  markRunButton: get("markRunButton"),
  markInstructions: get("markInstructions"),
  runForm: get("runForm"),
  runFormHeading: get("runFormHeading"),
  runLabel: get("runLabel"),
  runTopDepth: get("runTopDepth"),
  runBottomDepth: get("runBottomDepth"),
  runDirection: get("runDirection"),
  saveRunButton: get("saveRunButton"),
  cancelRunButton: get("cancelRunButton"),
  runList: get("runList"),
  runEmpty: get("runEmpty"),
  logScroll: get("logScroll"),
  zoomOutButton: get("zoomOutButton"),
  zoomInButton: get("zoomInButton"),
  zoomLevel: get("zoomLevel"),
  resetZoomButton: get("resetZoomButton"),
  drawZoneButton: get("drawZoneButton"),
  logInstructions: get("logInstructions"),
  logDiagram: get("logDiagram"),
  depthAxis: get("depthAxis"),
  coreTrack: get("coreTrack"),
  logEmpty: get("logEmpty"),
  imagesTab: get("imagesTab"),
  zonesTab: get("zonesTab"),
  parametersTab: get("parametersTab"),
  imagesPanel: get("imagesPanel"),
  zonesPanel: get("zonesPanel"),
  parametersPanel: get("parametersPanel"),
  coreRunSummary: get("coreRunSummary"),
  newCoreRunButton: get("newCoreRunButton"),
  coreRunForm: get("coreRunForm"),
  coreRunFormHeading: get("coreRunFormHeading"),
  coreRunFromDepth: get("coreRunFromDepth"),
  coreRunToDepth: get("coreRunToDepth"),
  recoveredCoreLength: get("recoveredCoreLength"),
  qualifyingCoreLength: get("qualifyingCoreLength"),
  coreRunValidation: get("coreRunValidation"),
  saveCoreRunButton: get("saveCoreRunButton"),
  cancelCoreRunButton: get("cancelCoreRunButton"),
  deleteCoreRunButton: get("deleteCoreRunButton"),
  coreRunList: get("coreRunList"),
  coreRunEmpty: get("coreRunEmpty"),
  addZoneButton: get("addZoneButton"),
  zoneFormContainer: get("zoneFormContainer"),
  zoneForm: get("zoneForm"),
  zoneFormHeading: get("zoneFormHeading"),
  zoneTopDepth: get("zoneTopDepth"),
  zoneBottomDepth: get("zoneBottomDepth"),
  layerType: get("layerType"),
  rockDetails: get("rockDetails"),
  soilDetails: get("soilDetails"),
  rockName: get("rockName"),
  zoneFields: {
    grainSizeAndType: get("grainSizeAndType"),
    colour: get("colour"),
    textureFabric: get("textureFabric"),
    featuresInclusionsMinorComponents: get("featuresInclusionsMinorComponents"),
    moistureContent: get("moistureContent"),
    durability: get("durability"),
    rockMaterialStrength: get("rockMaterialStrength"),
    degreeWeathering: get("degreeWeathering"),
    degreeAlteration: get("degreeAlteration"),
    descriptionOfDefects: get("descriptionOfDefects"),
    stratigraphicUnit: get("stratigraphicUnit"),
    geologicalStructure: get("geologicalStructure"),
    note: get("zoneNote"),
  },
  soilFields: Object.fromEntries(SOIL_DETAIL_FIELDS.map((id) => [id, get(id)])),
  soilPlasticityField: get("soilPlasticityField"),
  coarseParticleFields: get("coarseParticleFields"),
  soilStrengthTypeField: get("soilStrengthTypeField"),
  soilConsistencyField: get("soilConsistencyField"),
  soilRelativeDensityField: get("soilRelativeDensityField"),
  zoneValidation: get("zoneValidation"),
  cancelZoneButton: get("cancelZoneButton"),
  deleteZoneButton: get("deleteZoneButton"),
  zoneEmpty: get("zoneEmpty"),
  zoneList: get("zoneList"),
  zoneListEmpty: get("zoneListEmpty"),
};

let database = null;
let project = createProject();
let activeImageId = null;
let selectedRunId = null;
let selectedCoreRunId = null;
let selectedZoneId = null;
let pendingCrop = null;
let draftZone = null;
let markingRun = false;
let drawingZone = false;
let photoDragStart = null;
let zoneDragStart = null;
let saveTimer = null;
let logRenderToken = 0;
let pixelsPerMetre = DEFAULT_PIXELS_PER_METRE;
let zoomFactor = 1;
const imageUrls = new Map();
const decodedImages = new Map();

function createProject(name = "New borehole") {
  return {
    version: 1,
    qrId: createId(),
    name,
    location: "",
    locationSource: "",
    locationCrs: "",
    locationReference: "mga-auto",
    coordinates: null,
    groundLevelRl: 0,
    elevationDatum: "",
    details: Object.fromEntries(BOREHOLE_DETAIL_FIELDS.map((field) => [field, ""])),
    images: [],
    runs: [],
    coreRuns: [],
    zones: [],
  };
}

function createId() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function announce(message, kind = "info") {
  elements.projectStatus.textContent = message;
  elements.projectStatus.dataset.kind = kind;
}

function boreholeQrPayload() {
  return JSON.stringify({
    id: project.qrId,
    projectName: project.name,
    projectNumber: project.details.projectNumber,
    boreholeId: project.details.boreholeId,
    location: project.location,
    coordinateSystem: CRS_OPTIONS[project.locationReference]?.label || "",
    coordinates: project.coordinates,
    groundRl: project.groundLevelRl,
    drillingStartTime: project.details.drillingStartTime,
    drillingCompletionTime: project.details.drillingCompletionDate,
    drillingContractor: project.details.drillingContractor,
    driller: project.details.driller,
    loggedBy: project.details.loggedBy,
    checkedBy: project.details.checkedBy,
    boreholeDiameterMm: project.details.boreholeDiameter,
    inclinationDegrees: project.details.inclination,
    finalDepthM: project.details.finalDepth,
    terminationReason: project.details.terminationReason,
  });
}

function generateBoreholeQr() {
  if (!window.qrcode) {
    announce("The QR generator could not be loaded. Refresh the page and try again.", "error");
    return;
  }
  try {
    const code = qrcode(0, "L");
    code.addData(boreholeQrPayload());
    code.make();
    elements.boreholeQr.src = code.createDataURL(6, 4);
    elements.qrBoreholeLabel.textContent =
      project.details.boreholeId || project.name || "Borehole identity QR";
    elements.qrStatus.textContent = `Unique identifier: ${project.qrId}`;
    elements.qrResult.hidden = false;
    announce("Borehole QR generated from the current details.", "success");
  } catch (error) {
    announce(`Could not generate the QR: ${error.message}`, "error");
  }
}

function downloadBoreholeQr() {
  if (!elements.boreholeQr.src) return;
  const link = document.createElement("a");
  link.href = elements.boreholeQr.src;
  link.download = `${project.details.boreholeId || project.name || "borehole"}-qr.gif`
    .replace(/[^a-z0-9-_.]+/gi, "-");
  link.click();
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("This browser does not support local borehole storage."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("workspace")) {
        request.result.createObjectStore("workspace");
      }
    };
    request.onsuccess = () => {
      database = request.result;
      resolve(database);
    };
    request.onerror = () => {
      reject(request.error || new Error("Could not open browser storage."));
    };
  });
}

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      reject(request.error || new Error("A browser storage request failed."));
    };
  });
}

function transactionComplete(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      reject(transaction.error || new Error("A browser storage transaction failed."));
    };
    transaction.onabort = () => {
      reject(transaction.error || new Error("The browser storage transaction was cancelled."));
    };
  });
}

function isValidCoreRun(coreRun) {
  if (
    !coreRun ||
    typeof coreRun.id !== "string" ||
    !Number.isFinite(coreRun.fromDepth) ||
    !Number.isFinite(coreRun.toDepth) ||
    !Number.isFinite(coreRun.recoveredLength) ||
    !Number.isFinite(coreRun.qualifyingLength)
  ) {
    return false;
  }
  const runLength = coreRun.toDepth - coreRun.fromDepth;
  return (
    coreRun.fromDepth >= 0 &&
    runLength >= 0.05 &&
    coreRun.toDepth <= MAX_DEPTH &&
    coreRun.recoveredLength >= 0 &&
    coreRun.recoveredLength <= runLength + 0.0001 &&
    coreRun.qualifyingLength >= 0 &&
    coreRun.qualifyingLength <= coreRun.recoveredLength + 0.0001
  );
}

function isStoredProject(value) {
  if (
    !value ||
    value.version !== 1 ||
    typeof value.name !== "string" ||
    (typeof value.location !== "undefined" && typeof value.location !== "string") ||
    (typeof value.locationSource !== "undefined" &&
      !["", "manual", "gps"].includes(value.locationSource)) ||
    (typeof value.locationReference !== "undefined" &&
      !Object.hasOwn(CRS_OPTIONS, value.locationReference)) ||
    (typeof value.locationCrs !== "undefined" &&
      typeof value.locationCrs !== "string") ||
    !Array.isArray(value.images) ||
    !Array.isArray(value.runs) ||
    (typeof value.coreRuns !== "undefined" && !Array.isArray(value.coreRuns)) ||
    !Array.isArray(value.zones)
  ) {
    return false;
  }

  const imageIds = new Set(
    value.images
      .filter(
        (image) =>
          image &&
          typeof image.id === "string" &&
          image.blob instanceof Blob &&
          Number.isInteger(image.width) &&
          Number.isInteger(image.height),
      )
      .map((image) => image.id),
  );
  if (imageIds.size !== value.images.length) return false;

  const validInterval = (item) =>
    Number.isFinite(item.topDepth) &&
    Number.isFinite(item.bottomDepth) &&
    item.topDepth >= 0 &&
    item.bottomDepth > item.topDepth &&
    item.bottomDepth <= MAX_DEPTH;

  return (
    (!Array.isArray(value.coreRuns) || value.coreRuns.every(isValidCoreRun)) &&
    value.runs.every(
      (run) =>
        run &&
        typeof run.id === "string" &&
        imageIds.has(run.imageId) &&
        typeof run.label === "string" &&
        ["ltr", "rtl"].includes(run.direction) &&
        run.crop &&
        Number.isFinite(run.crop.x) &&
        Number.isFinite(run.crop.y) &&
        Number.isFinite(run.crop.width) &&
        Number.isFinite(run.crop.height) &&
        run.crop.x >= 0 &&
        run.crop.y >= 0 &&
        run.crop.width > 0 &&
        run.crop.height > 0 &&
        run.crop.x + run.crop.width <= 1.001 &&
        run.crop.y + run.crop.height <= 1.001 &&
        validInterval(run),
    ) &&
    value.zones.every(
      (zone) =>
        zone &&
        typeof zone.id === "string" &&
        typeof zone.rockName === "string" &&
        (typeof zone.layerType === "undefined" || ["rock", "soil"].includes(zone.layerType)) &&
        typeof zone.note === "string" &&
        SOIL_DETAIL_FIELDS.every(
          (field) => typeof zone[field] === "undefined" || typeof zone[field] === "string",
        ) &&
        ZONE_DETAIL_FIELDS.every(
          (field) => typeof zone[field] === "undefined" || typeof zone[field] === "string",
        ) &&
        Object.entries(ZONE_SELECT_OPTIONS).every(
          ([field, options]) =>
            typeof zone[field] === "undefined" ||
            zone[field] === "" ||
            options.includes(zone[field]),
        ) &&
        validInterval(zone),
    )
  );
}

function normalizeZone(zone) {
  return zone && typeof zone === "object"
    ? {
        ...EMPTY_ZONE_DETAILS,
        ...Object.fromEntries(SOIL_DETAIL_FIELDS.map((field) => [field, ""])),
        layerType: "rock",
        ...zone,
      }
    : zone;
}

function normalizePhotoRow(run) {
  if (run && typeof run.label === "string" && /^Run \d+$/i.test(run.label)) {
    return { ...run, label: run.label.replace(/^Run/i, "Row") };
  }
  return run;
}

function normalizeProject(value) {
  const location = typeof value.location === "string" ? value.location.slice(0, 200) : "";
  const locationSource =
    value.locationSource === "gps"
      ? "gps"
      : location
        ? "manual"
        : "";
  const locationReference =
    value.locationReference === "wgs84"
      ? "wgs84"
      : Object.hasOwn(CRS_OPTIONS, value.locationReference)
        ? value.locationReference
        : value.locationCrs === LEGACY_ZONE_55_CRS
          ? "mga-55"
          : "mga-auto";
  return {
    ...value,
    qrId: typeof value.qrId === "string" && value.qrId ? value.qrId : createId(),
    location,
    locationSource,
    locationCrs:
      typeof value.locationCrs === "string"
        ? value.locationCrs
        : "",
    locationReference,
    coordinates:
      value.coordinates && typeof value.coordinates === "object"
        ? value.coordinates
        : null,
    groundLevelRl: Number.isFinite(value.groundLevelRl) ? value.groundLevelRl : 0,
    elevationDatum: typeof value.elevationDatum === "string" ? value.elevationDatum : "",
    details: Object.fromEntries(
      BOREHOLE_DETAIL_FIELDS.map((field) => [
        field,
        typeof value.details?.[field] !== "string"
          ? ""
          : field === "drillingCompletionDate" && /^\d{4}-\d{2}-\d{2}$/.test(value.details[field])
            ? `${value.details[field]}T00:00`
            : value.details[field],
      ]),
    ),
    runs: value.runs.map(normalizePhotoRow),
    coreRuns: Array.isArray(value.coreRuns) ? value.coreRuns : [],
    zones: value.zones.map(normalizeZone),
  };
}

async function loadProject() {
  try {
    const db = await openDatabase();
    const stored = await requestResult(db.transaction("workspace", "readonly")
      .objectStore("workspace")
      .get("active"));

    if (stored) {
      if (!isStoredProject(stored)) {
        throw new Error("The saved borehole is not valid. Export it for recovery before starting over.");
      }
      project = normalizeProject(stored);
      activeImageId = project.images[0]?.id || null;
      announce("Saved borehole restored from this browser.", "success");
    } else {
      announce("Ready. Borehole changes autosave in this browser.");
    }
  } catch (error) {
    announce(`Local autosave is unavailable: ${error.message} Export your borehole to keep a backup.`, "error");
  }

  elements.projectName.value = project.name;
  renderAll();
}

async function persistProject() {
  if (!database) await openDatabase();
  const transaction = database.transaction("workspace", "readwrite");
  transaction.objectStore("workspace").put(project, "active");
  await transactionComplete(transaction);
  announce("Saved locally in this browser.", "success");
}

function queueSave() {
  window.clearTimeout(saveTimer);
  announce("Unsaved changes…");
  saveTimer = window.setTimeout(() => {
    persistProject().catch((error) => {
      announce(`Autosave failed: ${error.message} Export your borehole to keep a backup.`, "error");
    });
  }, 450);
}

function photoForId(id) {
  return project.images.find((image) => image.id === id);
}

function photoUrl(image) {
  if (!imageUrls.has(image.id)) {
    imageUrls.set(image.id, URL.createObjectURL(image.blob));
  }
  return imageUrls.get(image.id);
}

async function decodedImage(image) {
  if (decodedImages.has(image.id)) return decodedImages.get(image.id);
  const element = new Image();
  element.src = photoUrl(image);
  try {
    await element.decode();
  } catch {
    throw new Error(`Could not decode "${image.name}". Try another image file.`);
  }
  decodedImages.set(image.id, element);
  return element;
}

function renderAll() {
  elements.projectName.value = project.name;
  elements.projectLocation.value = project.location;
  elements.projectCrs.value = project.locationReference || "mga-auto";
  elements.groundLevelRl.value = Number.isFinite(project.groundLevelRl) ? project.groundLevelRl : 0;
  elements.elevationDatum.value = project.elevationDatum || "";
  for (const [field, input] of Object.entries(elements.boreholeDetails)) {
    input.value = project.details[field] || "";
  }
  elements.qrResult.hidden = true;
  renderPhotoList();
  renderPhotoEditor();
  renderRunList();
  renderCoreRunPanel();
  renderZoneList();
  renderZoneForm();
  void renderLog();
}

function renderPhotoList() {
  elements.photoList.replaceChildren();
  elements.photoEmpty.hidden = project.images.length > 0;

  for (const image of project.images) {
    const card = document.createElement("div");
    card.className = `photo-card${image.id === activeImageId ? " is-active" : ""}`;

    const select = document.createElement("button");
    select.className = "photo-select";
    select.type = "button";
    select.setAttribute("aria-current", image.id === activeImageId ? "true" : "false");
    const name = document.createElement("strong");
    name.textContent = image.name;
    const details = document.createElement("span");
    const rowCount = project.runs.filter((run) => run.imageId === image.id).length;
    details.textContent = `${image.width} × ${image.height} px · ${rowCount} marked ${rowCount === 1 ? "row" : "rows"}`;
    select.append(name, details);
    select.addEventListener("click", () => {
      activeImageId = image.id;
      selectedRunId = null;
      pendingCrop = null;
      setMarkingMode(false);
      setActivePanel("images");
      renderAll();
    });

    const remove = document.createElement("button");
    remove.className = "remove-photo";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${image.name} and its marked rows`);
    remove.addEventListener("click", () => {
      void removePhoto(image.id);
    });

    card.append(select, remove);
    elements.photoList.append(card);
  }
}

function renderPhotoEditor() {
  const image = photoForId(activeImageId);
  elements.photoEditor.hidden = !image;
  if (!image) return;

  elements.activePhotoName.textContent = image.name;
  elements.photoPreview.alt = `Core-box photo: ${image.name}`;
  if (elements.photoPreview.dataset.imageId !== image.id) {
    elements.photoPreview.src = photoUrl(image);
    elements.photoPreview.dataset.imageId = image.id;
  }

  elements.photoOverlay.setAttribute("viewBox", `0 0 ${image.width} ${image.height}`);
  elements.photoOverlay.setAttribute("preserveAspectRatio", "none");
  renderPhotoOverlay();
}

function renderPhotoOverlay() {
  const image = photoForId(activeImageId);
  elements.photoOverlay.replaceChildren();
  elements.photoOverlay.classList.toggle("is-marking", markingRun);
  elements.markRunButton.setAttribute("aria-pressed", String(markingRun));
  elements.markRunButton.textContent = markingRun ? "Cancel marking" : "Mark a core row";
  elements.markInstructions.textContent = markingRun
    ? "Drag a rectangle around one core row. Release to set its depth interval."
    : "Mark the core only; exclude row labels and tray dividers.";

  if (!image) return;
  const rows = project.runs.filter((run) => run.imageId === image.id);
  for (const [index, run] of rows.entries()) {
    const rectangle = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rectangle.setAttribute("x", String(run.crop.x * image.width));
    rectangle.setAttribute("y", String(run.crop.y * image.height));
    rectangle.setAttribute("width", String(run.crop.width * image.width));
    rectangle.setAttribute("height", String(run.crop.height * image.height));
    rectangle.setAttribute("rx", "3");
    rectangle.classList.add("photo-run-outline");
    if (run.id === selectedRunId) rectangle.classList.add("is-selected");
    rectangle.style.pointerEvents = "none";
    elements.photoOverlay.append(rectangle);

    const number = document.createElementNS("http://www.w3.org/2000/svg", "text");
    number.setAttribute("x", String(run.crop.x * image.width + 8));
    number.setAttribute("y", String(run.crop.y * image.height + 30));
    number.classList.add("photo-run-number");
    number.textContent = String(index + 1);
    number.style.pointerEvents = "none";
    elements.photoOverlay.append(number);
  }

  if (pendingCrop) {
    const rectangle = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rectangle.setAttribute("x", String(pendingCrop.x * image.width));
    rectangle.setAttribute("y", String(pendingCrop.y * image.height));
    rectangle.setAttribute("width", String(pendingCrop.width * image.width));
    rectangle.setAttribute("height", String(pendingCrop.height * image.height));
    rectangle.setAttribute("rx", "3");
    rectangle.classList.add("photo-run-outline", "is-pending");
    rectangle.style.pointerEvents = "none";
    elements.photoOverlay.append(rectangle);
  }
}

function renderRunList() {
  elements.runList.replaceChildren();
  const rows = project.runs
    .filter((run) => run.imageId === activeImageId)
    .sort((a, b) => a.topDepth - b.topDepth);
  elements.runEmpty.hidden = rows.length > 0;

  for (const run of rows) {
    const card = document.createElement("div");
    card.className = `run-card${run.id === selectedRunId ? " is-editing" : ""}`;

    const select = document.createElement("button");
    select.className = "run-select";
    select.type = "button";
    const name = document.createElement("strong");
    name.textContent = run.label;
    const details = document.createElement("span");
    details.textContent =
      `${run.topDepth.toFixed(2)}–${run.bottomDepth.toFixed(2)} m · ` +
      `${run.direction === "ltr" ? "left to right" : "right to left"}`;
    select.append(name, details);
    select.addEventListener("click", () => editRun(run.id));

    const remove = document.createElement("button");
    remove.className = "remove-photo";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove ${run.label}`);
    remove.addEventListener("click", () => {
      project.runs = project.runs.filter((entry) => entry.id !== run.id);
      if (selectedRunId === run.id) cancelRunEdit();
      renderAll();
      queueSave();
    });

    card.append(select, remove);
    elements.runList.append(card);
  }
}

function coreRunResults(coreRun) {
  const runLength = coreRun.toDepth - coreRun.fromDepth;
  return {
    runLength,
    tcr: (coreRun.recoveredLength / runLength) * 100,
    rqd: (coreRun.qualifyingLength / runLength) * 100,
  };
}

function overallCoreRunResults(coreRuns = project.coreRuns) {
  const totals = coreRuns.reduce(
    (result, coreRun) => {
      result.runLength += coreRun.toDepth - coreRun.fromDepth;
      result.recoveredLength += coreRun.recoveredLength;
      result.qualifyingLength += coreRun.qualifyingLength;
      return result;
    },
    { runLength: 0, recoveredLength: 0, qualifyingLength: 0 },
  );
  return {
    ...totals,
    tcr: totals.runLength > 0 ? (totals.recoveredLength / totals.runLength) * 100 : 0,
    rqd: totals.runLength > 0 ? (totals.qualifyingLength / totals.runLength) * 100 : 0,
  };
}

function renderCoreRunSummary() {
  elements.coreRunSummary.replaceChildren();
  const heading = document.createElement("h3");
  heading.textContent = "Overall results";
  elements.coreRunSummary.append(heading);

  if (project.coreRuns.length === 0) {
    const message = document.createElement("p");
    message.className = "helper-text";
    message.textContent = "Add core runs to calculate overall TCR and RQD.";
    elements.coreRunSummary.append(message);
    return;
  }

  const totals = overallCoreRunResults();
  const summary = document.createElement("dl");
  summary.className = "core-run-metrics";
  for (const [label, value] of [
    ["Total drilled run length", `${totals.runLength.toFixed(2)} m`],
    ["Total recovered core length", `${totals.recoveredLength.toFixed(2)} m`],
    ["Total qualifying core length", `${totals.qualifyingLength.toFixed(2)} m`],
    ["Overall TCR", `${totals.tcr.toFixed(1)}%`],
    ["Overall RQD", `${totals.rqd.toFixed(1)}%`],
  ]) {
    const term = document.createElement("dt");
    term.textContent = label;
    const detail = document.createElement("dd");
    detail.textContent = value;
    summary.append(term, detail);
  }
  elements.coreRunSummary.append(summary);
}

function renderCoreRunList() {
  elements.coreRunList.replaceChildren();
  const coreRuns = [...project.coreRuns].sort((a, b) => a.fromDepth - b.fromDepth);
  elements.coreRunEmpty.hidden = coreRuns.length > 0;

  for (const [index, coreRun] of coreRuns.entries()) {
    const results = coreRunResults(coreRun);
    const card = document.createElement("div");
    card.className = `core-run-card${coreRun.id === selectedCoreRunId ? " is-editing" : ""}`;

    const select = document.createElement("button");
    select.className = "core-run-select";
    select.type = "button";
    const name = document.createElement("strong");
    name.textContent = `Core run ${index + 1}`;
    const details = document.createElement("span");
    details.textContent =
      `${coreRun.fromDepth.toFixed(2)}–${coreRun.toDepth.toFixed(2)} m · ` +
      `Run length ${results.runLength.toFixed(2)} m · ` +
      `Recovered ${coreRun.recoveredLength.toFixed(2)} m · ` +
      `Qualifying ${coreRun.qualifyingLength.toFixed(2)} m · ` +
      `TCR ${results.tcr.toFixed(1)}% · RQD ${results.rqd.toFixed(1)}%`;
    select.append(name, details);
    select.addEventListener("click", () => openCoreRunForm(coreRun));

    const remove = document.createElement("button");
    remove.className = "remove-photo";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove core run ${index + 1}`);
    remove.addEventListener("click", () => removeCoreRun(coreRun.id, index + 1));

    card.append(select, remove);
    elements.coreRunList.append(card);
  }
}

function renderCoreRunPanel() {
  renderCoreRunSummary();
  renderCoreRunList();
}

function renderZoneList() {
  elements.zoneList.replaceChildren();
  elements.zoneListEmpty.hidden = project.zones.length > 0;
  const zones = [...project.zones].sort((a, b) => a.topDepth - b.topDepth);

  for (const [index, zone] of zones.entries()) {
    const card = document.createElement("div");
    card.className = `zone-card${zone.id === selectedZoneId ? " is-selected" : ""}`;

    const select = document.createElement("button");
    select.className = "zone-select";
    select.type = "button";
    const name = document.createElement("strong");
    name.textContent = zoneDisplayName(zone);
    const details = document.createElement("span");
    details.textContent = `${zone.topDepth.toFixed(2)}–${zone.bottomDepth.toFixed(2)} m`;
    select.append(name, details);
    select.addEventListener("click", () => selectZone(zone.id));

    const swatch = document.createElement("span");
    swatch.className = "zone-swatch";
    swatch.style.backgroundColor = ZONE_COLOURS[index % ZONE_COLOURS.length];
    swatch.setAttribute("aria-hidden", "true");

    card.append(select, swatch);
    elements.zoneList.append(card);
  }
}

function setupWorkflowLayout() {
  const workspace = document.querySelector(".workspace");
  const logPanel = document.querySelector(".log-panel");
  const editorPanel = document.querySelector(".editor-panel");

  elements.layerSectionMount.append(elements.zonesPanel);
  elements.testingSectionMount.append(elements.parametersPanel);
  elements.photosSectionMount.append(elements.imagesPanel);
  elements.logView.append(logPanel);
  workspace.remove();
  editorPanel.remove();

  const sectionHeadings = [
    [elements.zonesPanel, "Layer details"],
    [elements.parametersPanel, "Samples and in-situ testing"],
    [elements.imagesPanel, "Core tray photos"],
  ];
  sectionHeadings.forEach(([panel, heading]) => {
    panel.querySelector("h2").textContent = heading;
  });
}

function setWorkflowView(viewName) {
  const showDetails = viewName === "details";
  elements.detailsView.hidden = !showDetails;
  elements.logView.hidden = showDetails;
  elements.detailsViewTab.classList.toggle("is-active", showDetails);
  elements.logViewTab.classList.toggle("is-active", !showDetails);
  elements.detailsViewTab.setAttribute("aria-selected", String(showDetails));
  elements.logViewTab.setAttribute("aria-selected", String(!showDetails));
  if (!showDetails) void renderLog();
}

function setActivePanel(panelName) {
  elements.workflowSection.value = panelName;
  const sections = [
    elements.boreholeDetailsPanel,
    elements.drillingDetailsPanel,
    elements.layerSectionMount,
    elements.groundwaterPanel,
    elements.testingSectionMount,
    elements.photosSectionMount,
  ];
  sections.forEach((section) => {
    section.hidden = section.dataset.section !== panelName;
  });
  elements.imagesPanel.hidden = panelName !== "images";
  elements.zonesPanel.hidden = panelName !== "zones";
  elements.parametersPanel.hidden = panelName !== "parameters";
  setWorkflowView("details");
}

function setSelectOptions(select, options, placeholder = true) {
  const current = select.value;
  select.replaceChildren();
  if (placeholder) {
    const empty = document.createElement("option");
    empty.value = "";
    empty.textContent = "";
    select.append(empty);
  }
  options.forEach((value) => {
    const option = document.createElement("option");
    option.textContent = value;
    option.value = value;
    select.append(option);
  });
  if (options.includes(current)) select.value = current;
}

function updateSoilOptions() {
  if (!SOIL_OPTIONS[elements.soilFields.soilTextureGroup.value]) {
    elements.soilFields.soilTextureGroup.value = "coarse";
  }
  const group = SOIL_OPTIONS[elements.soilFields.soilTextureGroup.value] || SOIL_OPTIONS.coarse;
  const primaryField = elements.soilFields.soilPrimaryComponent;
  setSelectOptions(primaryField, group.primary);
  if (!group.primary.includes(primaryField.value)) primaryField.value = group.primary[0];

  const primary = primaryField.value;
  setSelectOptions(
    elements.soilFields.soilSecondaryComponent,
    Array.isArray(group.secondary) ? group.secondary : group.secondary[primary],
  );
  const secondary = elements.soilFields.soilSecondaryComponent.value;
  const minorOptions = Array.isArray(group.minor) ? group.minor : group.minor[primary];
  const excludedBySecondary =
    secondary === "Sandy"
      ? ["With sand", "Trace sand"]
      : secondary === "Gravelly"
        ? ["With gravel", "Trace gravel"]
        : secondary === "Silty"
          ? ["With silt", "Trace silt"]
          : secondary === "Clayey"
            ? ["With clay", "Trace clay"]
            : [];
  setSelectOptions(
    elements.soilFields.soilMinorComponent,
    minorOptions.filter((option) => !excludedBySecondary.includes(option)),
  );
  setSelectOptions(elements.soilFields.soilClassification, group.classification);
  setSelectOptions(elements.soilFields.soilMoistureCondition, group.moisture);

  const isCoarse = elements.soilFields.soilTextureGroup.value === "coarse";
  elements.soilPlasticityField.hidden = isCoarse;
  elements.coarseParticleFields.hidden = !isCoarse;
  elements.soilStrengthTypeField.hidden = !isCoarse;
  elements.soilConsistencyField.hidden =
    isCoarse && elements.soilFields.soilStrengthType.value !== "cohesive";
  elements.soilRelativeDensityField.hidden =
    !isCoarse || elements.soilFields.soilStrengthType.value !== "non-cohesive";

  if (!isCoarse) {
    elements.soilFields.soilStrengthType.value = "cohesive";
    elements.soilFields.soilParticleCharacteristics.value = "";
    elements.soilFields.soilParticleShape.value = "";
    elements.soilFields.soilRelativeDensity.value = "";
  } else {
    elements.soilFields.soilPlasticity.value = "";
    if (elements.soilFields.soilStrengthType.value === "cohesive") {
      elements.soilFields.soilRelativeDensity.value = "";
    } else {
      elements.soilFields.soilConsistency.value = "";
    }
  }
}

function updateLayerMode() {
  const isSoil = elements.layerType.value === "soil";
  elements.rockDetails.hidden = isSoil;
  elements.soilDetails.hidden = !isSoil;
  elements.rockName.required = !isSoil;
  if (isSoil) updateSoilOptions();
}

function zoneDisplayName(zone) {
  if (zone.layerType !== "soil") return zone.rockName || "Unnamed layer";
  return [zone.soilPrimaryComponent, zone.soilClassification]
    .filter(Boolean)
    .join(" · ") || "Soil layer";
}

function sentence(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  return `${text.charAt(0).toUpperCase()}${text.slice(1).replace(/[.;]$/, "")}.`;
}

function zoneDescription(zone) {
  if (zone.layerType === "soil") {
    const composition = [
      zone.soilOrigin && zone.soilOrigin.toLowerCase(),
      zone.soilSecondaryComponent && zone.soilSecondaryComponent.toLowerCase(),
      zone.soilPrimaryComponent && zone.soilPrimaryComponent.toLowerCase(),
      zone.soilClassification && `(${zone.soilClassification})`,
    ]
      .filter(Boolean)
      .join(" ");
    const clauses = [
      composition,
      zone.soilMinorComponent && zone.soilMinorComponent.toLowerCase(),
      zone.soilColour && `${zone.soilColour.toLowerCase()}`,
      zone.soilMoistureCondition && zone.soilMoistureCondition.toLowerCase(),
      zone.soilConsistency && `consistency ${zone.soilConsistency}`,
      zone.soilRelativeDensity && `relative density ${zone.soilRelativeDensity}`,
    ].filter(Boolean);
    const properties = [
      ["Soil texture", zone.soilTextureGroup === "coarse" ? "Coarse grained soil" : zone.soilTextureGroup === "fine" ? "Fine grained soil" : ""],
      ["Organic content", zone.soilOrganicContent],
      ["Carbonate content", zone.soilCarbonateContent],
      ["Plasticity", zone.soilPlasticity],
      ["Particle characteristics", zone.soilParticleCharacteristics],
      ["Particle shape", zone.soilParticleShape],
      ["Strength behaviour", zone.soilStrengthType === "cohesive" ? "Cohesive soil" : zone.soilStrengthType === "non-cohesive" ? "Non-cohesive soil" : ""],
      ["Cementation", zone.soilCementation],
      ["Zoning", zone.soilZoning],
      ["Defects", zone.soilDefects],
      ["Mixed soils", zone.soilMixed],
    ].filter(([, value]) => value);
    return [
      sentence(clauses.join(", ")),
      ...properties.map(([label, value]) => `${label}: ${value}.`),
      sentence(zone.soilNote),
    ].filter(Boolean).join(" ");
  }

  const opening = [
    zone.rockName,
    zone.grainSizeAndType && zone.grainSizeAndType.toLowerCase(),
    zone.colour && zone.colour.toLowerCase(),
  ].filter(Boolean).join(", ");
  const properties = [
    ["Texture and fabric", zone.textureFabric],
    ["Features, inclusions and minor components", zone.featuresInclusionsMinorComponents],
    ["Moisture", zone.moistureContent],
    ["Durability", zone.durability],
    ["Rock material strength", zone.rockMaterialStrength],
    ["Degree of weathering", zone.degreeWeathering],
    ["Degree of alteration", zone.degreeAlteration],
    ["Defects", zone.descriptionOfDefects],
    ["Stratigraphic unit", zone.stratigraphicUnit],
    ["Geological structure", zone.geologicalStructure],
  ].filter(([, value]) => value);
  return [
    sentence(opening || "Unnamed rock layer"),
    ...properties.map(([label, value]) => `${label}: ${value.replace(/[.;]$/, "")}.`),
    sentence(zone.note),
  ].filter(Boolean).join(" ");
}

function renderZoneForm() {
  const zone = draftZone || project.zones.find((entry) => entry.id === selectedZoneId);
  elements.zoneFormContainer.hidden = !zone;
  elements.zoneEmpty.hidden = Boolean(zone);
  if (!zone) return;

  elements.zoneFormHeading.textContent = draftZone ? "Describe new layer" : "Edit layer";
  elements.zoneTopDepth.value = zone.topDepth.toFixed(2);
  elements.zoneBottomDepth.value = zone.bottomDepth.toFixed(2);
  elements.layerType.value = zone.layerType || "rock";
  elements.rockName.value = zone.rockName || "";
  for (const [field, input] of Object.entries(elements.zoneFields)) {
    input.value = zone[field] || "";
  }
  for (const [field, input] of Object.entries(elements.soilFields)) {
    input.value = zone[field] || "";
  }
  updateLayerMode();
  elements.deleteZoneButton.hidden = Boolean(draftZone);
  elements.zoneValidation.textContent = "";
  delete elements.zoneValidation.dataset.kind;
}

function renderZoneBlocks() {
  const entries = project.zones.map((zone) => ({ zone, draft: false }));
  if (draftZone) entries.push({ zone: draftZone, draft: true });
  elements.logDiagram.querySelectorAll(".zone-description").forEach((item) => item.remove());

  for (const [index, entry] of entries.entries()) {
    const { zone, draft } = entry;
    const block = document.createElement("button");
    block.type = "button";
    block.className = "zone-block";
    block.style.top = `${zone.topDepth * pixelsPerMetre}px`;
    block.style.height = `${Math.max(4, (zone.bottomDepth - zone.topDepth) * pixelsPerMetre)}px`;
    block.style.setProperty("--zone-color", ZONE_COLOURS[index % ZONE_COLOURS.length]);
    block.textContent = draft ? "New layer" : zoneDisplayName(zone);
    block.setAttribute(
      "aria-label",
      `${draft ? "New layer" : zoneDisplayName(zone)}, ${zone.topDepth.toFixed(2)} to ${zone.bottomDepth.toFixed(2)} metres`,
    );
    if (draft) {
      block.classList.add("is-draft");
    } else if (zone.id === selectedZoneId) {
      block.classList.add("is-selected");
    }
    if (!draft) {
      block.addEventListener("click", (event) => {
        event.stopPropagation();
        selectZone(zone.id);
      });
    }
    elements.coreTrack.append(block);

    if (!draft) {
      const description = document.createElement("button");
      description.type = "button";
      description.className = "zone-description";
      description.style.top = `${zone.topDepth * pixelsPerMetre}px`;
      description.style.setProperty("--zone-color", ZONE_COLOURS[index % ZONE_COLOURS.length]);
      const depth = document.createElement("strong");
      depth.className = "zone-description-depth";
      depth.textContent = `${zone.topDepth.toFixed(2)}–${zone.bottomDepth.toFixed(2)} m`;
      const text = document.createElement("span");
      text.textContent = zoneDescription(zone);
      description.append(depth, text);
      description.addEventListener("click", () => selectZone(zone.id));
      elements.logDiagram.append(description);
    }
  }
  window.requestAnimationFrame(() => {
    let previousBottom = -8;
    for (const description of elements.logDiagram.querySelectorAll(".zone-description")) {
      const desiredTop = Number.parseFloat(description.style.top) || 0;
      const top = Math.max(desiredTop, previousBottom + 8);
      description.style.top = `${top}px`;
      previousBottom = top + description.offsetHeight;
    }
    if (previousBottom > 0) {
      const currentHeight = Number.parseFloat(elements.logDiagram.style.height) || 0;
      elements.logDiagram.style.height = `${Math.max(currentHeight, previousBottom + 8)}px`;
    }
  });
}

function sourcePixelsPerMetre() {
  const scales = project.runs
    .map((run) => {
      const image = photoForId(run.imageId);
      if (!image) return null;
      return (run.crop.width * image.width) / (run.bottomDepth - run.topDepth);
    })
    .filter((scale) => Number.isFinite(scale) && scale > 0)
    .sort((a, b) => a - b);
  if (scales.length === 0) return DEFAULT_PIXELS_PER_METRE;

  const middle = Math.floor(scales.length / 2);
  const median =
    scales.length % 2 === 0 ? (scales[middle - 1] + scales[middle]) / 2 : scales[middle];
  return Math.round(Math.max(DEFAULT_PIXELS_PER_METRE, Math.min(MAX_PIXELS_PER_METRE, median)));
}

function updateZoomControls() {
  const hasRuns = project.runs.length > 0;
  elements.zoomLevel.textContent = `${Math.round(zoomFactor * 100)}%`;
  elements.zoomOutButton.disabled = !hasRuns || zoomFactor <= MIN_LOG_ZOOM;
  elements.zoomInButton.disabled = !hasRuns || zoomFactor >= MAX_LOG_ZOOM;
  elements.resetZoomButton.disabled = !hasRuns || zoomFactor === 1;
}

function depthTickStep(maxDepth) {
  if (zoomFactor <= 1 || maxDepth <= 0) return METRES_PER_TICK;
  const steps = [0.01, 0.02, 0.05, 0.1, 0.25, 0.5, METRES_PER_TICK];
  return (
    steps.find(
      (step) =>
        step * pixelsPerMetre >= MIN_DEPTH_MARK_SPACING &&
        Math.ceil(maxDepth / step) <= MAX_DEPTH_MARKS,
    ) || METRES_PER_TICK
  );
}

function setLogZoom(nextZoom) {
  if (project.runs.length === 0) return;
  const next = Math.max(MIN_LOG_ZOOM, Math.min(MAX_LOG_ZOOM, nextZoom));
  if (next === zoomFactor) return;

  const centerDepth =
    (elements.logScroll.scrollTop + elements.logScroll.clientHeight / 2) / pixelsPerMetre;
  zoomFactor = next;
  updateZoomControls();
  void renderLog();
  window.requestAnimationFrame(() => {
    elements.logScroll.scrollTop =
      centerDepth * pixelsPerMetre - elements.logScroll.clientHeight / 2;
  });
}

function renderLog() {
  const token = ++logRenderToken;
  elements.logDiagram.querySelectorAll(".zone-description").forEach((item) => item.remove());
  if (project.runs.length === 0) zoomFactor = 1;
  pixelsPerMetre = Math.round(sourcePixelsPerMetre() * zoomFactor);
  updateZoomControls();
  const maxDepth = Math.max(
    0,
    ...project.runs.map((run) => run.bottomDepth),
    ...project.zones.map((zone) => zone.bottomDepth),
    ...(draftZone ? [draftZone.bottomDepth] : []),
  );
  const tickStep = depthTickStep(maxDepth);
  const tickCount = Math.max(1, Math.ceil(maxDepth / tickStep));
  const height = tickCount * tickStep * pixelsPerMetre;

  elements.logDiagram.style.height = `${height}px`;
  elements.depthAxis.replaceChildren();
  elements.coreTrack.replaceChildren();
  elements.coreTrack.style.height = `${height}px`;
  elements.drawZoneButton.disabled = project.runs.length === 0;
  elements.logEmpty.hidden = project.runs.length > 0 || project.zones.length > 0;

  for (let index = 0; index <= tickCount; index += 1) {
    const depth = Math.round(index * tickStep * 100) / 100;
    const mark = document.createElement("div");
    mark.className = "depth-mark";
    mark.style.top = `${depth * pixelsPerMetre}px`;
    const label = document.createElement("span");
    label.textContent = `${depth.toFixed(2)} m`;
    mark.append(label);
    elements.depthAxis.append(mark);
  }

  const runs = [...project.runs].sort((a, b) => a.topDepth - b.topDepth);
  void (async () => {
    try {
      for (const run of runs) {
        if (token !== logRenderToken) return;
        const image = photoForId(run.imageId);
        if (!image) continue;
        const imageElement = await decodedImage(image);
        if (token !== logRenderToken) return;

        const runHeight = (run.bottomDepth - run.topDepth) * pixelsPerMetre;
        const canvas = createRunCanvas(run, image, imageElement);
        const runWidth = (runHeight * canvas.width) / canvas.height;
        canvas.style.top = `${run.topDepth * pixelsPerMetre}px`;
        canvas.style.height = `${runHeight}px`;
        canvas.setAttribute(
          "aria-label",
          `${run.label}, ${run.topDepth.toFixed(2)} to ${run.bottomDepth.toFixed(2)} metres`,
        );
        canvas.title = `${run.label}: ${run.topDepth.toFixed(2)}–${run.bottomDepth.toFixed(2)} m`;

        elements.coreTrack.append(canvas);

        const label = document.createElement("span");
        label.className = "run-label";
        label.style.top = `${run.topDepth * pixelsPerMetre + 2}px`;
        label.style.left = `${(elements.coreTrack.clientWidth + runWidth) / 2 + 8}px`;
        label.style.right = "auto";
        label.textContent = run.label;
        label.setAttribute("aria-hidden", "true");
        elements.coreTrack.append(label);
      }

      if (token !== logRenderToken) return;
      renderZoneBlocks();
      elements.logInstructions.textContent = drawingZone
        ? "Drag down the core column to define a layer interval. Depths are in metres."
        : project.runs.length > 0
          ? "Select “Draw layer interval”, then drag over the core column. Click a layer to edit it."
          : "Add core rows to build the depth view. Depth increases downwards.";
      elements.coreTrack.classList.toggle("is-drawing", drawingZone);
      elements.drawZoneButton.setAttribute("aria-pressed", String(drawingZone));
      elements.drawZoneButton.textContent = drawingZone ? "Cancel drawing" : "Draw layer interval";
    } catch (error) {
      announce(`Could not render the core log: ${error.message}`, "error");
    }
  })();
}

function createRunCanvas(run, image, imageElement) {
  const cropX = Math.round(run.crop.x * image.width);
  const cropY = Math.round(run.crop.y * image.height);
  const cropWidth = Math.max(1, Math.round(run.crop.width * image.width));
  const cropHeight = Math.max(1, Math.round(run.crop.height * image.height));
  const canvas = document.createElement("canvas");
  canvas.className = "run-image";
  canvas.width = cropHeight;
  canvas.height = cropWidth;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser could not create the core preview.");
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(run.direction === "ltr" ? Math.PI / 2 : -Math.PI / 2);
  context.drawImage(
    imageElement,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    -cropWidth / 2,
    -cropHeight / 2,
    cropWidth,
    cropHeight,
  );
  return canvas;
}

function setMarkingMode(enabled) {
  markingRun = enabled;
  photoDragStart = null;
  elements.photoOverlay.classList.toggle("is-marking", enabled);
  elements.markRunButton.setAttribute("aria-pressed", String(enabled));
  elements.markRunButton.textContent = enabled ? "Cancel marking" : "Mark a core row";
  elements.markInstructions.textContent = enabled
    ? "Drag a rectangle around one core row. Release to set its depth interval."
    : "Mark the core only; exclude row labels and tray dividers.";
  renderPhotoOverlay();
}

function photoPoint(event) {
  const image = photoForId(activeImageId);
  const bounds = elements.photoOverlay.getBoundingClientRect();
  if (!image || bounds.width <= 0 || bounds.height <= 0) return null;
  return {
    x: Math.max(0, Math.min(image.width, ((event.clientX - bounds.left) / bounds.width) * image.width)),
    y: Math.max(0, Math.min(image.height, ((event.clientY - bounds.top) / bounds.height) * image.height)),
  };
}

function setPendingCrop(start, end) {
  const image = photoForId(activeImageId);
  if (!image) return;
  const left = Math.min(start.x, end.x);
  const top = Math.min(start.y, end.y);
  const width = Math.abs(end.x - start.x);
  const height = Math.abs(end.y - start.y);
  if (width < 12 || height < 12) {
    announce("The marked row is too small. Drag around the full core row.", "error");
    return;
  }

  pendingCrop = {
    x: left / image.width,
    y: top / image.height,
    width: width / image.width,
    height: height / image.height,
  };
  setMarkingMode(false);
  openRunForm();
}

function defaultRunTop() {
  return Math.max(0, ...project.runs.map((run) => run.bottomDepth));
}

function openRunForm(run = null) {
  selectedRunId = run?.id || null;
  if (run) {
    pendingCrop = run.crop;
  } else {
    const top = defaultRunTop();
    elements.runLabel.value = `Row ${project.runs.length + 1}`;
    elements.runTopDepth.value = top.toFixed(2);
    elements.runBottomDepth.value = (top + 1).toFixed(2);
    elements.runDirection.value = "ltr";
  }

  elements.runFormHeading.textContent = run ? "Edit row depth interval" : "Row depth interval";
  elements.saveRunButton.textContent = run ? "Save row" : "Add row";
  elements.runForm.hidden = false;
  if (run) {
    elements.runLabel.value = run.label;
    elements.runTopDepth.value = run.topDepth.toFixed(2);
    elements.runBottomDepth.value = run.bottomDepth.toFixed(2);
    elements.runDirection.value = run.direction;
  }
  setMarkingMode(false);
  renderRunList();
  renderPhotoOverlay();
  elements.runLabel.focus();
}

function cancelRunEdit() {
  selectedRunId = null;
  pendingCrop = null;
  elements.runForm.reset();
  elements.runForm.hidden = true;
  renderRunList();
  renderPhotoOverlay();
}

function overlaps(interval, entries, exceptId = null) {
  return entries.some(
    (entry) =>
      entry.id !== exceptId &&
      interval.topDepth < entry.bottomDepth - 0.0001 &&
      entry.topDepth < interval.bottomDepth - 0.0001,
  );
}

function validInterval(topDepth, bottomDepth) {
  return (
    Number.isFinite(topDepth) &&
    Number.isFinite(bottomDepth) &&
    topDepth >= 0 &&
    bottomDepth > topDepth &&
    bottomDepth <= MAX_DEPTH &&
    bottomDepth - topDepth >= 0.05
  );
}

function saveRun(event) {
  event.preventDefault();
  const image = photoForId(activeImageId);
  const topDepth = Number(elements.runTopDepth.value);
  const bottomDepth = Number(elements.runBottomDepth.value);
  const existing = project.runs.find((run) => run.id === selectedRunId);

  if (!image || !pendingCrop) {
    announce("Mark a core row in the selected photo before adding the row.", "error");
    return;
  }
  if (!validInterval(topDepth, bottomDepth)) {
    announce(`Enter a valid interval between 0 and ${MAX_DEPTH} m; bottom must be at least 0.05 m deeper.`, "error");
    return;
  }

  const candidate = {
    id: existing?.id || createId(),
    imageId: image.id,
    label: elements.runLabel.value.trim(),
    topDepth,
    bottomDepth,
    direction: elements.runDirection.value,
    crop: pendingCrop,
  };
  if (!candidate.label) {
    announce("Enter a label for this core row.", "error");
    return;
  }
  if (overlaps(candidate, project.runs, candidate.id)) {
    announce("This depth interval overlaps another marked row. Adjust the depth contacts first.", "error");
    return;
  }

  if (existing) {
    project.runs = project.runs.map((run) => (run.id === existing.id ? candidate : run));
  } else {
    project.runs.push(candidate);
  }
  project.runs.sort((a, b) => a.topDepth - b.topDepth);
  cancelRunEdit();
  renderAll();
  queueSave();
}

function openCoreRunForm(coreRun = null) {
  selectedCoreRunId = coreRun?.id || null;
  elements.coreRunForm.reset();
  elements.coreRunValidation.textContent = "";
  delete elements.coreRunValidation.dataset.kind;
  elements.coreRunFormHeading.textContent = coreRun ? "Edit core run details" : "Core run details";
  elements.saveCoreRunButton.textContent = coreRun ? "Save core run" : "Add core run";
  elements.deleteCoreRunButton.hidden = !coreRun;
  elements.coreRunForm.hidden = false;

  if (coreRun) {
    elements.coreRunFromDepth.value = coreRun.fromDepth.toFixed(2);
    elements.coreRunToDepth.value = coreRun.toDepth.toFixed(2);
    elements.recoveredCoreLength.value = coreRun.recoveredLength.toFixed(2);
    elements.qualifyingCoreLength.value = coreRun.qualifyingLength.toFixed(2);
  } else {
    const deepestRun = Math.max(0, ...project.coreRuns.map((entry) => entry.toDepth));
    const fromDepth = Math.min(deepestRun, MAX_DEPTH - 1);
    elements.coreRunFromDepth.value = fromDepth.toFixed(2);
    elements.coreRunToDepth.value = (fromDepth + 1).toFixed(2);
  }
  renderCoreRunList();
  elements.coreRunFromDepth.focus();
}

function cancelCoreRunEdit() {
  selectedCoreRunId = null;
  elements.coreRunForm.reset();
  elements.coreRunForm.hidden = true;
  elements.coreRunValidation.textContent = "";
  delete elements.coreRunValidation.dataset.kind;
  renderCoreRunList();
}

function coreRunIntervalsOverlap(candidate, entries, exceptId = null) {
  return entries.some(
    (entry) =>
      entry.id !== exceptId &&
      candidate.fromDepth < entry.toDepth - 0.0001 &&
      entry.fromDepth < candidate.toDepth - 0.0001,
  );
}

function showCoreRunValidation(message) {
  elements.coreRunValidation.textContent = message;
  elements.coreRunValidation.dataset.kind = "error";
  announce(message, "error");
}

function saveCoreRun(event) {
  event.preventDefault();
  elements.coreRunValidation.textContent = "";
  delete elements.coreRunValidation.dataset.kind;
  const existing = project.coreRuns.find((entry) => entry.id === selectedCoreRunId);
  const candidate = {
    id: existing?.id || createId(),
    fromDepth: Number(elements.coreRunFromDepth.value),
    toDepth: Number(elements.coreRunToDepth.value),
    recoveredLength: Number(elements.recoveredCoreLength.value),
    qualifyingLength: Number(elements.qualifyingCoreLength.value),
  };
  const runLength = candidate.toDepth - candidate.fromDepth;

  if (!validInterval(candidate.fromDepth, candidate.toDepth)) {
    showCoreRunValidation(`Enter a valid core run interval between 0 and ${MAX_DEPTH} m; the to depth must be at least 0.05 m deeper.`);
    return;
  }
  if (
    !Number.isFinite(candidate.recoveredLength) ||
    candidate.recoveredLength < 0 ||
    candidate.recoveredLength > runLength + 0.0001
  ) {
    showCoreRunValidation(`Recovered core length must be between 0 and ${runLength.toFixed(2)} m.`);
    return;
  }
  if (
    !Number.isFinite(candidate.qualifyingLength) ||
    candidate.qualifyingLength < 0 ||
    candidate.qualifyingLength > candidate.recoveredLength + 0.0001
  ) {
    showCoreRunValidation("Qualifying core length must be between 0 and the recovered core length.");
    return;
  }
  if (coreRunIntervalsOverlap(candidate, project.coreRuns, candidate.id)) {
    showCoreRunValidation("This core run overlaps another core run. Adjust the from/to depths first.");
    return;
  }

  project.coreRuns = existing
    ? project.coreRuns.map((entry) => (entry.id === existing.id ? candidate : entry))
    : [...project.coreRuns, candidate];
  project.coreRuns.sort((a, b) => a.fromDepth - b.fromDepth);
  cancelCoreRunEdit();
  renderCoreRunPanel();
  queueSave();
}

function removeCoreRun(id, runNumber) {
  if (!window.confirm(`Remove core run ${runNumber}?`)) return;
  project.coreRuns = project.coreRuns.filter((coreRun) => coreRun.id !== id);
  if (selectedCoreRunId === id) cancelCoreRunEdit();
  renderCoreRunPanel();
  queueSave();
}

function editRun(id) {
  const run = project.runs.find((entry) => entry.id === id);
  if (!run) return;
  activeImageId = run.imageId;
  selectedZoneId = null;
  draftZone = null;
  setActivePanel("images");
  renderPhotoList();
  renderPhotoEditor();
  renderRunList();
  openRunForm(run);
}

async function removePhoto(id) {
  const image = photoForId(id);
  if (!image) return;
  const rowCount = project.runs.filter((run) => run.imageId === id).length;
  const message = rowCount > 0
    ? `Remove "${image.name}" and its ${rowCount} marked ${rowCount === 1 ? "row" : "rows"}?`
    : `Remove "${image.name}"?`;
  if (!window.confirm(message)) return;

  URL.revokeObjectURL(imageUrls.get(id) || "");
  imageUrls.delete(id);
  decodedImages.delete(id);
  project.images = project.images.filter((entry) => entry.id !== id);
  project.runs = project.runs.filter((run) => run.imageId !== id);
  if (activeImageId === id) activeImageId = project.images[0]?.id || null;
  if (project.runs.some((run) => run.id === selectedRunId)) selectedRunId = null;
  pendingCrop = null;
  elements.runForm.hidden = true;
  setMarkingMode(false);
  renderAll();
  queueSave();
}

function setActiveZone(zone) {
  selectedZoneId = zone.id;
  draftZone = null;
  setActivePanel("zones");
  renderZoneForm();
  renderZoneList();
  void renderLog();
}

function selectZone(id) {
  const zone = project.zones.find((entry) => entry.id === id);
  if (zone) setActiveZone(zone);
}

function renderZoneDraft() {
  if (!draftZone) return;
  setActivePanel("zones");
  renderZoneForm();
  void renderLog();
}

function openManualZone() {
  const topDepth = project.zones.reduce(
    (depth, zone) => Math.max(depth, zone.bottomDepth),
    0,
  );
  if (topDepth >= MAX_DEPTH) {
    announce("The borehole has already reached the maximum supported depth of 500 m.", "error");
    return;
  }
  selectedZoneId = null;
  draftZone = {
    id: createId(),
    topDepth,
    bottomDepth: Math.min(topDepth + 1, MAX_DEPTH),
    layerType: "rock",
    rockName: "",
    ...EMPTY_ZONE_DETAILS,
    ...Object.fromEntries(SOIL_DETAIL_FIELDS.map((field) => [field, ""])),
  };
  setActivePanel("zones");
  renderZoneForm();
  void renderLog();
  elements.zoneTopDepth.focus();
  elements.zoneTopDepth.select();
}

function saveZone(event) {
  event.preventDefault();
  const topDepth = Number(elements.zoneTopDepth.value);
  const bottomDepth = Number(elements.zoneBottomDepth.value);
  const layerType = elements.layerType.value;
  const rockName = elements.rockName.value.trim();
  const details = Object.fromEntries(
    Object.entries(elements.zoneFields).map(([field, input]) => [field, input.value.trim()]),
  );
  const soilDetails = Object.fromEntries(
    Object.entries(elements.soilFields).map(([field, input]) => [field, input.value.trim()]),
  );
  const original = project.zones.find((zone) => zone.id === selectedZoneId);

  if (!validInterval(topDepth, bottomDepth)) {
    showZoneError(`Enter a valid interval between 0 and ${MAX_DEPTH} m; bottom must be at least 0.05 m deeper.`);
    return;
  }
  if (layerType === "rock" && !rockName) {
    showZoneError("Enter a rock name for this layer.");
    return;
  }
  if (
    layerType === "soil" &&
    (!soilDetails.soilPrimaryComponent || !soilDetails.soilClassification)
  ) {
    showZoneError("Select the soil primary component and soil classification.");
    return;
  }

  const candidate = {
    id: draftZone?.id || original?.id || createId(),
    topDepth,
    bottomDepth,
    layerType,
    rockName: layerType === "rock" ? rockName : "",
    ...details,
    ...soilDetails,
  };
  if (overlaps(candidate, project.zones, candidate.id)) {
    showZoneError("This layer overlaps another logged layer. Adjust the depth contacts first.");
    return;
  }

  if (original) {
    project.zones = project.zones.map((zone) => (zone.id === original.id ? candidate : zone));
  } else {
    project.zones.push(candidate);
  }
  project.zones.sort((a, b) => a.topDepth - b.topDepth);
  draftZone = null;
  selectedZoneId = candidate.id;
  renderAll();
  queueSave();
}

function showZoneError(message) {
  elements.zoneValidation.textContent = message;
  elements.zoneValidation.dataset.kind = "error";
}

function cancelZoneEdit() {
  draftZone = null;
  selectedZoneId = null;
  renderZoneForm();
  void renderLog();
}

function deleteSelectedZone() {
  const zone = project.zones.find((entry) => entry.id === selectedZoneId);
  if (!zone || !window.confirm(`Delete the ${zoneDisplayName(zone)} layer?`)) return;
  project.zones = project.zones.filter((entry) => entry.id !== zone.id);
  selectedZoneId = null;
  renderAll();
  queueSave();
}

function setZoneDrawing(enabled) {
  drawingZone = enabled;
  zoneDragStart = null;
  if (enabled) {
    setMarkingMode(false);
    pendingCrop = null;
    elements.runForm.hidden = true;
  }
  elements.coreTrack.classList.toggle("is-drawing", enabled);
  elements.drawZoneButton.setAttribute("aria-pressed", String(enabled));
  elements.drawZoneButton.textContent = enabled ? "Cancel drawing" : "Draw layer interval";
  elements.logInstructions.textContent = enabled
    ? "Drag down the core column to define a layer interval. Depths are in metres."
    : "Select “Draw layer interval”, then drag over the core column. Click a layer to edit it.";
  if (!enabled) {
    const selection = elements.coreTrack.querySelector(".zone-selection");
    selection?.remove();
  }
}

function depthAtPointer(event) {
  const bounds = elements.coreTrack.getBoundingClientRect();
  return Math.max(0, Math.min(MAX_DEPTH, (event.clientY - bounds.top) / pixelsPerMetre));
}

function updateZoneSelection(start, end) {
  let selection = elements.coreTrack.querySelector(".zone-selection");
  if (!selection) {
    selection = document.createElement("div");
    selection.className = "zone-selection";
    elements.coreTrack.append(selection);
  }
  const top = Math.min(start, end) * pixelsPerMetre;
  const height = Math.abs(end - start) * pixelsPerMetre;
  selection.style.top = `${top}px`;
  selection.style.height = `${height}px`;
}

function finishZoneSelection(start, end) {
  const topDepth = Math.round(Math.min(start, end) * 100) / 100;
  const bottomDepth = Math.round(Math.max(start, end) * 100) / 100;
  if (bottomDepth - topDepth < 0.05) {
    announce("Drag a longer interval to create a layer at least 0.05 m thick.", "error");
    return;
  }
  draftZone = {
    id: createId(),
    topDepth,
    bottomDepth,
    layerType: "rock",
    rockName: "",
    note: "",
  };
  selectedZoneId = null;
  setZoneDrawing(false);
  renderZoneDraft();
  elements.layerType.focus();
}

function clearObjectUrls() {
  for (const url of imageUrls.values()) URL.revokeObjectURL(url);
  imageUrls.clear();
  decodedImages.clear();
}

async function newProject() {
  const hasContent =
    project.images.length > 0 ||
    project.runs.length > 0 ||
    project.coreRuns.length > 0 ||
    project.zones.length > 0;
  if (hasContent && !window.confirm("Start a new borehole? Export the current borehole first if you need to keep it.")) {
    return;
  }
  window.clearTimeout(saveTimer);
  clearObjectUrls();
  project = createProject();
  activeImageId = null;
  selectedRunId = null;
  selectedCoreRunId = null;
  selectedZoneId = null;
  pendingCrop = null;
  draftZone = null;
  setMarkingMode(false);
  setZoneDrawing(false);
  setActivePanel("details");
  renderAll();
  try {
    await persistProject();
    announce("New borehole created and saved in this browser.", "success");
  } catch (error) {
    announce(`Could not save the new borehole: ${error.message}`, "error");
  }
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read an image for export."));
    reader.readAsDataURL(blob);
  });
}

async function exportProject() {
  try {
    const images = await Promise.all(
      project.images.map(async (image) => ({
        id: image.id,
        name: image.name,
        width: image.width,
        height: image.height,
        dataUrl: await blobToDataUrl(image.blob),
      })),
    );
    const exportDocument = {
      schema: "sameera-core-log",
      version: 1,
      qrId: project.qrId,
      name: project.name,
      location: project.location,
      locationSource: project.locationSource,
      locationCrs: project.locationCrs,
      locationReference: project.locationReference,
      coordinates: project.coordinates,
      groundLevelRl: project.groundLevelRl,
      elevationDatum: project.elevationDatum,
      details: project.details,
      images,
      runs: project.runs,
      coreRuns: project.coreRuns,
      zones: project.zones,
    };
    const file = new Blob([JSON.stringify(exportDocument)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = window.document.createElement("a");
    link.href = url;
    link.download = `${project.name.replace(/[^a-z0-9-_]+/gi, "-").replace(/^-|-$/g, "") || "borehole"}.bhlog`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce("Borehole exported with its photos and log data.", "success");
  } catch (error) {
    announce(`Could not export the borehole: ${error.message}`, "error");
  }
}

function appendReportText(parent, tagName, text, className = "") {
  const element = document.createElement(tagName);
  element.textContent = text;
  if (className) element.className = className;
  parent.append(element);
  return element;
}

function renderReportLayerDetails(container, zone, layerNumber) {
  const card = document.createElement("section");
  card.className = "pdf-layer";
  card.style.setProperty("--pdf-zone-color", ZONE_COLOURS[layerNumber % ZONE_COLOURS.length]);
  const heading = document.createElement("div");
  heading.className = "pdf-layer-heading";
  appendReportText(heading, "span", String(layerNumber + 1).padStart(2, "0"), "pdf-layer-number");
  appendReportText(heading, "h4", zoneDisplayName(zone));
  card.append(heading);
  appendReportText(
    card,
    "p",
    `${zone.topDepth.toFixed(2)}–${zone.bottomDepth.toFixed(2)} m`,
    "pdf-layer-depth",
  );
  const rockFields = [
    ["Grain size and type", "grainSizeAndType"],
    ["Colour", "colour"],
    ["Texture and fabric", "textureFabric"],
    ["Features, inclusions and minor components", "featuresInclusionsMinorComponents"],
    ["Moisture content", "moistureContent"],
    ["Durability", "durability"],
    ["Rock material strength", "rockMaterialStrength"],
    ["Degree of weathering", "degreeWeathering"],
    ["Degree of alteration", "degreeAlteration"],
    ["Description of defects", "descriptionOfDefects"],
    ["Stratigraphic unit", "stratigraphicUnit"],
    ["Geological structure", "geologicalStructure"],
    ["Additional note", "note"],
  ];
  const soilFields = [
    ["Soil texture", "soilTextureGroup"],
    ["Primary component", "soilPrimaryComponent"],
    ["Secondary component", "soilSecondaryComponent"],
    ["Minor component", "soilMinorComponent"],
    ["Organic content", "soilOrganicContent"],
    ["Carbonate content", "soilCarbonateContent"],
    ["Plasticity", "soilPlasticity"],
    ["Particle characteristics", "soilParticleCharacteristics"],
    ["Particle shape", "soilParticleShape"],
    ["Colour", "soilColour"],
    ["Soil classification", "soilClassification"],
    ["Moisture condition", "soilMoistureCondition"],
    ["Strength behaviour", "soilStrengthType"],
    ["Consistency", "soilConsistency"],
    ["Relative density", "soilRelativeDensity"],
    ["Cementation", "soilCementation"],
    ["Zoning", "soilZoning"],
    ["Defects", "soilDefects"],
    ["Mixed soils", "soilMixed"],
    ["Soil origin", "soilOrigin"],
    ["Additional note", "soilNote"],
  ];
  const fields = zone.layerType === "soil" ? soilFields : rockFields;
  const details = document.createElement("dl");
  details.className = "pdf-layer-details";
  for (const [label, field] of fields) {
    if (!zone[field]) continue;
    let displayValue = zone[field];
    if (field === "soilTextureGroup") {
      displayValue = zone[field] === "coarse" ? "Coarse grained soil" : "Fine grained soil";
    } else if (field === "soilStrengthType") {
      displayValue = zone[field] === "cohesive" ? "Cohesive soil" : "Non-cohesive soil";
    }
    appendReportText(details, "dt", label);
    appendReportText(details, "dd", displayValue);
  }
  if (details.childElementCount > 0) card.append(details);
  container.append(card);
}

function renderReportCoreRecovery(container, pageStart, pageEnd, pageIndex) {
  const section = document.createElement("section");
  section.className = "pdf-recovery-section";
  appendReportText(section, "h2", "Core recovery: TCR and RQD");
  const coreRuns = [...project.coreRuns]
    .sort((a, b) => a.fromDepth - b.fromDepth)
    .map((coreRun, index) => ({ coreRun, index }));

  if (coreRuns.length === 0) {
    appendReportText(section, "p", "No core recovery parameters entered.");
    container.append(section);
    return;
  }

  if (pageIndex === 0) {
    const totals = overallCoreRunResults();
    appendReportText(
      section,
      "p",
      `Overall weighted results: drilled ${totals.runLength.toFixed(2)} m; recovered ` +
        `${totals.recoveredLength.toFixed(2)} m; qualifying ${totals.qualifyingLength.toFixed(2)} m; ` +
        `TCR ${totals.tcr.toFixed(1)}%; RQD ${totals.rqd.toFixed(1)}%.`,
      "pdf-recovery-summary",
    );
  }

  const pageRuns = coreRuns.filter(
    ({ coreRun }) => coreRun.toDepth > pageStart && coreRun.fromDepth < pageEnd,
  );
  if (pageRuns.length === 0) {
    appendReportText(section, "p", "No core runs overlap this depth interval.");
    container.append(section);
    return;
  }

  const table = document.createElement("table");
  table.className = "pdf-recovery-table";
  table.setAttribute("aria-label", "Core recovery and TCR and RQD results");
  const header = document.createElement("thead");
  const headerRow = document.createElement("tr");
  for (const label of [
    "Core run",
    "From–to (m)",
    "Run length (m)",
    "Recovered (m)",
    "Qualifying (m)",
    "TCR",
    "RQD",
  ]) {
    appendReportText(headerRow, "th", label);
  }
  header.append(headerRow);
  table.append(header);

  const body = document.createElement("tbody");
  for (const { coreRun, index } of pageRuns) {
    const results = coreRunResults(coreRun);
    const row = document.createElement("tr");
    for (const value of [
      `Core run ${index + 1}`,
      `${coreRun.fromDepth.toFixed(2)}–${coreRun.toDepth.toFixed(2)}`,
      results.runLength.toFixed(2),
      coreRun.recoveredLength.toFixed(2),
      coreRun.qualifyingLength.toFixed(2),
      `${results.tcr.toFixed(1)}%`,
      `${results.rqd.toFixed(1)}%`,
    ]) {
      appendReportText(row, "td", value);
    }
    body.append(row);
  }
  table.append(body);
  section.append(table);
  container.append(section);
}

async function createPdfReportPage(pageIndex, pageCount, maxDepth) {
  const pageStart = pageIndex * PDF_PAGE_DEPTH_METRES;
  const visibleDepth =
    maxDepth > 0
      ? Math.min(PDF_PAGE_DEPTH_METRES, maxDepth - pageStart)
      : PDF_PAGE_DEPTH_METRES;
  const pageEnd = pageStart + Math.max(visibleDepth, 0);
  const page = document.createElement("article");
  page.className = "pdf-page";

  const header = document.createElement("header");
  header.className = "pdf-page-header";
  appendReportText(header, "h1", project.name || "Borehole log report");
  appendReportText(
    header,
    "p",
    `BOREHOLE CORE LOG · DEPTH INTERVAL ${pageStart.toFixed(2)}–${pageEnd.toFixed(2)} m · PAGE ${
      pageIndex + 1
    } OF ${pageCount}`,
    "pdf-page-subtitle",
  );
  const locationText = project.location
    ? `${project.location}${
        project.locationCrs ? ` · ${project.locationCrs}` : ""
      }${
        project.locationSource === "gps"
          ? " · Indicative GPS position; not survey-grade"
          : ""
      }`
    : "Borehole location not entered";
  appendReportText(header, "p", locationText, "pdf-page-location");
  const reportMeta = document.createElement("div");
  reportMeta.className = "pdf-report-meta";
  for (const [label, value] of [
    ["Logged depth", `${maxDepth.toFixed(2)} m`],
    ["Photo rows", String(project.runs.length)],
    ["Described layers", String(project.zones.length)],
    ["Core runs", String(project.coreRuns.length)],
  ]) {
    const item = document.createElement("div");
    appendReportText(item, "span", label);
    appendReportText(item, "strong", value);
    reportMeta.append(item);
  }
  header.append(reportMeta);
  page.append(header);

  const content = document.createElement("div");
  content.className = "pdf-page-content";
  const logColumn = document.createElement("section");
  logColumn.className = "pdf-log-column";
  appendReportText(logColumn, "h2", "Vertical core log");
  const visual = document.createElement("div");
  visual.className = "pdf-log-visual";
  const visualDepth = visibleDepth > 0 ? visibleDepth : PDF_PAGE_DEPTH_METRES;
  visual.style.height = `${visualDepth * PDF_PIXELS_PER_METRE}px`;

  const grid = document.createElement("div");
  grid.className = "pdf-depth-grid";
  const axis = document.createElement("div");
  axis.className = "pdf-depth-axis";
  const layerTrack = document.createElement("div");
  layerTrack.className = "pdf-layer-track";
  const track = document.createElement("div");
  track.className = "pdf-core-track";
  visual.append(grid, axis, layerTrack, track);

  const axisEnd = pageStart + visualDepth;
  const ticks = new Set([pageStart, axisEnd]);
  for (let depth = Math.ceil(pageStart); depth <= axisEnd; depth += 1) {
    ticks.add(depth);
  }
  for (const depth of [...ticks].sort((a, b) => a - b)) {
    const mark = document.createElement("div");
    mark.className = "pdf-depth-mark";
    const top = (depth - pageStart) * PDF_PIXELS_PER_METRE;
    mark.style.top = `${top}px`;
    appendReportText(mark, "span", `${depth.toFixed(2)} m`);
    axis.append(mark);
    const gridMark = document.createElement("span");
    gridMark.className = "pdf-depth-grid-mark";
    gridMark.style.top = `${top}px`;
    grid.append(gridMark);
  }

  const sortedZones = [...project.zones].sort((a, b) => a.topDepth - b.topDepth);
  for (const [layerNumber, zone] of sortedZones.entries()) {
    if (zone.bottomDepth <= pageStart || zone.topDepth >= pageEnd) continue;
    const layer = document.createElement("div");
    layer.className = "pdf-layer-band";
    layer.style.setProperty("--pdf-zone-color", ZONE_COLOURS[layerNumber % ZONE_COLOURS.length]);
    layer.style.top = `${(Math.max(zone.topDepth, pageStart) - pageStart) * PDF_PIXELS_PER_METRE}px`;
    layer.style.height = `${
      (Math.min(zone.bottomDepth, pageEnd) - Math.max(zone.topDepth, pageStart)) *
      PDF_PIXELS_PER_METRE
    }px`;
    appendReportText(layer, "span", String(layerNumber + 1).padStart(2, "0"));
    layerTrack.append(layer);
  }

  const runs = project.runs.filter(
    (run) => run.bottomDepth > pageStart && run.topDepth < pageEnd,
  );
  for (const run of runs) {
    const image = photoForId(run.imageId);
    if (!image) continue;
    const imageElement = await decodedImage(image);
    const canvas = createRunCanvas(run, image, imageElement);
    canvas.style.top = `${(run.topDepth - pageStart) * PDF_PIXELS_PER_METRE}px`;
    canvas.style.height = `${(run.bottomDepth - run.topDepth) * PDF_PIXELS_PER_METRE}px`;
    canvas.setAttribute(
      "aria-label",
      `${run.label}, ${run.topDepth.toFixed(2)} to ${run.bottomDepth.toFixed(2)} metres`,
    );
    track.append(canvas);

    const runWidth =
      ((run.bottomDepth - run.topDepth) * PDF_PIXELS_PER_METRE * canvas.width) / canvas.height;
    const label = appendReportText(track, "span", run.label, "pdf-run-label");
    label.style.top = `${(run.topDepth - pageStart) * PDF_PIXELS_PER_METRE + 2}px`;
    label.style.left = `calc(50% + ${runWidth / 2 + 3}px)`;
  }
  logColumn.append(visual);
  appendReportText(
    logColumn,
    "p",
    "Numbered depth bands correspond to the descriptions at right.",
    "pdf-log-legend",
  );
  content.append(logColumn);

  const detailsColumn = document.createElement("section");
  detailsColumn.className = "pdf-details-column";
  renderReportCoreRecovery(detailsColumn, pageStart, pageEnd, pageIndex);
  appendReportText(detailsColumn, "h2", "Layer descriptions");
  const zones = sortedZones
    .map((zone, index) => ({ zone, index }))
    .filter(({ zone }) => zone.bottomDepth > pageStart && zone.topDepth < pageEnd);
  if (zones.length === 0) {
    appendReportText(detailsColumn, "p", "No layer descriptions in this depth interval.");
  } else {
    for (const { zone, index } of zones) renderReportLayerDetails(detailsColumn, zone, index);
  }
  content.append(detailsColumn);
  page.append(content);

  const footer = document.createElement("footer");
  footer.className = "pdf-page-footer";
  appendReportText(
    footer,
    "span",
    "Depths in metres · Verify photo-depth alignment against field records",
  );
  appendReportText(
    footer,
    "span",
    "TCR = recovered/drilled · RQD = qualifying/drilled (criteria per project standard)",
  );
  page.append(footer);
  return page;
}

async function exportPdf() {
  elements.exportPdfButton.disabled = true;
  elements.projectStatus.dataset.kind = "info";
  announce("Preparing the printable core log report…");
  const previousTitle = document.title;
  try {
    const maxDepth = Math.max(
      0,
      ...project.runs.map((run) => run.bottomDepth),
      ...project.coreRuns.map((coreRun) => coreRun.toDepth),
      ...project.zones.map((zone) => zone.bottomDepth),
    );
    const pageCount = Math.max(1, Math.ceil(maxDepth / PDF_PAGE_DEPTH_METRES));
    const pages = [];
    for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
      pages.push(await createPdfReportPage(pageIndex, pageCount, maxDepth));
    }

    elements.pdfReport.replaceChildren(...pages);
    elements.pdfReport.hidden = false;
    document.title = `${project.name || "Borehole log"} - Borehole Log Report`;
    window.addEventListener(
      "afterprint",
      () => {
        elements.pdfReport.hidden = true;
        document.title = previousTitle;
        elements.exportPdfButton.disabled = false;
        announce("Print dialog closed. Save the report from the browser's print controls.");
      },
      { once: true },
    );
    announce("Report is ready. Choose Save as PDF in the print dialog.");
    window.print();
  } catch (error) {
    elements.pdfReport.hidden = true;
    document.title = previousTitle;
    elements.exportPdfButton.disabled = false;
    announce(`Could not prepare the PDF report: ${error.message}`, "error");
  }
}

function blobFromDataUrl(dataUrl) {
  const match = /^data:(image\/(?:png|jpeg|webp));base64,([a-z0-9+/=]+)$/i.exec(dataUrl);
  if (!match) throw new Error("An imported photo has an unsupported or invalid format.");
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: match[1] });
}

async function importProject(file) {
  if (file.size > MAX_PROJECT_BYTES) {
    throw new Error("Borehole file is larger than 150 MB.");
  }
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!["bhlog", "json"].includes(extension)) {
    throw new Error("Choose a .bhlog borehole file.");
  }
  let document;
  try {
    document = JSON.parse(await file.text());
  } catch {
    throw new Error("The selected borehole file is not valid or may be corrupted.");
  }
  if (
    !document ||
    document.schema !== "sameera-core-log" ||
    document.version !== 1 ||
    !Array.isArray(document.images) ||
    !Array.isArray(document.runs) ||
    (typeof document.coreRuns !== "undefined" && !Array.isArray(document.coreRuns)) ||
    !Array.isArray(document.zones)
  ) {
    throw new Error("This is not a supported Borehole Log Builder file.");
  }

  const images = document.images.map((image) => {
    if (
      !image ||
      typeof image.id !== "string" ||
      typeof image.name !== "string" ||
      !Number.isInteger(image.width) ||
      !Number.isInteger(image.height) ||
      image.width < 1 ||
      image.height < 1 ||
      image.width > 16000 ||
      image.height > 16000 ||
      typeof image.dataUrl !== "string"
    ) {
      throw new Error("An imported photo record is invalid.");
    }
    return {
      id: image.id,
      name: image.name,
      width: image.width,
      height: image.height,
      blob: blobFromDataUrl(image.dataUrl),
    };
  });
  const candidate = normalizeProject({
    version: 1,
    qrId: document.qrId,
    name: typeof document.name === "string" ? document.name.slice(0, 100) : "Imported borehole",
    location: typeof document.location === "string" ? document.location.slice(0, 200) : "",
    locationSource: document.locationSource,
    locationCrs: document.locationCrs,
    locationReference: document.locationReference,
    coordinates: document.coordinates,
    groundLevelRl: document.groundLevelRl,
    elevationDatum: document.elevationDatum,
    details: document.details,
    images,
    runs: document.runs,
    coreRuns: Array.isArray(document.coreRuns) ? document.coreRuns : [],
    zones: document.zones.map(normalizeZone),
  });
  if (!isStoredProject(candidate)) {
    throw new Error("Borehole data is incomplete or contains invalid depth intervals.");
  }
  if (
    overlapping(candidate.runs) ||
    overlapping(candidate.zones) ||
    overlappingCoreRuns(candidate.coreRuns)
  ) {
    throw new Error("The borehole contains overlapping photo rows, core runs, or layers. Resolve them before importing.");
  }
  return candidate;
}

function overlapping(intervals) {
  const sorted = [...intervals].sort((a, b) => a.topDepth - b.topDepth);
  return sorted.some((entry, index) => {
    const next = sorted[index + 1];
    return next && next.topDepth < entry.bottomDepth - 0.0001;
  });
}

function overlappingCoreRuns(coreRuns) {
  const sorted = [...coreRuns].sort((a, b) => a.fromDepth - b.fromDepth);
  return sorted.some((entry, index) => {
    const next = sorted[index + 1];
    return next && next.fromDepth < entry.toDepth - 0.0001;
  });
}

async function handleProjectImport(file) {
  if (!file) return;
  if (!window.confirm("Importing replaces the borehole currently saved in this browser. Continue?")) {
    return;
  }
  window.clearTimeout(saveTimer);
  try {
    const imported = await importProject(file);
    clearObjectUrls();
    project = imported;
    activeImageId = project.images[0]?.id || null;
    selectedRunId = null;
    selectedCoreRunId = null;
    selectedZoneId = null;
    pendingCrop = null;
    draftZone = null;
    setActivePanel("details");
    renderAll();
    await persistProject();
    announce("Borehole imported and saved in this browser.", "success");
  } catch (error) {
    announce(`Could not import the borehole: ${error.message}`, "error");
  }
}

async function addPhoto(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error(`"${file.name}" is not a JPEG, PNG, or WebP image.`);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`"${file.name}" is larger than 25 MB.`);
  }

  const url = URL.createObjectURL(file);
  const imageElement = new Image();
  imageElement.src = url;
  try {
    await imageElement.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error(`Could not read "${file.name}". Choose a valid image file.`);
  }
  if (imageElement.naturalWidth > 16000 || imageElement.naturalHeight > 16000) {
    URL.revokeObjectURL(url);
    throw new Error(`"${file.name}" exceeds the 16,000 px image dimension limit.`);
  }

  const image = {
    id: createId(),
    name: file.name,
    blob: file,
    width: imageElement.naturalWidth,
    height: imageElement.naturalHeight,
  };
  project.images.push(image);
  activeImageId = image.id;
  imageUrls.set(image.id, url);
  decodedImages.set(image.id, imageElement);
  return image;
}

async function handlePhotoUpload(files) {
  let added = 0;
  const failures = [];
  for (const file of files) {
    try {
      await addPhoto(file);
      added += 1;
    } catch (error) {
      failures.push(error.message);
    }
  }
  renderAll();
  if (added > 0) {
    queueSave();
    const message = `${added} photo${added === 1 ? "" : "s"} added. Mark a core row to assign its depth interval.`;
    announce(failures.length > 0 ? `${message} ${failures.join(" ")}` : message, failures.length > 0 ? "error" : "success");
  } else if (failures.length > 0) {
    announce(failures.join(" "), "error");
  }
}

function useCurrentGpsLocation() {
  if (!navigator.geolocation) {
    announce("Location access is unavailable in this browser. Enter the location manually.", "error");
    return;
  }

  elements.useGpsButton.disabled = true;
  announce("Waiting for GPS location permission…");
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      try {
        const reference = project.locationReference || "mga-auto";
        const format = new Intl.NumberFormat("en-AU", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });
        if (reference === "wgs84") {
          project.location =
            `Lat ${coords.latitude.toFixed(6)}°, ` +
            `Lon ${coords.longitude.toFixed(6)}°`;
          project.locationCrs = `${CRS_OPTIONS.wgs84.label} (EPSG:4326)`;
          project.coordinates = {
            type: "geographic",
            latitude: coords.latitude,
            longitude: coords.longitude,
            epsg: 4326,
          };
        } else {
          const zone = CRS_OPTIONS[reference].zone ||
            Math.floor((coords.longitude + 180) / 6) + 1;
          if (zone < 49 || zone > 56) {
            throw new Error(
              "Automatic MGA capture supports Australian MGA Zones 49–56. Select WGS84 latitude / longitude for locations outside this coverage.",
            );
          }
          const { easting, northing } = projectGpsToMga(coords.latitude, coords.longitude, zone);
          project.location = `E ${format.format(easting)} m, N ${format.format(northing)} m`;
          project.locationCrs =
            `GDA2020 / MGA Zone ${zone} (EPSG:${7800 + zone})`;
          project.coordinates = {
            type: "projected",
            easting,
            northing,
            zone,
            epsg: 7800 + zone,
          };
        }
        project.locationSource = "gps";
        elements.projectLocation.value = project.location;
        elements.useGpsButton.disabled = false;
        queueSave();
        announce(`${project.locationCrs} coordinates added. Saving locally…`);
      } catch (error) {
        elements.useGpsButton.disabled = false;
        announce(error.message, "error");
      }
    },
    (error) => {
      elements.useGpsButton.disabled = false;
      const messages = {
        1: "Location permission was denied. Allow access in your browser or enter the location manually.",
        2: "Your location is unavailable. Try again or enter it manually.",
        3: "The location request timed out. Try again or enter it manually.",
      };
      announce(messages[error.code] || "Could not read your location. Enter it manually.", "error");
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
  );
}

function projectGpsToMga(latitude, longitude, zone) {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -80 ||
    latitude >= 0
  ) {
    throw new Error(
      "Automatic GPS capture currently supports Southern Hemisphere MGA coordinates. Select WGS84 latitude / longitude for Northern Hemisphere positions.",
    );
  }
  const centralMeridianDegrees = -183 + zone * 6;
  const zoneWest = centralMeridianDegrees - 3;
  const zoneEast = centralMeridianDegrees + 3;
  if (longitude < zoneWest || longitude >= zoneEast) {
    throw new Error(
      `The GPS longitude is outside MGA Zone ${zone} (${zoneWest}°E to ${zoneEast}°E). Choose automatic MGA zone or another CRS.`,
    );
  }

  // Browser GPS has no coordinate epoch; this GRS80 projection is indicative, not a survey datum transformation.
  const semiMajorAxis = 6378137;
  const flattening = 1 / 298.257222101;
  const scaleFactor = 0.9996;
  const eccentricitySquared = flattening * (2 - flattening);
  const secondEccentricitySquared = eccentricitySquared / (1 - eccentricitySquared);
  const radians = Math.PI / 180;
  const latitudeRadians = latitude * radians;
  const longitudeRadians = longitude * radians;
  const centralMeridian = centralMeridianDegrees * radians;
  const sinLatitude = Math.sin(latitudeRadians);
  const cosLatitude = Math.cos(latitudeRadians);
  const tanLatitude = Math.tan(latitudeRadians);
  const n = semiMajorAxis / Math.sqrt(1 - eccentricitySquared * sinLatitude ** 2);
  const t = tanLatitude ** 2;
  const c = secondEccentricitySquared * cosLatitude ** 2;
  const a = cosLatitude * (longitudeRadians - centralMeridian);
  const e4 = eccentricitySquared ** 2;
  const e6 = eccentricitySquared ** 3;
  const meridionalArc =
    semiMajorAxis *
    ((1 - eccentricitySquared / 4 - (3 * e4) / 64 - (5 * e6) / 256) * latitudeRadians -
      ((3 * eccentricitySquared) / 8 + (3 * e4) / 32 + (45 * e6) / 1024) *
        Math.sin(2 * latitudeRadians) +
      ((15 * e4) / 256 + (45 * e6) / 1024) * Math.sin(4 * latitudeRadians) -
      ((35 * e6) / 3072) * Math.sin(6 * latitudeRadians));
  const easting =
    500000 +
    scaleFactor *
      n *
      (a +
        ((1 - t + c) * a ** 3) / 6 +
        ((5 - 18 * t + t ** 2 + 72 * c - 58 * secondEccentricitySquared) * a ** 5) / 120);
  const northing =
    10000000 +
    scaleFactor *
      (meridionalArc +
        n *
          tanLatitude *
          (a ** 2 / 2 +
            ((5 - t + 9 * c + 4 * c ** 2) * a ** 4) / 24 +
            ((61 - 58 * t + t ** 2 + 600 * c - 330 * secondEccentricitySquared) * a ** 6) / 720));
  return { easting, northing };
}

elements.projectName.addEventListener("input", () => {
  project.name = elements.projectName.value.slice(0, 100);
  queueSave();
});
elements.projectLocation.addEventListener("input", () => {
  project.location = elements.projectLocation.value.slice(0, 200);
  project.locationSource = project.location ? "manual" : "";
  project.locationCrs = CRS_OPTIONS[project.locationReference].label;
  project.coordinates = null;
  queueSave();
});
elements.projectCrs.addEventListener("change", () => {
  project.locationReference = elements.projectCrs.value;
  project.locationCrs = CRS_OPTIONS[project.locationReference].label;
  project.coordinates = null;
  queueSave();
  announce(
    `${project.locationCrs} selected. GPS capture will use this reference.`,
    "success",
  );
});
elements.groundLevelRl.addEventListener("input", () => {
  const parsed = Number(elements.groundLevelRl.value);
  if (Number.isFinite(parsed)) {
    project.groundLevelRl = parsed;
    queueSave();
  }
});
elements.elevationDatum.addEventListener("input", () => {
  project.elevationDatum = elements.elevationDatum.value.trim().slice(0, 60);
  queueSave();
});
for (const [field, input] of Object.entries(elements.boreholeDetails)) {
  input.addEventListener("input", () => {
    project.details[field] = input.value;
    elements.qrResult.hidden = true;
    queueSave();
  });
}
elements.useGpsButton.addEventListener("click", useCurrentGpsLocation);
elements.generateQrButton.addEventListener("click", generateBoreholeQr);
elements.downloadQrButton.addEventListener("click", downloadBoreholeQr);
elements.exportPdfButton.addEventListener("click", () => {
  void exportPdf();
});
elements.workflowSection.addEventListener("change", () => {
  setActivePanel(elements.workflowSection.value);
});
elements.detailsViewTab.addEventListener("click", () => setWorkflowView("details"));
elements.logViewTab.addEventListener("click", () => setWorkflowView("log"));

elements.newProjectButton.addEventListener("click", () => {
  void newProject();
});
elements.exportProjectButton.addEventListener("click", () => {
  void exportProject();
});
elements.importProjectInput.addEventListener("change", (event) => {
  const [file] = event.currentTarget.files;
  void handleProjectImport(file);
  event.currentTarget.value = "";
});
elements.photoInput.addEventListener("change", (event) => {
  void handlePhotoUpload(Array.from(event.currentTarget.files));
  event.currentTarget.value = "";
});
elements.removePhotoButton.addEventListener("click", () => {
  if (activeImageId) void removePhoto(activeImageId);
});
elements.markRunButton.addEventListener("click", () => {
  if (!activeImageId) return;
  pendingCrop = null;
  selectedRunId = null;
  elements.runForm.hidden = true;
  setMarkingMode(!markingRun);
});
elements.cancelRunButton.addEventListener("click", cancelRunEdit);
elements.runForm.addEventListener("submit", saveRun);
elements.drawZoneButton.addEventListener("click", () => {
  setZoneDrawing(!drawingZone);
});
elements.zoomOutButton.addEventListener("click", () => {
  setLogZoom(zoomFactor - LOG_ZOOM_STEP);
});
elements.zoomInButton.addEventListener("click", () => {
  setLogZoom(zoomFactor + LOG_ZOOM_STEP);
});
elements.resetZoomButton.addEventListener("click", () => {
  setLogZoom(1);
});
elements.imagesTab.addEventListener("click", () => setActivePanel("images"));
elements.zonesTab.addEventListener("click", () => setActivePanel("zones"));
elements.parametersTab.addEventListener("click", () => setActivePanel("parameters"));
elements.addZoneButton.addEventListener("click", openManualZone);
elements.zoneForm.addEventListener("submit", saveZone);
elements.cancelZoneButton.addEventListener("click", cancelZoneEdit);
elements.deleteZoneButton.addEventListener("click", deleteSelectedZone);
elements.layerType.addEventListener("change", updateLayerMode);
elements.soilFields.soilTextureGroup.addEventListener("change", updateSoilOptions);
elements.soilFields.soilPrimaryComponent.addEventListener("change", updateSoilOptions);
elements.soilFields.soilSecondaryComponent.addEventListener("change", updateSoilOptions);
elements.soilFields.soilStrengthType.addEventListener("change", updateSoilOptions);
elements.newCoreRunButton.addEventListener("click", () => openCoreRunForm());
elements.coreRunForm.addEventListener("submit", saveCoreRun);
elements.cancelCoreRunButton.addEventListener("click", cancelCoreRunEdit);
elements.deleteCoreRunButton.addEventListener("click", () => {
  const index = [...project.coreRuns]
    .sort((a, b) => a.fromDepth - b.fromDepth)
    .findIndex((coreRun) => coreRun.id === selectedCoreRunId);
  if (index >= 0) removeCoreRun(selectedCoreRunId, index + 1);
});

elements.photoOverlay.addEventListener("pointerdown", (event) => {
  if (!markingRun || event.button !== 0) return;
  const point = photoPoint(event);
  if (!point) return;
  event.preventDefault();
  photoDragStart = point;
  elements.photoOverlay.setPointerCapture(event.pointerId);
});

elements.photoOverlay.addEventListener("pointermove", (event) => {
  if (!markingRun || !photoDragStart) return;
  const end = photoPoint(event);
  const image = photoForId(activeImageId);
  if (!end || !image) return;
  pendingCrop = {
    x: Math.min(photoDragStart.x, end.x) / image.width,
    y: Math.min(photoDragStart.y, end.y) / image.height,
    width: Math.abs(end.x - photoDragStart.x) / image.width,
    height: Math.abs(end.y - photoDragStart.y) / image.height,
  };
  renderPhotoOverlay();
});

elements.photoOverlay.addEventListener("pointerup", (event) => {
  if (!markingRun || !photoDragStart) return;
  const start = photoDragStart;
  photoDragStart = null;
  const end = photoPoint(event);
  if (end) setPendingCrop(start, end);
});

elements.photoOverlay.addEventListener("pointercancel", () => {
  photoDragStart = null;
  pendingCrop = null;
  renderPhotoOverlay();
});

elements.coreTrack.addEventListener("pointerdown", (event) => {
  if (!drawingZone || event.button !== 0) return;
  event.preventDefault();
  zoneDragStart = depthAtPointer(event);
  elements.coreTrack.setPointerCapture(event.pointerId);
});

elements.coreTrack.addEventListener("pointermove", (event) => {
  if (!drawingZone || zoneDragStart === null) return;
  updateZoneSelection(zoneDragStart, depthAtPointer(event));
});

elements.coreTrack.addEventListener("pointerup", (event) => {
  if (!drawingZone || zoneDragStart === null) return;
  const start = zoneDragStart;
  const end = depthAtPointer(event);
  zoneDragStart = null;
  finishZoneSelection(start, end);
});

elements.coreTrack.addEventListener("pointercancel", () => {
  zoneDragStart = null;
  elements.coreTrack.querySelector(".zone-selection")?.remove();
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  elements.installAppButton.hidden = false;
});

elements.installAppButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    const isIos =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (isIos && elements.iosInstallDialog?.showModal) {
      elements.iosInstallDialog.showModal();
    } else {
      announce(
        "Open your browser menu and choose Install app or Add to Home Screen.",
      );
    }
    return;
  }
  deferredInstallPrompt.prompt();
  const { outcome } = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  announce(
    outcome === "accepted"
      ? "Borehole Log Builder installation started."
      : "Installation was cancelled.",
    outcome === "accepted" ? "success" : "info",
  );
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  elements.installAppButton.hidden = true;
  announce("Borehole Log Builder is installed and ready to use.", "success");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.warn("Could not enable offline app support.", error);
    });
  });
}

if (window.matchMedia("(display-mode: standalone)").matches) {
  elements.installAppButton.hidden = true;
}

setupWorkflowLayout();
setActivePanel("details");
loadProject();
