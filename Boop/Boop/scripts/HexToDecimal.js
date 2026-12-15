/**
 {
   "api": 1,
   "name": "Hex to Dec",
   "description": "Converts hexadecimal to decimal.",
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
    } else if (/^[+-]?(0[xX])?[0-9a-fA-F]+$/.test(text)) {
      if (typeof BigInt !== "undefined") {
        var sign = "";
        var hexText = text;
        if (hexText.charAt(0) === "+" || hexText.charAt(0) === "-") {
          if (hexText.charAt(0) === "-") {
            sign = "-";
          }
          hexText = hexText.slice(1);
        }
        if (hexText.slice(0, 2) === "0x" || hexText.slice(0, 2) === "0X") {
          hexText = hexText.slice(2);
        }
        var hexValue = BigInt("0x" + hexText);
        result +=
          (sign === "-" && hexValue !== BigInt(0) ? "-" : "") +
          hexValue.toString(10);
      } else {
        result += parseInt(text, 16);
      }
    } else {
      var decimal = parseInt(text, 16);

      if (isNaN(decimal)) {
        result += text;
      } else {
        result += decimal;
      }
    }

    result += "\n";
  }

  state.text = result.trim();
}
