import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SHARED_STATE, parseSharedState, serializeSharedState } from '../src/data/urlState.ts';

test('empty hash gives defaults and defaults serialize to an empty hash', () => {
  assert.deepEqual(parseSharedState(''), DEFAULT_SHARED_STATE);
  assert.equal(serializeSharedState(DEFAULT_SHARED_STATE), '');
});

test('state survives a serialize/parse round trip', () => {
  const state = {
    view: 'simulator' as const,
    lang: 'en' as const,
    theme: 'dark' as const,
    scale: 'commercial' as const,
    mapMode: 'windSpeed' as const,
    provinceId: '35',
    districtId: 'TR-35-CESME',
    compareIds: ['35', 'TR-35-CESME'],
  };
  assert.deepEqual(parseSharedState(serializeSharedState(state)), state);
});

test('unknown or malicious values fall back safely', () => {
  const s = parseSharedState('#v=evil&lang=de&mode=x&p=<script>&d=../../x&c=a,<b>,c,d,e,f');
  assert.equal(s.view, 'map');
  assert.equal(s.lang, 'tr');
  assert.equal(s.mapMode, 'feasibility');
  assert.equal(s.provinceId, null);
  assert.equal(s.districtId, null);
  assert.deepEqual(s.compareIds, ['a', 'c', 'd', 'e']);
});
