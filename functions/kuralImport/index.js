'use strict';

const catalyst = require('zcatalyst-sdk-node');
const kurals = require('./thirukural.json').kurals;

module.exports = async (req, res) => {
	if (req.url !== '/import') {
		res.writeHead(404);
		res.write('Use /import to run the load.');
		return res.end();
	}

	try {
		const app = catalyst.initialize(req);
		const table = app.datastore().table('kurals');

		const rows = kurals.map(k => ({
			number: k.number,
			section_ta: k.section,
			chapter_ta: k.chapter,
			line1: k.kural[0],
			line2: k.kural[1],
			meaning_en: k.meaning.en,
			meaning_ta_muva: k.meaning.ta_mu_va,
			meaning_ta_salamon: k.meaning.ta_salamon
		}));

	let inserted = 0;
for (const row of rows) {
	await table.insertRow(row);
	inserted++;
}

		res.writeHead(200, { 'Content-Type': 'application/json' });
		res.write(JSON.stringify({ status: 'done', inserted }));
	} catch (err) {
		res.writeHead(500, { 'Content-Type': 'application/json' });
		res.write(JSON.stringify({ status: 'error', message: err.message }));
	}
	res.end();
};