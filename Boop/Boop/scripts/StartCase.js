/**
	{
		"api":1,
		"name":"Start Case",
		"description":"Converts Your Text To Start Case.",
		"author":"Ivan",
		"icon":"type",
		"tags":"start,case,function,lodash"
	}
**/

function main(input) {

	// Split camelCase humps (fooBar -> foo Bar, XMLHttp -> Xml Http),
	// and turn underscores/hyphens between letters into spaces
	// (foo_bar -> foo bar). Everything else is left alone.
	const spaced = input.text
		.replace(/([\p{Ll}])(?=[\p{Lu}])/gu, '$1 ')
		.replace(/([\p{Lu}])(?=[\p{Lu}][\p{Ll}])/gu, '$1 ')
		.replace(/([\p{L}])[_-]+(?=\p{L})/gu, '$1 ')

	// A word starts with a Unicode letter, followed by letters and
	// combining marks (so NFD text stays in one word), possibly joined
	// by internal apostrophes (don't). Capitalize its first letter and
	// lowercase the rest. Digits and all other characters separate
	// words but are preserved as-is.
	input.text = spaced.replace(/[\p{L}][\p{L}\p{M}]*(?:['’][\p{L}][\p{L}\p{M}]*)*/gu, (word) => {
		const first = String.fromCodePoint(word.codePointAt(0))
		return first.toUpperCase() + word.slice(first.length).toLowerCase()
	})

}
