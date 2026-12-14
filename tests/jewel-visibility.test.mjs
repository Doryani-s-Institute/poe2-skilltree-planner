import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('../src/planner.js', import.meta.url), 'utf8')
const names = [
  'isNodeInSource', 'recomputeCoverage', 'allocations', 'hasWeaponSet3', 'ownerOf',
  'supportsWeaponPoints', 'clearAllocations', 'canAllocateRemotely', 'reconcileAllocation',
  'toggleJewelVisible', 'removeJewel', 'buildSnapshotObj', 'applySnapshotObj',
]
const functions = names.map(name => {
  const match = source.match(new RegExp('^  function ' + name + '\\([^\\n]*\\n[\\s\\S]*?^  }', 'm'))
  assert.ok(match, name)
  return match[0]
}).join('\n')

function fixture() {
  const mainNodes = [
    { id: 'entry', x: 0, y: 0, k: 'small' },
    { id: 'jewel', x: 2000, y: 0, k: 'keystone' },
    { id: 'a', x: 2200, y: 0, k: 'notable' },
    { id: 'b', x: 2300, y: 0, k: 'small' },
  ]
  const nodesById = new Map(mainNodes.map(node => [node.id, node]))
  const klass = { entryIds: ['entry'], ascendancies: [] }
  const state = {
    activeJewels: new Map([['jewel', { nodeId: 'jewel', mode: 'from_nothing', color: '#aaa', visible: true }]]),
    allocated: new Map([['entry', 'connected'], ['a', 'remote']]),
    weaponSets: { w1: new Map([['b', 'remote']]), w2: new Map(), w3: new Map() },
    attrChoice: new Map(), flags: {}, lang: 'en', classId: 'shadow', ascId: '',
  }
  return runInNewContext(`
    const noOp = () => {};
    const visibleCoverageByNode = new Map(), jewelRemoteNodes = new Set();
    const perSourceStats = new Map(), mainRouteCache = new Map(), entwinedKeystones = new Set();
    let ascRouteCache, hoverPlan, overlappingNotables, coveredNotablesCount;
    const syncModeButtons = noOp, onStateChanged = noOp, populateClassAndAscSelects = noOp;
    const document = { getElementById: () => ({}) };
    const getAsc = () => null, getClass = () => klass, pointTotals = () => ({});
    const isNodeUnlocked = node => Boolean(node);
    const effectiveRadii = () => ({ worldInner: 0, worldOuter: 840 });
    const WEAPON_SETS = ['w1', 'w2', 'w3'], TOLERANCE = 0;
    const ORACLE = "Druid2";
    const JEWEL_MODES = { from_nothing: { inner: 0 } };
    const neighbors = new Map(mainNodes.map(node => [node.id, new Map()]));
    const classesById = new Map([['shadow', klass]]);
    ${functions}
    reconcileAllocation();
    ({
      toggleJewelVisible, removeJewel, buildSnapshotObj, applySnapshotObj,
      isVisible: () => visibleCoverageByNode.has('a'),
      canAllocate: () => canAllocateRemotely(nodesById.get('a')),
    })
  `, { mainNodes, nodesById, klass, state })
}

function exported(planner) {
  const { n, w1, r, j } = JSON.parse(JSON.stringify(planner.buildSnapshotObj()))
  return { n, w1, r, visible: j[0]?.[3] }
}

test('hiding and showing the overlay preserves shared/Set I points and the exported build', () => {
  const planner = fixture()
  const original = { n: ['entry', 'a'], w1: ['b'], r: ['a'], visible: 1 }
  assert.deepEqual(exported(planner), original)
  assert.equal(planner.isVisible(), true)
  planner.toggleJewelVisible('jewel')
  assert.equal(planner.isVisible(), false)
  assert.equal(planner.canAllocate(), true)
  assert.deepEqual(exported(planner), { ...original, visible: 0 })

  const fresh = fixture()
  assert.equal(fresh.applySnapshotObj(JSON.parse(JSON.stringify(planner.buildSnapshotObj()))), true)
  assert.equal(fresh.isVisible(), false)
  assert.deepEqual(exported(fresh), { ...original, visible: 0 })

  planner.toggleJewelVisible('jewel')
  assert.equal(planner.isVisible(), true)
  assert.deepEqual(exported(planner), original)
})

test('removing a hidden jewel still prunes disconnected points without removing connected points', () => {
  const planner = fixture()
  planner.toggleJewelVisible('jewel')
  planner.removeJewel('jewel')
  assert.equal(planner.canAllocate(), false)
  assert.deepEqual(exported(planner), { n: ['entry'], w1: [], r: [], visible: undefined })
})

test('the published standalone embeds the same planner source', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.ok(html.includes(source.replace(/<\/script/gi, '<\\/script')))
})
