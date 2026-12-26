import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanProduct, cleanProject, projectParams, researchParams } from './openaire.js';
test('DOI prefixes and stray quotes are removed', () => {
  for (const doi of ['10.1/x', 'https://doi.org/10.1/x', 'doi: 10.1/x', ' "10.1/x"']) assert.equal(researchParams({ doi }).pid, '"10.1/x"');
});
test('filters map to V3 parameters', () => {
  const p = researchParams({ query: 'a', type: 'any', open_access_only: true, sort: 'newest' });
  assert.equal(p.type, undefined); assert.equal(p.accessRightLabel, '"Open Access"'); assert.equal(p.sortBy, 'publicationDate DESC');
  assert.equal(projectParams({ partner_country: 'ro' }).relOrganizationCountryCode, '"RO"');
});
test('sparse records do not crash', () => assert.equal(cleanProduct({ mainTitle: 't' }).doi, null));
test('an unknown project cost is null, not 0', () => {
  const { budget } = cleanProject({ granted: { currency: 'EUR', totalCost: 0, fundedAmount: 5 } });
  assert.deepEqual(budget, { currency: 'EUR', total_cost: null, funded_amount: 5 });
});
