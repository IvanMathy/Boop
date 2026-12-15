/**
 {
   "api": 1,
   "name": "Decimal to Hex",
   "description": "Converts decimal values to hexadecimal.",
   "author": "Maurice",
   "icon": "metamorphose",
   "tags": "decimal,hexadecimal,dec,hex"
 }
 **/

function main(state) {
  var text = state.text;
  var lines = text.split(/\n/);
  var result = "";

  for (const index in lines) {
    var text = lines[index].trim();

    if (text === "") {
      result += "";
    } else if (/^[+-]?[0-9]+$/.test(text)) {
      if (typeof BigInt !== "undefined") {
        result += BigInt(text).toString(16).toUpperCase();
      } else {
        result += parseInt(text, 10).toString(16).toUpperCase();
      }
    } else if (isNaN(text)) {
      result += text;
    } else {
      result += parseInt(text).toString(16).toUpperCase();
    }

    result += "\n";
  }

  state.text = result.trim();
}
