import assert from 'node:assert/strict';
import {
  chooseBestPlateCandidate,
  extractPlateCandidates,
  isValidUzbekistanPlate,
  normalizePlate
} from '../shared/src/utils/plate';

assert.equal(normalizePlate('01 a-123 bc'), '01A123BC');
assert.equal(normalizePlate('O1A12S8C'), '01A125BC');
assert.equal(isValidUzbekistanPlate('80G777AA'), true);
assert.equal(isValidUzbekistanPlate('AB123456'), false);
assert.deepEqual(extractPlateCandidates('Gate scan => 10 B 456 DA ready'), ['10B456DA']);
assert.deepEqual(
  chooseBestPlateCandidate([
    { text: 'noise', confidence: 20 },
    { text: '01 A 123 BC', confidence: 87 }
  ]),
  {
    normalized: '01A123BC',
    confidence: 87,
    raw: '01 A 123 BC'
  }
);

console.log('plate-utils tests passed');
