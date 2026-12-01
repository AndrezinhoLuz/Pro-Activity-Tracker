import assert from 'node:assert/strict';
import test from 'node:test';
import {normalizeSidebarDailies,setSidebarDailyVisibility} from './sidebarVisibility.ts';

const kinds=['digging','excavation','pokestops','mushrooms','bug','celadon','news','boss'];

test('daily visibility defaults to visible and can be toggled without changing other entries',()=>{
  const defaults=normalizeSidebarDailies(kinds);
  assert.equal(defaults.digging,true);
  const hidden=setSidebarDailyVisibility(defaults,'digging',false);
  assert.equal(hidden.digging,false);
  assert.equal(hidden.excavation,true);
});

test('daily visibility survives persistence and newly introduced categories default visible',()=>{
  const saved=JSON.parse(JSON.stringify(setSidebarDailyVisibility(normalizeSidebarDailies(kinds),'boss',false)));
  const restored=normalizeSidebarDailies([...kinds,'new-daily'],saved);
  assert.equal(restored.boss,false);
  assert.equal(restored.news,true);
  assert.equal(restored['new-daily'],true);
});
