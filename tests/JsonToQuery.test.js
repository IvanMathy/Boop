const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const scriptPath = path.join(
  __dirname,
  '..',
  'Boop',
  'Boop',
  'scripts',
  'JsonToQuery.js'
);
const code = fs.readFileSync(scriptPath, 'utf8');
const main = new Function(code + '\nreturn main;')();

function run(text) {
  const input = {
    text,
    postError(msg) {
      this.error = msg;
    },
  };
  main(input);
  return input;
}

test('flat encoding: space in value', () => {
  const input = run('{"q":"hello world"}');
  assert.strictEqual(input.text, 'q=hello%20world');
  assert.strictEqual(input.error, undefined);
});

test('flat encoding: +, &, = in value', () => {
  const input = run('{"q":"a+b&c=d"}');
  assert.strictEqual(input.text, 'q=a%2Bb%26c%3Dd');
  assert.strictEqual(input.error, undefined);
});

test('flat encoding: space in key', () => {
  const input = run('{"a b":1}');
  assert.strictEqual(input.text, 'a%20b=1');
  assert.strictEqual(input.error, undefined);
});

test('nested object keeps key name in brackets, segments encoded', () => {
  const input = run('{"a":{"b c":"d&e"}}');
  assert.strictEqual(input.text, 'a[b%20c]=d%26e');
  assert.strictEqual(input.error, undefined);
});

test('array keeps [] style and encodes values', () => {
  const input = run('{"a":[1,"x y"]}');
  assert.strictEqual(input.text, 'a[]=1&a[]=x%20y');
  assert.strictEqual(input.error, undefined);
});

test('nested object inside array', () => {
  const input = run('{"a":[{"b":1}]}');
  assert.strictEqual(input.text, 'a[0][b]=1');
  assert.strictEqual(input.error, undefined);
});

test('hasOwnProperty key does not throw', () => {
  const input = run('{"hasOwnProperty":1,"a":2}');
  assert.strictEqual(input.text, 'hasOwnProperty=1&a=2');
  assert.strictEqual(input.error, undefined);
});

test('hasOwnProperty key with nested object does not throw', () => {
  const input = run('{"hasOwnProperty":{"b":1}}');
  assert.strictEqual(input.text, 'hasOwnProperty[b]=1');
  assert.strictEqual(input.error, undefined);
});

test('top-level array posts error and leaves text unchanged', () => {
  for (const text of ['[1,2]', '[{"a":1}]', '[]']) {
    const input = run(text);
    assert.strictEqual(input.text, text);
    assert.strictEqual(input.error, 'Unable to convert JSON to URL params');
  }
});

test('empty-string outer key keeps brackets for nested object', () => {
  const input = run('{"":{"b":1}}');
  assert.strictEqual(input.text, '[b]=1');
  assert.strictEqual(input.error, undefined);
});

test('empty-string outer key keeps brackets at deeper nesting', () => {
  const input = run('{"":{"b":{"c":1}}}');
  assert.strictEqual(input.text, '[b][c]=1');
  assert.strictEqual(input.error, undefined);
});

test('array of objects uses indexed notation', () => {
  const input = run('{"users":[{"name":"a","age":1},{"name":"b"}]}');
  assert.strictEqual(input.text, 'users[0][name]=a&users[0][age]=1&users[1][name]=b');
  assert.strictEqual(input.error, undefined);
});

test('mixed array: scalar elements keep [] and object elements are indexed', () => {
  const input = run('{"a":[1,{"b":2},"x"]}');
  assert.strictEqual(input.text, 'a[]=1&a[1][b]=2&a[]=x');
  assert.strictEqual(input.error, undefined);
});

test('number, boolean and null scalars', () => {
  const input = run('{"n":42,"t":true,"f":false,"z":null}');
  assert.strictEqual(input.text, 'n=42&t=true&f=false&z=');
  assert.strictEqual(input.error, undefined);
});

test('empty object produces empty string', () => {
  const input = run('{}');
  assert.strictEqual(input.text, '');
  assert.strictEqual(input.error, undefined);
});

test('empty nested object/array contributes nothing', () => {
  const input = run('{"a":{},"b":[],"c":1}');
  assert.strictEqual(input.text, 'c=1');
  assert.strictEqual(input.error, undefined);
});

test('invalid JSON posts error and leaves text unchanged', () => {
  const input = run('not json');
  assert.strictEqual(input.text, 'not json');
  assert.strictEqual(input.error, 'Unable to convert JSON to URL params');
});

test('top-level scalar posts error and leaves text unchanged', () => {
  for (const text of ['42', '"str"', 'null', 'true']) {
    const input = run(text);
    assert.strictEqual(input.text, text);
    assert.strictEqual(input.error, 'Unable to convert JSON to URL params');
  }
});
