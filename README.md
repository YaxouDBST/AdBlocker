# Absolute AdBlocker

A powerful, modern ad and tracker blocker built with Chrome's Manifest V3.

## Features

* **Network Request Blocking**: Uses the `declarativeNetRequest` API for fast, native ad and tracker blocking.
* **YouTube Focus**: Includes a specific content script to handle annoying elements on YouTube.
* **Modern Architecture**: Uses a lightweight service worker and follows Manifest V3 standards.

## Installation for Development

1. Open your browser and navigate to `chrome://extensions/` (or `edge://extensions/` if using Edge).
2. Enable **Developer mode** in the top right corner.
3. Click on **Load unpacked**.
4. Select the directory containing this project.

## Note on `_metadata`

If you are developing locally, the browser will automatically generate a `_metadata` folder. This folder contains compiled versions of the blocking rules to ensure fast performance. It is ignored by Git and should not be committed to the repository.
