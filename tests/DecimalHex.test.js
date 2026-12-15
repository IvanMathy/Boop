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

// Each case is [name, input, expected]. Generate one test per case so the
// assertions stay individual while the repetitive boilerplate is shared.
function defineCases(label, main, cases) {
  for (const [name, input, expected] of cases) {
    test(`${label}: ${name}`, () => {
      assert.strictEqual(run(main, input), expected);
    });
  }
}

// --- Decimal to Hex ---

const decimalToHexCases = [
  [
    "large integer beyond MAX_SAFE_INTEGER (…655)",
    "120222480553230655",
    "1AB1DB58764413F",
  ],
  [
    "large integer beyond MAX_SAFE_INTEGER (…660) does not collide with …655",
    "120222480553230660",
    "1AB1DB587644144",
  ],
  ["255 -> FF", "255", "FF"],
  ["-255 -> -FF", "-255", "-FF"],
  ["non-numeric line passes through unchanged", "hello", "hello"],
  ["multi-line input", "255\n16\nhello", "FF\n10\nhello"],
  ["empty line stays empty", "255\n\n16", "FF\n\n10"],
  ["empty input stays empty", "", ""],
];

defineCases("DecimalToHex", decimalToHex, decimalToHexCases);

// --- Hex to Decimal ---

const hexToDecimalCases = [
  [
    "large hex value beyond MAX_SAFE_INTEGER",
    "1ab1db58764413f",
    "120222480553230655",
  ],
  [
    "large uppercase hex value beyond MAX_SAFE_INTEGER",
    "1AB1DB587644144",
    "120222480553230660",
  ],
  ["FF -> 255", "FF", "255"],
  ["0xFF -> 255", "0xFF", "255"],
  ["-FF -> -255", "-FF", "-255"],
  ["-0xFF -> -255", "-0xFF", "-255"],
  ["non-hex line passes through unchanged", "hello", "hello"],
  ["multi-line input", "FF\n10\nhello", "255\n16\nhello"],
  ["empty line stays empty", "FF\n\n10", "255\n\n16"],
  ["empty input stays empty", "", ""],
];

defineCases("HexToDecimal", hexToDecimal, hexToDecimalCases);
