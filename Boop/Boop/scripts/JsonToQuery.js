/**
	{
		"api":1,
		"name":"JSON to Query String",
		"description":"Converts JSON to URL query string.",
		"author":"Ota Mares <ota@mares.one>",
		"icon":"website",
		"tags":"url,query,params,json,convert,encode"
	}
**/

/**
 * Credit goes to https://stackoverflow.com/a/1714899
 */
function convertToQuery(obj, prefix) {
	let queryParts = []

	if (Array.isArray(obj)) {
		for (let index = 0; index < obj.length; index++) {
			let element = obj[index];

			if (element !== null && typeof element === "object") {
				let key = prefix !== undefined ? prefix + "[" + index + "]" : "[" + index + "]";
				let nested = convertToQuery(element, key);
				if (nested) {
					queryParts.push(nested);
				}
			} else {
				let key = prefix !== undefined ? prefix + "[]" : "[]";
				let value = element === null ? "" : encodeURIComponent(String(element));
				queryParts.push(key + "=" + value);
			}
		}

		return queryParts.join("&");
	}

	for (let param in obj) {
		if (Object.prototype.hasOwnProperty.call(obj, param)) {
			let encodedParam = encodeURIComponent(param);
			let key = prefix !== undefined ? prefix + "[" + encodedParam + "]" : encodedParam;
			let value = obj[param];

			if (value !== null && typeof value === "object") {
				let nested = convertToQuery(value, key);
				if (nested) {
					queryParts.push(nested);
				}
			} else {
				let encodedValue = value === null ? "" : encodeURIComponent(String(value));
				queryParts.push(key + "=" + encodedValue);
			}
		}
	}

	return queryParts.join("&");
}

function main(input)
{
    try {
		let parsed = JSON.parse(input.text);

		if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
			input.postError("Unable to convert JSON to URL params");
			return;
		}

		input.text = convertToQuery(parsed);
    } catch (error) {
        input.postError("Unable to convert JSON to URL params")
    }

}
