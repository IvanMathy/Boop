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

// Each case: [name, input, expectedText, expectedError].
// Error cases leave the text unchanged, so expectedText equals input.
const cases = [
  ['flat encoding: space in value', '{"q":"hello world"}', 'q=hello%20world', undefined],
  ['flat encoding: +, &, = in value', '{"q":"a+b&c=d"}', 'q=a%2Bb%26c%3Dd', undefined],
  ['flat encoding: space in key', '{"a b":1}', 'a%20b=1', undefined],
  ['nested object keeps key name in brackets, segments encoded', '{"a":{"b c":"d&e"}}', 'a[b%20c]=d%26e', undefined],
  ['array keeps [] style and encodes values', '{"a":[1,"x y"]}', 'a[]=1&a[]=x%20y', undefined],
  ['nested object inside array', '{"a":[{"b":1}]}', 'a[0][b]=1', undefined],
  ['hasOwnProperty key does not throw', '{"hasOwnProperty":1,"a":2}', 'hasOwnProperty=1&a=2', undefined],
  ['hasOwnProperty key with nested object does not throw', '{"hasOwnProperty":{"b":1}}', 'hasOwnProperty[b]=1', undefined],
  ['top-level array posts error and leaves text unchanged: [1,2]', '[1,2]', '[1,2]', 'Unable to convert JSON to URL params'],
  ['top-level array posts error and leaves text unchanged: [{"a":1}]', '[{"a":1}]', '[{"a":1}]', 'Unable to convert JSON to URL params'],
  ['top-level array posts error and leaves text unchanged: []', '[]', '[]', 'Unable to convert JSON to URL params'],
  ['empty-string outer key keeps brackets for nested object', '{"":{"b":1}}', '[b]=1', undefined],
  ['empty-string outer key keeps brackets at deeper nesting', '{"":{"b":{"c":1}}}', '[b][c]=1', undefined],
  ['array of objects uses indexed notation', '{"users":[{"name":"a","age":1},{"name":"b"}]}', 'users[0][name]=a&users[0][age]=1&users[1][name]=b', undefined],
  ['mixed array: scalar elements keep [] and object elements are indexed', '{"a":[1,{"b":2},"x"]}', 'a[]=1&a[1][b]=2&a[]=x', undefined],
  ['number, boolean and null scalars', '{"n":42,"t":true,"f":false,"z":null}', 'n=42&t=true&f=false&z=', undefined],
  ['empty object produces empty string', '{}', '', undefined],
  ['empty nested object/array contributes nothing', '{"a":{},"b":[],"c":1}', 'c=1', undefined],
  ['invalid JSON posts error and leaves text unchanged', 'not json', 'not json', 'Unable to convert JSON to URL params'],
  ['top-level scalar posts error and leaves text unchanged: 42', '42', '42', 'Unable to convert JSON to URL params'],
  ['top-level scalar posts error and leaves text unchanged: "str"', '"str"', '"str"', 'Unable to convert JSON to URL params'],
  ['top-level scalar posts error and leaves text unchanged: null', 'null', 'null', 'Unable to convert JSON to URL params'],
  ['top-level scalar posts error and leaves text unchanged: true', 'true', 'true', 'Unable to convert JSON to URL params'],
];

for (const [name, input, expectedText, expectedError] of cases) {
  test(name, () => {
    const result = run(input);
    assert.strictEqual(result.text, expectedText);
    assert.strictEqual(result.error, expectedError);
  });
}
