const { JOIN_P } = require('./u.js');
const CAT2 = ['field', 'CATEGORY', { 'base-type': 'type/Text', 'join-alias': 'Products' }];
const S1 = { 'source-table': 2, joins: [JOIN_P], aggregation: [['count']], breakout: [['field', 13, { 'temporal-unit': 'week' }], ['field', 18, { 'join-alias': 'Products' }]] };
const FINAL = { 'source-query': S1, filter: ['!=', CAT2, 'Widget'], aggregation: [['avg', ['field', 'count', { 'base-type': 'type/Integer' }]]], breakout: [CAT2] };
module.exports = { CAT2, S1, FINAL };
