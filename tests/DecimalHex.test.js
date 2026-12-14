const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const assert = require("node:assert");

// Load a Boop script file and return its `main(state)` function.
// The scripts only define `main`, so no global `state` stub is needed:
// evaluating the source and returning `main` is sufficient.
function loadMain(scriptName) {
  const filePath = path.join(
    __dirname,
    "..",
    "Boop",
    "Boop",
    "scripts",
    scriptName
  );
  const code = fs.readFileSync(filePath, "utf8");
  return new Function(code + "\nreturn main;")();
}

const decimalToHex = loadMain("DecimalToHex.js");
const hexToDecimal = loadMain("HexToDecimal.js");

function run(main, input) {
  const state = { text: input };
  main(state);
  return state.text;
}

// --- Decimal to Hex ---

test("DecimalToHex: large integer beyond MAX_SAFE_INTEGER (…655)", () => {
  assert.strictEqual(
    run(decimalToHex, "120222480553230655"),
    "1AB1DB58764413F"
  );
});

test("DecimalToHex: large integer beyond MAX_SAFE_INTEGER (…660) does not collide with …655", () => {
  assert.strictEqual(
    run(decimalToHex, "120222480553230660"),
    "1AB1DB587644144"
  );
});

test("DecimalToHex: 255 -> FF", () => {
  assert.strictEqual(run(decimalToHex, "255"), "FF");
});

test("DecimalToHex: -255 -> -FF", () => {
  assert.strictEqual(run(decimalToHex, "-255"), "-FF");
});

test("DecimalToHex: non-numeric line passes through unchanged", () => {
  assert.strictEqual(run(decimalToHex, "hello"), "hello");
});

test("DecimalToHex: multi-line input", () => {
  assert.strictEqual(run(decimalToHex, "255\n16\nhello"), "FF\n10\nhello");
});

test("DecimalToHex: empty line stays empty", () => {
  assert.strictEqual(run(decimalToHex, "255\n\n16"), "FF\n\n10");
  assert.strictEqual(run(decimalToHex, ""), "");
});

// --- Hex to Decimal ---

test("HexToDecimal: large hex value beyond MAX_SAFE_INTEGER", () => {
  assert.strictEqual(
    run(hexToDecimal, "1ab1db58764413f"),
    "120222480553230655"
  );
});

test("HexToDecimal: large uppercase hex value beyond MAX_SAFE_INTEGER", () => {
  assert.strictEqual(
    run(hexToDecimal, "1AB1DB587644144"),
    "120222480553230660"
  );
});

test("HexToDecimal: FF -> 255", () => {
  assert.strictEqual(run(hexToDecimal, "FF"), "255");
});

test("HexToDecimal: 0xFF -> 255", () => {
  assert.strictEqual(run(hexToDecimal, "0xFF"), "255");
});

test("HexToDecimal: -FF -> -255", () => {
  assert.strictEqual(run(hexToDecimal, "-FF"), "-255");
});

test("HexToDecimal: -0xFF -> -255", () => {
  assert.strictEqual(run(hexToDecimal, "-0xFF"), "-255");
});

test("HexToDecimal: non-hex line passes through unchanged", () => {
  assert.strictEqual(run(hexToDecimal, "hello"), "hello");
});

test("HexToDecimal: multi-line input", () => {
  assert.strictEqual(run(hexToDecimal, "FF\n10\nhello"), "255\n16\nhello");
});

test("HexToDecimal: empty line stays empty", () => {
  assert.strictEqual(run(hexToDecimal, "FF\n\n10"), "255\n\n16");
  assert.strictEqual(run(hexToDecimal, ""), "");
});
