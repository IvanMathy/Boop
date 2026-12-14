const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert');
const { test } = require('node:test');

const scriptPath = path.join(__dirname, '..', 'Boop', 'Boop', 'scripts', 'StartCase.js');
const code = fs.readFileSync(scriptPath, 'utf8');
const main = new Function(code + '\nreturn main;')();

function startCase(text) {
	const input = { text: text };
	main(input);
	return input.text;
}

const cases = [
	// Punctuation and non-ASCII letters are preserved (#380).
	['(Hello) wørld', '(Hello) Wørld'],
	// Uppercase input is normalized (#304/#269).
	['HELLO WORLD', 'Hello World'],
	['hello world', 'Hello World'],
	// camelCase humps are split into words.
	['fooBar baz', 'Foo Bar Baz'],
	// Underscore/hyphen between letters becomes a space.
	['foo_bar', 'Foo Bar'],
	['foo-bar', 'Foo Bar'],
	// Internal apostrophe is kept, with no capitalization after it.
	["don't stop", "Don't Stop"],
	// NFD combining marks stay attached to their base letter, without
	// starting a new word. Written with explicit \u escapes so editors
	// don't normalize them to NFC.
	['re\u0301sume\u0301', 'Re\u0301sume\u0301'],
	['E\u0301COLE', 'E\u0301cole'],
	// Whitespace, newlines and other punctuation are preserved,
	// and digits act as untouched separators.
	[
		"hello, WORLD!\nfooBar-baz_qux  (don't stop) 42x",
		"Hello, World!\nFoo Bar Baz Qux  (Don't Stop) 42X",
	],
];

for (const [input, expected] of cases) {
	test(`${JSON.stringify(input)} -> ${JSON.stringify(expected)}`, () => {
		assert.strictEqual(startCase(input), expected);
	});
}
