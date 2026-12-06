import assert from "node:assert/strict";
import { appendFileSync, mkdirSync } from "node:fs";
import { chromium } from "playwright";

const [origin, outputDir, runs = "5", requestedProfile, requestedPath] =
  process.argv.slice(2);
const paths = requestedPath
  ? [requestedPath]
  : ["/", "/docflow", "/hosts-editor"];
const profiles = {
  mobile: {
    width: 390,
    height: 844,
    rate: 4,
    latency: 120,
    download: 200000,
    upload: 93750,
  },
  desktop: {
    width: 1440,
    height: 900,
    rate: 1,
    latency: 20,
    download: 1250000,
    upload: 625000,
  },
};

function installObservers() {
  window.p03 = { lcp: [], tasks: [], shifts: [], inputs: [] };
  const recordInput = (list) => {
    window.p03.inputs.push(
      ...list.getEntries().map((entry) => ({
        type: entry.name,
        start: entry.startTime,
        delay: entry.processingStart - entry.startTime,
        duration: entry.duration,
        interactionId: entry.interactionId,
      })),
    );
  };
  new PerformanceObserver(recordInput).observe({
    type: "event",
    buffered: true,
    durationThreshold: 16,
  });
  new PerformanceObserver(recordInput).observe({
    type: "first-input",
    buffered: true,
  });
  new PerformanceObserver((list) => {
    window.p03.lcp.push(
      ...list.getEntries().map((entry) => ({
        time: entry.startTime,
        selector: entry.element?.className,
        url: entry.url,
      })),
    );
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((list) => {
    window.p03.tasks.push(
      ...list
        .getEntries()
        .map(({ startTime, duration }) => [startTime, duration]),
    );
  }).observe({ type: "longtask", buffered: true });
  new PerformanceObserver((list) => {
    window.p03.shifts.push(
      ...list
        .getEntries()
        .filter((entry) => !entry.hadRecentInput)
        .map(({ startTime, value }) => [startTime, value]),
    );
  }).observe({ type: "layout-shift", buffered: true });
}

function collectMetrics() {
  const nav = performance.getEntriesByType("navigation")[0];
  const result = window.p03;
  const cutoff = 7500;
  const fcp = performance.getEntriesByName("first-contentful-paint")[0]
    ?.startTime;
  const lcp = result.lcp.filter(({ time }) => time <= cutoff).at(-1) ?? null;
  const tasks = result.tasks.filter(
    ([start, duration]) => start < cutoff && start + duration > fcp,
  );
  const tbt = tasks.reduce(
    (sum, [start, duration]) =>
      sum +
      Math.max(
        0,
        Math.min(cutoff, start + duration) - Math.max(start, fcp) - 50,
      ),
    0,
  );
  let cls = 0;
  let current = 0;
  let first = -Infinity;
  let previous = -Infinity;
  for (const [time, value] of result.shifts) {
    if (time > cutoff) break;
    if (time - first >= 5000 || time - previous >= 1000) {
      first = time;
      current = 0;
    }
    previous = time;
    current += value;
    cls = Math.max(cls, current);
  }
  const resources = [nav, ...performance.getEntriesByType("resource")].map(
    (entry) => ({
      url: entry.name.replace(location.origin, ""),
      type: entry.initiatorType,
      start: entry.startTime,
      end: entry.responseEnd,
      transfer: entry.transferSize,
      compressed: entry.encodedBodySize,
    }),
  );
  const duringLoad = resources.filter(({ start }) => start <= cutoff);
  const total = duringLoad.reduce((sum, entry) => sum + entry.transfer, 0);
  const js = duringLoad
    .filter(({ url }) => url.endsWith(".js"))
    .reduce((sum, entry) => sum + entry.compressed, 0);
  const hero = duringLoad
    .filter(({ url }) => url.includes("home-characters-primary.webp"))
    .reduce((sum, entry) => sum + entry.compressed, 0);
  return { ...result, fcp, lcp, tbt, cls, total, js, hero, resources };
}

async function timeInteraction(page, pathname, mobile) {
  const target =
    pathname === "/"
      ? page.locator(".hero-copy a").first()
      : pathname === "/docflow"
        ? page.locator('a[href="#features"]').first()
        : page.locator('a[href="#download"]').first();
  const fragment = await target.getAttribute("href");
  const start = await page.evaluate(() => performance.now());
  if (mobile) await target.tap();
  else {
    await target.focus();
    await page.keyboard.press("Enter");
  }
  await page.waitForFunction((fragment) => {
    const section = document.querySelector(fragment);
    const rect = section?.getBoundingClientRect();
    return (
      location.hash === fragment &&
      rect &&
      rect.top < innerHeight &&
      rect.bottom > 0
    );
  }, fragment);
  await page.waitForFunction(
    (start) => window.p03.inputs.some((entry) => entry.start >= start),
    start,
  );
  const inputs = await page.evaluate(
    (start) => window.p03.inputs.filter((entry) => entry.start >= start),
    start,
  );
  const activation = mobile
    ? (inputs.find((entry) => entry.type === "click" && entry.interactionId) ??
      inputs.find((entry) => entry.type === "pointerup" && entry.interactionId))
    : inputs.find((entry) => entry.type === "keydown");
  return {
    fragment,
    inputs,
    duration: activation?.duration ?? null,
    activation: activation ?? null,
  };
}

(async () => {
  mkdirSync(outputDir, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.P03_BROWSER_BIN || undefined,
  });
  try {
    for (const [name, profile] of Object.entries(profiles)) {
      if (requestedProfile && requestedProfile !== name) continue;
      for (const pathname of paths) {
        for (let run = 1; run <= Number(runs); run += 1) {
          const mobile = name === "mobile";
          const captureTrace = run === 1 && process.env.P03_TRACE !== "0";
          const context = await browser.newContext({
            viewport: { width: profile.width, height: profile.height },
            deviceScaleFactor: 1,
            isMobile: mobile,
            hasTouch: mobile,
            serviceWorkers: "block",
            extraHTTPHeaders: process.env.P03_TARGET
              ? { "x-p03-target": process.env.P03_TARGET }
              : undefined,
          });
          try {
            const page = await context.newPage();
            const cdp = await context.newCDPSession(page);
            await cdp.send("Network.enable");
            await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
            await cdp.send("Emulation.setCPUThrottlingRate", {
              rate: profile.rate,
            });
            await cdp.send("Network.emulateNetworkConditions", {
              offline: false,
              latency: profile.latency,
              downloadThroughput: profile.download,
              uploadThroughput: profile.upload,
              connectionType: mobile ? "cellular4g" : "wifi",
            });
            const nameKey = `${name}-${pathname.slice(1) || "home"}-${run}`;
            if (captureTrace)
              await context.tracing.start({
                screenshots: false,
                snapshots: true,
              });
            await page.addInitScript(installObservers);
            const response = await page.goto(origin + pathname, {
              waitUntil: "domcontentloaded",
            });
            assert.equal(response.status(), 200);
            await page.waitForFunction(() => performance.now() > 7500);
            const metrics = await page.evaluate(collectMetrics);
            assert.ok(
              Number.isFinite(metrics.fcp),
              "First contentful paint must be recorded",
            );
            const interaction = await timeInteraction(page, pathname, mobile);
            if (captureTrace)
              await context.tracing.stop({
                path: `${outputDir}/${nameKey}.zip`,
              });
            const record = {
              profile: name,
              pathname,
              run,
              browser: browser.version(),
              interaction,
              ...metrics,
            };
            appendFileSync(
              `${outputDir}/runs.jsonl`,
              JSON.stringify(record) + "\n",
            );
            console.log(
              JSON.stringify({
                nameKey,
                lcp: record.lcp?.time,
                cls: record.cls,
                tbt: record.tbt,
                total: record.total,
                js: record.js,
                hero: record.hero,
                interaction: interaction.duration,
              }),
            );
          } finally {
            await context.close();
          }
        }
      }
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
