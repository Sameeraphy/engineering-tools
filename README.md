# Engineering Tools

Public collection of engineering calculators and technical resources by Sameera Jayathunge.

## Point Load Test Calculator

The AS 4133.4.1 Point Load Test Calculator is in [`PLT/`](./PLT/). It supports diametral core,
axial core, block, and irregular-lump specimens, and reports Is and Is(50).

The calculator is a static HTML, CSS, and JavaScript app with no build dependencies. Its source is
published at [sameeraphy.github.io/engineering-tools/PLT/](https://sameeraphy.github.io/engineering-tools/PLT/).

## Particle Size Distribution Plotter

The browser-only PSD tool is in [`PSD/`](./PSD/). It provides an editable sieve-analysis
worksheet for multiple samples, validates percentage-passing data, and plots logarithmic grading
curves over the supplied clay, silt, sand, gravel, cobble, and boulder particle-size bands. Results
can be exported as CSV or SVG. Data is saved only in the current browser; the tool is an analysis
and plotting aid and does not replace the laboratory procedures and quality requirements of
AS 1289.3.6.1.

## Borehole Log Builder

The browser-only Borehole Log Builder is in [`CoreLog/`](./CoreLog/). It lets users add core-box
photos, mark individual tray rows, assign measured-depth intervals and image direction, then
create zones with rock name, grain size, colour, texture, moisture, strength, weathering,
alteration, defects, stratigraphic unit, geological structure, and other notes. Layers can be
recorded as rock or soil; soil layers include grouped composition, colour, classification,
condition, mass-property, and origin fields with contextual dropdowns. Borehole location can be entered manually or filled from browser GPS. GPS output supports
automatic MGA zone selection across Australian Zones 49–56, manual fixed-zone selection, or WGS84
latitude/longitude, with the selected coordinate reference saved in project exports and reports.
Projects autosave in the current browser and
can be exported or imported as JSON. Uploaded photos and locations are not sent to a server.
GPS capture is projected to the selected GDA2020 / MGA zone for indicative location only; browser
GPS does not provide the survey-grade datum epoch/realization needed for precise survey coordinates.
Manual location entries are preserved as entered.

## 3D Borehole Viewer

The browser-only Borehole Viewer is in [`BoreholeViewer/`](./BoreholeViewer/). It imports one or
more exported Borehole Log Builder JSON files, validates coordinate-reference compatibility, plots
boreholes at their recorded locations, and renders depth-scaled soil and rock layers in an
interactive Three.js scene. It supports orbit, pan, zoom, layer selection, visibility controls,
ground-level interpretation, vertical exaggeration, and JSON/CSV scene export. The viewer does not
automatically correlate or interpolate strata between boreholes; geological interpretation remains
the engineer's responsibility.

The Parameters tab records each drilled core run's from/to depths, recovered core length, and
qualifying core length. It calculates per-run and overall TCR and RQD; qualifying length is entered
as the measured length of sound core pieces at least 0.10 m long, subject to the project reporting
standard.

Depth is mapped evenly across each marked row. Users should represent core loss as an
unphotographed interval and verify depth contacts against field records before reporting.
The vertical log preserves row-image proportions and derives a common display scale from source
photo resolution. Its 50–300% zoom controls keep the depth axis aligned, always show two-decimal
depth labels, and place row labels beside the core images rather than over them. Export PDF opens
the browser print dialog; choose “Save as PDF” to save a report with photos positioned against a
depth scale, numbered layer bands linked to their descriptions, core recovery results, and project
metadata. Longer logs are split into depth-referenced pages.

## Publishing

The GitHub Actions workflow publishes the repository's static files to GitHub Pages. New tools can
be added as their own folders and linked from the root `index.html`.
