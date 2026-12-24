import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// WCAG AA asks for 4.5:1 between small text and its background
const MINIMUM = 4.5;

const css = readFileSync(new URL("./App.css", import.meta.url), "utf8");

// The variables set for a class, joined over every rule that names it
function variables(className) {
  const rules = css.matchAll(/([^{}]+)\{([^{}]*)\}/g);
  const found = {};
  for (const [, selector, body] of rules) {
    if (!new RegExp(`\\.${className}\\s*(,|$)`).test(selector.trim())) continue;
    for (const [, name, value] of body.matchAll(/--(\w+):\s*([^;]+);/g)) found[name] = value;
  }
  return found;
}

// "#fff", "#1d2a36" or "rgba(…)" as red, green, blue and alpha
function parse(color) {
  if (color.startsWith("rgba")) return color.match(/[\d.]+/g).map(Number);
  const hex = color.length === 4 ? color.replace(/[^#]/g, "$&$&") : color;
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).concat(1);
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(text, background) {
  const back = parse(background).slice(0, 3);
  const [r, g, b, alpha] = parse(text);
  // See-through text takes on some of the background
  const front = [r, g, b].map((value, i) => alpha * value + (1 - alpha) * back[i]);
  const [light, dark] = [luminance(front), luminance(back)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

test("contrast matches the WCAG extremes", () => {
  assert.equal(Math.round(contrast("#fff", "#000000")), 21);
  assert.equal(contrast("#fff", "#ffffff"), 1);
});

// The night skies are mixed by the browser from these colours and a dark blue
const skies = ["default", ...new Set([...css.matchAll(/\.weather-(\w+)\s*[,{]/g)].map(([, name]) => name))];

for (const sky of skies.filter((name) => name !== "form")) {
  test(`text can be read on the ${sky} sky`, () => {
    const { bg, ink, soft } = { ...variables("sky"), ...variables(`weather-${sky}`) };
    for (const [name, color] of Object.entries({ ink, soft })) {
      const ratio = contrast(color, bg);
      assert.ok(ratio >= MINIMUM, `--${name} on ${bg} is ${ratio.toFixed(2)}:1`);
    }
  });
}
