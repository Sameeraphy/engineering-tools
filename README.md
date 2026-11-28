# Engineering Tools

Public collection of engineering calculators and technical resources by Sameera Jayathunge.

## Point Load Test Calculator

The AS 4133.4.1 Point Load Test Calculator is in [`PLT/`](./PLT/). It supports diametral core,
axial core, block, and irregular-lump specimens, and reports Is, Is(50), and estimated UCS.

The calculator is a static HTML, CSS, and JavaScript app with no build dependencies. Its source is
published at [sameeraphy.github.io/engineering-tools/PLT/](https://sameeraphy.github.io/engineering-tools/PLT/).

## Publishing

The GitHub Actions workflow publishes the repository's static files to GitHub Pages. New tools can
be added as their own folders and linked from the root `index.html`.
