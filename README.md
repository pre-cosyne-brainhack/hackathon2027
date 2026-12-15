<p align="center">
  <img src="src/assets/logo.svg" width="120" alt="Pre-COSYNE Brainhack 2027 logo"/>
  <h1 align="center">Pre-COSYNE Brainhack 2027</h1>
  <p align="center">
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-yellow.svg" alt="License: MIT"></a>
    <a href="https://github.com/prettier/prettier"><img alt="code style: prettier" src="https://img.shields.io/badge/code_style-prettier-ff69b4.svg?style=flat"></a>
  </p>
</p>

This repository is the source for the website of the [Pre-COSYNE Brainhack 2027](https://pre-cosyne-brainhack.github.io/hackathon2027).

Join us for two days of open hacking and hands-on torch_brain training at Mila, Montréal, on March 9–10, 2027, right before COSYNE!

To work on the site, see [`docs/development.md`](docs/development.md).

## Deployment

Every push to `main` builds the page and publishes it to the `gh-pages` branch, and every pull request gets a preview under `pr-preview/`.
For both to be served, the repository's Pages settings must deploy from the `gh-pages` branch.

The page follows the conventions of the [BBQS web-app template](https://github.com/brain-bbqs/bbqs-web-app-template) and is built on its shared [`@brain-bbqs/*` packages](https://github.com/brain-bbqs/bbqs-web-components).

The Montréal skyline photo is by Arild Vågen, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), via Wikimedia Commons.
