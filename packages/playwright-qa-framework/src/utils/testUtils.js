const VIEWPORT_PRESETS = Object.freeze({
  desktop: { width: 1440, height: 900 },
  laptop: { width: 1280, height: 720 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
});

function getViewport(page) {
  if (!page || typeof page.viewportSize !== 'function') {
    return VIEWPORT_PRESETS.laptop;
  }
  return page.viewportSize() || VIEWPORT_PRESETS.laptop;
}

function getLayoutInfo(page) {
  const vp = getViewport(page);
  const isMobile = vp.width < 768;
  const isTablet = vp.width >= 768 && vp.width < 1024;
  return {
    ...vp,
    isMobile,
    isTablet,
    isDesktop: vp.width >= 1024,
  };
}

async function logViewportInfo(page, activeLogger) {
  const info = getLayoutInfo(page);
  if (activeLogger && typeof activeLogger.debug === 'function') {
    activeLogger.debug(`Viewport ${info.width}x${info.height}`, 'Viewport');
  }
  return info;
}

async function setViewportPreset(page, presetName = 'desktop') {
  const preset = VIEWPORT_PRESETS[presetName] || VIEWPORT_PRESETS.desktop;
  await page.setViewportSize(preset);
  return preset;
}

async function captureScreenshot(page, targetPath) {
  await page.screenshot({ path: targetPath, fullPage: true });
  return targetPath;
}

async function waitOnFailure(testInfo, ms = 15_000) {
  const raw = process.env.WAIT_ON_FAILURE_MS;
  const delay = raw ? Number.parseInt(raw, 10) : ms;
  if (Number.isFinite(delay) && delay > 0 && testInfo) {
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}

module.exports = {
  VIEWPORT_PRESETS,
  getViewport,
  getLayoutInfo,
  logViewportInfo,
  setViewportPreset,
  captureScreenshot,
  waitOnFailure,
};
