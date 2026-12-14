(() => {
  'use strict';

  const DATA = window.__TREE_DATA__;
  const SPRITE_URIS = window.__SPRITE_DATA_URIS__ || {};

  // PoE2 official PassiveTreeJewelDistanceMultiplier = 1.2 (from PoB2 Misc.lua / Data.lua)
  const JEWEL_WORLD_MULT = 1.2;
  const TOLERANCE = 2.0;
  const ORACLE = 'Druid1';
  const UNSEEN_PATH = '5571';
  const ENTWINED_REALITIES = '32905';
  const ENTWINED_RADIUS = 805 * JEWEL_WORLD_MULT;
  const ENTWINED_COLOR = '#dce5f2';
  const MANIFOLD_MASTER = '50042';

  const GOLD = '#f2c14e';
  const ALLOC_GOLD = '#e9be5f';
  const WEAPON_SETS = ['w1', 'w2', 'w3'];
  const MODE_COLORS = { shared: ALLOC_GOLD, w1: '#e05a47', w2: '#49c983', w3: '#5ba4f5' };
  const CYAN = '#58d5e8';
  const PALETTE = ['#8ce06c', '#52d3f2', '#f07aa6', '#b68cff', '#f59d56', '#4ce0b3'];
  const COLOR_NAMES_ZH = ['翠绿', '天青', '玫红', '紫罗兰', '琥珀橙', '薄荷青'];
  const COLOR_NAMES_EN = ['Emerald', 'Cyan', 'Rose', 'Violet', 'Amber', 'Mint'];

  // 1.0 Patch calibrated jewel radii (-30% across all radius jewels)
  const JEWEL_MODES = {
    small:        { zh: '小',     en: 'Small',     inner: 0,    outer: 700 },
    medium:       { zh: '中',     en: 'Medium',    inner: 0,    outer: 805 },
    large:        { zh: '大',     en: 'Large',     inner: 0,    outer: 910 },
    very_large:   { zh: '超大',   en: 'V.Large',   inner: 0,    outer: 1050 },
    ring_vs:      { zh: '极小环', en: 'V.Small',   inner: 455,  outer: 665 },
    ring_s:       { zh: '小环',   en: 'Small R',   inner: 560,  outer: 770 },
    ring_m:       { zh: '中环',   en: 'Med R',     inner: 665,  outer: 875 },
    ring_ml:      { zh: '中大环', en: 'Med-L R',   inner: 770,  outer: 980 },
    ring_l:       { zh: '大环',   en: 'Large R',   inner: 875,  outer: 1085 },
    ring_vl:      { zh: '超大环', en: 'V.Large R', inner: 980,  outer: 1190 },
    ring_massive: { zh: '巨环',   en: 'Massive',   inner: 1155, outer: 1365 },
    ring_ultra:   { zh: '极巨环', en: 'Ultra',     inner: 1260, outer: 1470 },
    from_nothing: { zh: '从无到有', en: 'From Nothing', inner: 0, outer: 700 },
  };
  const CIRCLE_KEYS = ['small', 'medium', 'large', 'very_large'];
  const RING_KEYS = ['ring_vs', 'ring_s', 'ring_m', 'ring_ml', 'ring_l', 'ring_vl', 'ring_massive', 'ring_ultra'];

  const I18N = {
    zh: {
      title: 'PoE2 1.0 天赋模拟器',
      pts: '天赋', ascPts: '升华', jewels: '珠宝', fromNothing: '从无到有',
      covered: '覆盖核心', overlaps: '重叠',
      modeShared: '通用', modeW1: '武器组 1', modeW2: '武器组 2', modeW3: '武器组 3',
      metricW1: '武器1', metricW2: '武器2', metricW3: '武器3',
      sharedOnly: '仅支持通用天赋点',
      showSockets: '孔位', showKeystones: '基石天赋', showSmalls: '高亮小点', baryanic: '巴雅地脉 +40%',
      clearAlloc: '清空加点', clearJewels: '清空珠宝', fitView: '适应全图',
      jumpAsc: '前往升华树', backMain: '返回主天赋树',
      tabJewels: '珠宝模拟', tabStats: '属性汇总', tabShare: '方案/分享',
      newBuild: '新建', saveBuild: '保存', savedBuilds: '已保存方案', shareSection: '构筑代码 / 文件导出',
      downloadJson: '导出文件', uploadJson: '导入文件',
      activeList: '已激活范围', overlapList: '重叠核心天赋',
      allocKeystones: '已点基石天赋 & 核心', statSummary: '已分配词缀汇总',
      str: '力量', dex: '敏捷', int: '智慧',
      shareLabel: '构筑代码（含职业、升华、加点、属性选择与珠宝模拟）：',
      exportCode: '导出并复制', importCode: '导入代码', copyUrl: '复制链接',
      noAsc: '不选升华', searchPh: '中/英搜索天赋或词缀 (/)',
      sidebarTitle: '珠宝与属性',
      leftPanelTitle: '方案与分享',
      shortcutTitle: '快捷键与操作说明 ▾',
      emptyJewels: '点击任意珠宝孔（青环）配置失落时空/受控蜕变范围，或点击任意基石天赋（金菱）开启「从无到有」。',
      emptyAlloc: '点击任意天赋节点自动沿最短路径分配；再次点击取消并级联回退。',
      emptySaved: '点击上方「保存」即可本地保存当前职业、升华、加点与珠宝模拟，可随时新建和切换多个方案。',
      baryanicTip: '1.0 官方补丁所有范围珠宝半径统一降低 30%（小 700 / 中 805 / 大 910 / 超大 1050，世界坐标 ×1.2）。瓦拉什塔门徒「巴雅地脉」使非传奇失落时空珠宝半径 +40%，开启后为 980 / 1127 / 1274 / 1470；不影响受控蜕变环形与从无到有。',
      kindMap: { keystone: '基石天赋', notable: '核心', small: '小点', socket: '珠宝孔', asc_start: '升华起点', class_start: '职业起点' },
    },
    en: {
      title: 'PoE2 1.0 Tree Planner',
      pts: 'Passives', ascPts: 'Asc', jewels: 'Jewels', fromNothing: 'From Nothing',
      modeShared: 'Shared', modeW1: 'Set I', modeW2: 'Set II', modeW3: 'Set III',
      metricW1: 'Set I', metricW2: 'Set II', metricW3: 'Set III',
      sharedOnly: 'Shared passive points only',
      covered: 'Covered', overlaps: 'Overlaps',
      showSockets: 'Sockets', showKeystones: 'Keystones', showSmalls: 'Smalls', baryanic: 'Baryanic +40%',
      clearAlloc: 'Reset Tree', clearJewels: 'Clear Jewels', fitView: 'Fit Tree',
      jumpAsc: 'Ascendancy', backMain: 'Main Tree',
      tabJewels: 'Jewels', tabStats: 'Stats', tabShare: 'Builds',
      newBuild: 'New', saveBuild: 'Save', savedBuilds: 'Saved Builds', shareSection: 'Build Code / JSON File',
      downloadJson: 'Export JSON', uploadJson: 'Import JSON',
      activeList: 'Active Radii', overlapList: 'Overlapping Notables',
      allocKeystones: 'Allocated Keystones & Notables', statSummary: 'Aggregated Stats',
      str: 'Strength', dex: 'Dexterity', int: 'Intelligence',
      shareLabel: 'Build code (class, ascendancy, passives, attributes & jewel radii):',
      exportCode: 'Export & Copy', importCode: 'Import Code', copyUrl: 'Copy URL',
      noAsc: 'No Ascendancy', searchPh: 'Search tree (/)',
      sidebarTitle: 'Jewels & Stats',
      leftPanelTitle: 'Builds & Share',
      shortcutTitle: 'Shortcuts & Controls ▾',
      emptyJewels: 'Click any Jewel Socket (cyan ring) for radius/ring jewels, or any Keystone (gold diamond) for From Nothing.',
      emptyAlloc: 'Click any passive to auto-allocate the shortest path; click again to refund with cascade.',
      emptySaved: 'Click "Save" above to store your class, ascendancy, passives, and jewel setup locally.',
      baryanicTip: 'Patch 1.0 reduced all radius jewels by 30% (Small 700 / Med 805 / Large 910 / V.Large 1050, world ×1.2). Baryanic Leylines adds +40% to non-unique Time-Lost circular jewels (980 / 1127 / 1274 / 1470). Does not affect Controlled Metamorphosis or From Nothing.',
      kindMap: { keystone: 'Keystone', notable: 'Notable', small: 'Small', socket: 'Jewel Socket', asc_start: 'Asc Start', class_start: 'Class Start' },
    },
  };

  // State
  const state = {
    lang: 'zh', // 'zh' | 'en'
    classId: 'shadow',
    ascId: 'Shadow1',
    viewingAsc: false,
    allocated: new Map(), // Shared passives and ascendancy nodes
    weaponSets: { w1: new Map(), w2: new Map(), w3: new Map() }, // id -> 'connected' | 'remote'
    mode: 'shared',
    statsSet: 'w1',
    attrChoice: new Map(), // id -> 'str' | 'dex' | 'int'
    activeJewels: new Map(), // nodeId -> { nodeId, mode, color, visible }
    savedPrefs: new Map(), // remember last mode/color per socket
    flags: { sockets: false, keystones: false, smalls: false, baryanic: false },
    searchQuery: '',
    searchMatches: [],
    searchCursor: -1,
    hoveredId: null,
    highlightedOverlapId: null,
    selectedPopoverId: null,
    activeTab: 'jewels',
    nextColorIdx: 0,
    currentBuildId: null,
    buildName: '新构筑 1',
    dirty: false,
    savedBuilds: [],
  };

  // Safe localStorage wrapper (works on file:// & http://, never crashes in sandboxed iframes)
  const STORAGE_KEY = 'poe2_10_bilingual_builds_v1';
  function readSavedBuilds() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch { return []; }
  }
  function writeSavedBuilds(arr) {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(arr)); return true; }
    catch { return false; }
  }

  // Indexed data structures
  const nodesById = new Map();
  const mainNodes = [];
  const ascNodesByAsc = new Map();
  const sockets = [];
  const keystones = [];
  const neighbors = new Map(); // id -> Map(nbId -> edge)
  const edgesByAsc = new Map(); // '' for main, ascBaseId for ascendancies
  const classesById = new Map();

  for (const c of DATA.classes) classesById.set(c.id, c);

  for (const n of Object.values(DATA.nodes)) {
    nodesById.set(n.id, n);
    neighbors.set(n.id, new Map());
    if (n.asc) {
      if (!ascNodesByAsc.has(n.asc)) ascNodesByAsc.set(n.asc, []);
      ascNodesByAsc.get(n.asc).push(n);
    } else {
      mainNodes.push(n);
      if (n.k === 'socket') sockets.push(n);
      if (n.k === 'keystone') keystones.push(n);
    }
  }

  for (const e of DATA.edges) {
    const [aId, bId] = e;
    const a = nodesById.get(aId);
    const b = nodesById.get(bId);
    if (!a || !b) continue;
    neighbors.get(aId).set(bId, e);
    neighbors.get(bId).set(aId, e);
    const bucket = a.asc || '';
    if (!edgesByAsc.has(bucket)) edgesByAsc.set(bucket, []);
    edgesByAsc.get(bucket).push(e);
  }

  // Jewel coverage cache
  const visibleCoverageByNode = new Map(); // nodeId -> visible jewel sources
  const jewelRemoteNodes = new Set(); // Eligible nodes, including coverage from hidden jewels
  const entwinedKeystones = new Set(); // IDs of validated main-tree sources
  const perSourceStats = new Map(); // sourceId -> { notables, smalls, overlaps }
  let overlappingNotables = [];
  let coveredNotablesCount = 0;

  // Route BFS cache
  const mainRouteCache = new Map();
  let ascRouteCache = null;
  let hoverPlan = null;

  // Sprite images
  const sprites = { frame: null, active: null, disabled: null, groupBg: null, ready: false };

  function loadSprites() {
    const entries = [
      ['frame', SPRITE_URIS.frame],
      ['active', SPRITE_URIS.skills],
      ['disabled', SPRITE_URIS.skillsDisabled],
      ['groupBg', SPRITE_URIS.groupBg],
    ];
    let left = entries.length;
    for (const [key, uri] of entries) {
      if (!uri) { left--; continue; }
      const img = new Image();
      img.onload = () => {
        sprites[key] = img;
        if (--left <= 0) { sprites.ready = true; requestDraw(); }
      };
      img.onerror = () => {
        if (--left <= 0) { sprites.ready = true; requestDraw(); }
      };
      img.src = uri;
    }
    if (left <= 0) sprites.ready = true;
  }

  // Helpers for current class / ascendancy / overrides
  const getClass = () => classesById.get(state.classId) || DATA.classes[0];
  const getAsc = () => {
    const cls = getClass();
    return (cls.ascendancies || []).find((a) => a.id === state.ascId) || null;
  };
  const getActiveAscBaseId = () => getAsc()?.baseAscId || null;
  const isOracleNode = (node) => node.uc?.ascendancy === ORACLE;

  function isNodeUnlocked(node) {
    return !!node && (!isOracleNode(node) ||
      (state.ascId === ORACLE && state.allocated.has(UNSEEN_PATH)));
  }

  function primaryAttrOfClass(cls) {
    if (!cls) return 'str';
    if (cls.dex >= cls.str && cls.dex >= cls.int) return 'dex';
    if (cls.int >= cls.str && cls.int >= cls.dex) return 'int';
    return 'str';
  }

  function resolveNode(node) {
    if (!node) return null;
    if (node.id === ENTWINED_REALITIES) {
      return { ...node, sZh: ['已分配的基石天赋中等范围内的非基石天赋，无需连接到天赋树即可分配。'] };
    }
    const asc = getAsc();
    const cls = getClass();
    const ovId = (asc?.overridePairs && asc.overridePairs[node.id]) || (cls?.overridePairs && cls.overridePairs[node.id]);
    if (ovId && DATA.overrides[String(ovId)]) {
      const ov = DATA.overrides[String(ovId)];
      return { ...node, nEn: ov.nEn || node.nEn, nZh: ov.nZh || node.nZh, sEn: ov.sEn || node.sEn, sZh: ov.sZh || node.sZh, ic: ov.ic || node.ic };
    }
    return node;
  }

  function nodeDisplayNames(rawNode) {
    const n = resolveNode(rawNode);
    if (!n) return { primary: '', secondary: '' };
    if (n.k === 'socket') {
      const zh = (n.code ? n.code + ' ' : '') + (n.nZh || '珠宝插槽');
      const en = (n.code ? n.code + ' ' : '') + (n.nEn || 'Jewel Socket');
      return { primary: state.lang === 'en' ? en : zh, secondary: '' };
    }
    const zh = n.nZh || n.nEn || ('#' + n.id);
    const en = n.nEn || n.nZh || ('#' + n.id);
    return { primary: state.lang === 'en' ? en : zh, secondary: '' };
  }

  function nodeShortName(rawNode) {
    const n = resolveNode(rawNode);
    if (!n) return '';
    if (n.k === 'socket') return n.code || 'Socket';
    if (state.lang === 'en') return n.nEn || n.nZh || ('#' + n.id);
    return n.nZh || n.nEn || ('#' + n.id);
  }

  function modeLabel(modeKey) {
    const m = JEWEL_MODES[modeKey];
    if (!m) return modeKey;
    return state.lang === 'en' ? m.en : m.zh;
  }

  function effectiveRadii(modeKey) {
    const m = JEWEL_MODES[modeKey];
    if (!m) return { inner: 0, outer: 0, worldInner: 0, worldOuter: 0 };
    const boost = state.flags.baryanic && m.inner === 0 && modeKey !== 'from_nothing';
    const outer = boost ? Math.round(m.outer * 1.4) : m.outer;
    return {
      inner: m.inner,
      outer,
      worldInner: m.inner * JEWEL_WORLD_MULT,
      worldOuter: outer * JEWEL_WORLD_MULT,
    };
  }

  function isNodeInSource(sourceNode, targetNode, radii) {
    if (sourceNode.id === targetNode.id) return false;
    if (targetNode.asc || targetNode.k === 'class_start') return false;
    const d = Math.hypot(targetNode.x - sourceNode.x, targetNode.y - sourceNode.y);
    return d >= radii.worldInner - TOLERANCE && d <= radii.worldOuter + TOLERANCE;
  }

  // Recompute mechanical eligibility separately from displayed coverage.
  function recomputeCoverage() {
    visibleCoverageByNode.clear();
    jewelRemoteNodes.clear();
    perSourceStats.clear();

    const sources = [];
    for (const src of state.activeJewels.values()) {
      const sNode = nodesById.get(src.nodeId);
      if (!isNodeUnlocked(sNode)) continue;
      const radii = effectiveRadii(src.mode);
      perSourceStats.set(src.nodeId, { notables: 0, smalls: 0, overlaps: 0 });
      sources.push({ ...src, node: sNode, radii });
    }

    for (const n of mainNodes) {
      if (n.k === 'class_start' || !isNodeUnlocked(n)) continue;
      let list = null;
      for (const src of sources) {
        if (isNodeInSource(src.node, n, src.radii)) {
          if (src.mode === 'from_nothing' || JEWEL_MODES[src.mode].inner > 0) {
            jewelRemoteNodes.add(n.id);
          }
          if (!src.visible) continue;
          if (!list) list = [];
          list.push(src);
          const st = perSourceStats.get(src.nodeId);
          if (n.k === 'notable') st.notables++;
          else if (n.k === 'small') st.smalls++;
        }
      }
      if (list) visibleCoverageByNode.set(n.id, list);
    }

    overlappingNotables = [];
    coveredNotablesCount = 0;
    for (const [id, list] of visibleCoverageByNode.entries()) {
      const n = nodesById.get(id);
      if (n.k !== 'notable') continue;
      coveredNotablesCount++;
      if (list.length >= 2) {
        overlappingNotables.push({ node: n, sources: list });
        for (const src of list) perSourceStats.get(src.nodeId).overlaps++;
      }
    }
    overlappingNotables.sort((a, b) => b.sources.length - a.sources.length || nodeShortName(a.node).localeCompare(nodeShortName(b.node)));
  }

  // Allocation Engine (Main Tree + Remote Jewel Allocation + Ascendancy Tree)
  function allocations(mode) {
    return mode === 'shared' ? state.allocated : state.weaponSets[mode];
  }

  function hasWeaponSet3() {
    return state.ascId === 'Duelist1' && state.allocated.has(MANIFOLD_MASTER);
  }

  function isDimmedSet(mode) {
    return mode && mode !== 'shared' && state.mode !== 'shared' && mode !== state.mode;
  }

  function ownerOf(id) {
    if (state.allocated.has(id)) return 'shared';
    for (const mode of WEAPON_SETS) {
      if (state.weaponSets[mode].has(id)) return mode;
    }
    return null;
  }

  function effectiveStats(n) {
    if (!n.attr || !ownerOf(n.id)) return n;
    const attr = state.attrChoice.get(n.id) || primaryAttrOfClass(getClass());
    return { sZh: ['+5 ' + I18N.zh[attr]], sEn: ['+5 to ' + I18N.en[attr]] };
  }

  function supportsWeaponPoints(n) {
    return !n.asc && (n.k === 'small' || n.k === 'notable');
  }

  function clearAllocations() {
    state.allocated.clear();
    for (const mode of WEAPON_SETS) allocations(mode).clear();
    state.attrChoice.clear();
  }

  function canAllocateRemotely(node) {
    if (!isNodeUnlocked(node) || node.asc || node.k === 'class_start') return false;
    if (node.k !== 'keystone' && node.kir?.some(id => entwinedKeystones.has(id))) return true;
    return jewelRemoteNodes.has(node.id);
  }

  function reconcileAllocation() {
    mainRouteCache.clear();
    ascRouteCache = null;
    // Only connected ascendancy passives may unlock tree nodes or weapon sets.
    const asc = getAsc();
    const ascConnected = new Set();
    if (asc && asc.startNodeId) {
      const aq = [asc.startNodeId];
      ascConnected.add(asc.startNodeId);
      for (let i = 0; i < aq.length; i++) {
        const cur = aq[i];
        for (const nbId of neighbors.get(cur).keys()) {
          const nb = nodesById.get(nbId);
          if (!nb || nb.asc !== asc.baseAscId) continue;
          if (!state.allocated.has(nbId) || ascConnected.has(nbId)) continue;
          ascConnected.add(nbId);
          aq.push(nbId);
        }
      }
    }

    for (const id of state.allocated.keys()) {
      const n = nodesById.get(id);
      if (!n || n.k === 'asc_start' || (n.asc && !ascConnected.has(id))) state.allocated.delete(id);
      else if (n.asc) state.allocated.set(id, 'asc');
    }

    if (!hasWeaponSet3()) {
      state.weaponSets.w3.clear();
      if (state.mode === 'w3') state.mode = 'shared';
      if (state.statsSet === 'w3') state.statsSet = 'w1';
    }
    syncModeButtons();

    recomputeCoverage();
    entwinedKeystones.clear();
    const entwined = asc?.id === ORACLE && state.allocated.has(ENTWINED_REALITIES);
    const connected = new Set();
    const queue = [];
    function connect(id) {
      const n = nodesById.get(id);
      if (!state.allocated.has(id) || connected.has(id) || !isNodeUnlocked(n) || n.asc || n.k === 'class_start') return;
      connected.add(id);
      queue.push(id);
    }
    for (const id of getClass().entryIds) connect(id);
    for (let i = 0; i < queue.length; i++) {
      for (const id of neighbors.get(queue[i]).keys()) connect(id);
    }

    // Remote points do not extend the connected path. A jewel-allocated keystone
    // can, however, enable Entwined Realities for another allocated passive.
    for (const id of connected) {
      state.allocated.set(id, 'connected');
      if (entwined && nodesById.get(id).k === 'keystone') entwinedKeystones.add(id);
    }
    const pending = new Set();
    for (const id of state.allocated.keys()) {
      if (!nodesById.get(id).asc && !connected.has(id)) pending.add(id);
    }
    let addedSource;
    do {
      addedSource = false;
      for (const id of pending) {
        const n = nodesById.get(id);
        if (!canAllocateRemotely(n)) continue;
        state.allocated.set(id, 'remote');
        pending.delete(id);
        if (entwined && n.k === 'keystone') {
          entwinedKeystones.add(id);
          addedSource = true;
        }
      }
    } while (addedSource && pending.size);
    for (const id of pending) state.allocated.delete(id);

    // All remote sources are shared. Once they are stable, each set can be
    // reconciled independently, starting exclusively from the shared trunk or an entry.
    for (const mode of WEAPON_SETS) {
      const points = allocations(mode);
      const reached = new Set();
      const frontier = [];
      function reach(id) {
        if (!points.has(id) || reached.has(id)) return;
        reached.add(id);
        frontier.push(id);
      }
      for (const id of points.keys()) {
        const n = nodesById.get(id);
        if (ownerOf(id) !== mode || !isNodeUnlocked(n) || !supportsWeaponPoints(n)) points.delete(id);
      }
      for (const id of getClass().entryIds) reach(id);
      for (const id of connected) {
        for (const nbId of neighbors.get(id).keys()) reach(nbId);
      }
      for (let i = 0; i < frontier.length; i++) {
        for (const id of neighbors.get(frontier[i]).keys()) reach(id);
      }
      for (const id of points.keys()) {
        if (reached.has(id)) points.set(id, 'connected');
        else if (canAllocateRemotely(nodesById.get(id))) points.set(id, 'remote');
        else points.delete(id);
      }
      // Older saves may contain over-budget Set I/II plans. Set III has always had a limit.
      if (mode === 'w3' && points.size) {
        const { weaponMax } = pointTotals();
        if (points.size > weaponMax) {
          // Keep connected parents before children, then independently valid remote points.
          const remoteIds = [...points.keys()].filter(id => !reached.has(id));
          for (const id of frontier.concat(remoteIds).slice(weaponMax)) points.delete(id);
        }
      }
    }
    for (const id of state.attrChoice.keys()) {
      if (!ownerOf(id)) state.attrChoice.delete(id);
    }
    const canKeepInteraction = (id) => {
      const n = nodesById.get(id);
      return !pending.has(id) && isNodeUnlocked(n) && (!n.asc || n.asc === asc?.baseAscId);
    };
    if (state.selectedPopoverId && !canKeepInteraction(state.selectedPopoverId)) closePopover();
    if (state.highlightedOverlapId && !overlappingNotables.some(x => x.node.id === state.highlightedOverlapId)) {
      state.highlightedOverlapId = null;
    }
    if (state.hoveredId && !canKeepInteraction(state.hoveredId)) {
      state.hoveredId = null;
      canvas.classList.remove('pointer');
      hideTooltip();
    }
    hoverPlan = state.hoveredId ? planAllocation(state.hoveredId) : null;
    if (hoverPlan && !tooltipEl.hidden) showTooltip(nodesById.get(state.hoveredId), hoverX, hoverY);
    if (state.searchQuery) runSearch(state.searchQuery, true);
  }

  function buildMainRoutes(mode, promoteFrom) {
    const points = allocations(mode);
    const routes = new Map();
    const levels = [[]];
    const enqueue = (id, parent, cost) => {
      if (routes.has(id)) return;
      routes.set(id, { parent, cost });
      (levels[cost] ||= []).push(id);
    };
    for (const [id, kind] of state.allocated.entries()) {
      if (kind === 'connected') enqueue(id, null, 0);
    }
    if (mode !== 'shared') {
      for (const [id, kind] of points) {
        if (kind === 'connected') enqueue(id, null, 0);
      }
    }
    function canTraverse(id) {
      const n = nodesById.get(id);
      if (!isNodeUnlocked(n) || n.asc || n.k === 'class_start') return false;
      const owner = ownerOf(id);
      if (promoteFrom) return owner === promoteFrom || owner === 'shared';
      if (mode === 'shared') return true;
      // Connected shared nodes (including sockets/keystones) are already roots.
      return supportsWeaponPoints(n) && (!owner || owner === mode);
    }
    const cls = getClass();
    for (const id of cls?.entryIds || []) {
      if (canTraverse(id)) enqueue(id, null, points.has(id) ? 0 : 1);
    }
    for (let cost = 0; cost < levels.length; cost++) {
      const lvl = levels[cost];
      if (!lvl) continue;
      for (let i = 0; i < lvl.length; i++) {
        const cur = lvl[i];
        for (const nbId of neighbors.get(cur).keys()) {
          if (routes.has(nbId) || !canTraverse(nbId)) continue;
          enqueue(nbId, cur, cost + (points.has(nbId) ? 0 : 1));
        }
      }
    }
    return routes;
  }

  function buildAscRoutes() {
    const routes = new Map();
    const asc = getAsc();
    if (!asc || !asc.startNodeId) return routes;
    const levels = [[]];
    const enqueue = (id, parent, cost) => {
      if (routes.has(id)) return;
      routes.set(id, { parent, cost });
      (levels[cost] ||= []).push(id);
    };
    enqueue(asc.startNodeId, null, 0);
    for (const [id, kind] of state.allocated.entries()) {
      if (kind === 'asc') enqueue(id, null, 0);
    }
    for (let cost = 0; cost < levels.length; cost++) {
      const lvl = levels[cost];
      if (!lvl) continue;
      for (let i = 0; i < lvl.length; i++) {
        const cur = lvl[i];
        for (const nbId of neighbors.get(cur).keys()) {
          const nb = nodesById.get(nbId);
          if (!isNodeUnlocked(nb) || nb.asc !== asc.baseAscId || nb.k === 'asc_start') continue;
          const stepCost = (state.allocated.has(nbId) || nb.free) ? 0 : 1;
          enqueue(nbId, cur, cost + stepCost);
        }
      }
    }
    return routes;
  }

  function planAllocation(id) {
    const node = nodesById.get(id);
    if (!isNodeUnlocked(node) || node.k === 'class_start' || node.k === 'asc_start') return { kind: 'none', cost: 0 };
    if (node.asc) {
      const asc = getAsc();
      if (!asc || node.asc !== asc.baseAscId) return { kind: 'unreachable', cost: 0, isAsc: true };
      if (state.allocated.has(id)) return { kind: 'allocated', isAsc: true };
      const routes = ascRouteCache ||= buildAscRoutes();
      const r = routes.get(id);
      if (!r) return { kind: 'unreachable', cost: 0, isAsc: true };
      const path = [];
      for (let cur = id; cur !== null; cur = routes.get(cur).parent) {
        if (cur !== asc.startNodeId) path.push(cur);
      }
      return { kind: 'asc', cost: r.cost, path: path.reverse(), isAsc: true };
    }

    const mode = state.mode;
    const owner = ownerOf(id);
    if (mode !== 'shared' && !supportsWeaponPoints(node)) return { kind: 'sharedOnly' };
    if (owner === mode) return { kind: 'allocated' };
    if (owner && mode !== 'shared') return { kind: 'otherMode', owner };

    // A shared-mode click on a set node promotes its existing branch.
    const promoteFrom = owner;
    if (promoteFrom && allocations(owner).get(id) === 'remote') {
      return { kind: 'remote', cost: 1, path: [id], promoteFrom };
    }
    const key = promoteFrom ? 'promote-' + promoteFrom : mode;
    if (!mainRouteCache.has(key)) mainRouteCache.set(key, buildMainRoutes(mode, promoteFrom));
    const routes = mainRouteCache.get(key);
    const r = routes.get(id);
    const remote = !promoteFrom && r?.cost !== 1 && canAllocateRemotely(node);
    if (mode !== 'shared' && hasWeaponSet3() && (remote || r)) {
      const { weaponMax } = pointTotals();
      if (allocations(mode).size + (remote ? 1 : r.cost) > weaponMax) {
        return { kind: 'weaponLimit', weaponMax };
      }
    }
    if (remote) {
      return { kind: 'remote', cost: 1, path: [id], isAsc: false };
    }
    if (!r) return { kind: 'unreachable', cost: 0, isAsc: false };
    const path = [];
    for (let cur = id; cur !== null; cur = routes.get(cur).parent) path.push(cur);
    return { kind: 'connected', cost: r.cost, path: path.reverse(), promoteFrom };
  }

  function toggleAllocation(id) {
    const plan = planAllocation(id);
    const points = allocations(plan.isAsc ? 'shared' : state.mode);
    if (plan.kind === 'allocated') {
      points.delete(id);
    } else if (plan.path) {
      const defAttr = primaryAttrOfClass(getClass());
      for (const step of plan.path) {
        if (points.has(step) || (state.mode !== 'shared' && state.allocated.has(step))) continue;
        const owner = ownerOf(step);
        if (owner) allocations(owner).delete(step);
        points.set(step, plan.kind);
        if (nodesById.get(step)?.attr && !state.attrChoice.has(step)) state.attrChoice.set(step, defAttr);
      }
    } else return;
    reconcileAllocation();
    onStateChanged();
  }

  function cycleAttribute(id) {
    const n = nodesById.get(id);
    if (!n?.attr || !ownerOf(id)) return;
    const order = ['str', 'dex', 'int'];
    const cur = state.attrChoice.get(id) || primaryAttrOfClass(getClass());
    state.attrChoice.set(id, order[(order.indexOf(cur) + 1) % 3]);
    onStateChanged();
    if (state.hoveredId === id && !tooltipEl.hidden) showTooltip(n, hoverX, hoverY);
  }

  // Jewel actions
  function setJewelMode(nodeId, mode) {
    const existing = state.activeJewels.get(nodeId);
    const pref = state.savedPrefs.get(nodeId);
    let color;
    if (mode === 'from_nothing') {
      color = GOLD;
    } else {
      color = existing?.color || pref?.color || PALETTE[state.nextColorIdx++ % PALETTE.length];
    }
    state.activeJewels.set(nodeId, { nodeId, mode, color, visible: true });
    state.savedPrefs.set(nodeId, { mode, color });
    reconcileAllocation();
    onStateChanged();
  }

  function setJewelColor(nodeId, color) {
    const existing = state.activeJewels.get(nodeId);
    if (existing) existing.color = color;
    const pref = state.savedPrefs.get(nodeId) || {};
    state.savedPrefs.set(nodeId, { ...pref, color });
    recomputeCoverage();
    onStateChanged();
  }

  function toggleJewelVisible(nodeId) {
    const existing = state.activeJewels.get(nodeId);
    if (!existing) return;
    existing.visible = !existing.visible;
    recomputeCoverage();
    if (state.highlightedOverlapId && !overlappingNotables.some(x => x.node.id === state.highlightedOverlapId)) {
      state.highlightedOverlapId = null;
    }
    if (state.hoveredId && !tooltipEl.hidden) {
      showTooltip(nodesById.get(state.hoveredId), hoverX, hoverY);
    }
    onStateChanged();
  }

  function removeJewel(nodeId) {
    if (!state.activeJewels.has(nodeId)) return;
    state.activeJewels.delete(nodeId);
    reconcileAllocation();
    onStateChanged();
  }

  // Camera & Canvas 2D Engine
  const canvas = document.getElementById('tree-canvas');
  const ctx = canvas.getContext('2d');
  const camera = { x: 0, y: 0, scale: 0.035, w: 1280, h: 720, dpr: 1 };
  let drawRaf = 0;
  let camAnim = null;
  let drag = null;

  const worldToScreen = (wx, wy) => ({
    x: camera.w / 2 + (wx - camera.x) * camera.scale,
    y: camera.h / 2 + (wy - camera.y) * camera.scale,
  });
  const screenToWorld = (sx, sy) => ({
    x: camera.x + (sx - camera.w / 2) / camera.scale,
    y: camera.y + (sy - camera.h / 2) / camera.scale,
  });

  function requestDraw() {
    if (!drawRaf) drawRaf = requestAnimationFrame(render);
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    camera.w = rect.width || window.innerWidth;
    camera.h = rect.height || window.innerHeight;
    camera.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(camera.w * camera.dpr);
    canvas.height = Math.round(camera.h * camera.dpr);
    requestDraw();
  }

  function animateCameraTo(tx, ty, tScale, ms = 360) {
    const sx = camera.x, sy = camera.y, ss = camera.scale;
    const t0 = performance.now();
    camAnim = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      camera.x = sx + (tx - sx) * e;
      camera.y = sy + (ty - sy) * e;
      camera.scale = ss + (tScale - ss) * e;
      updateZoomLabel();
      if (state.selectedPopoverId) positionPopover();
      if (p < 1) requestDraw();
      else camAnim = null;
    };
    requestDraw();
  }

  function syncLeftPanelTop() {
    const hud = document.getElementById('map-hud');
    const lp = document.getElementById('left-panel');
    if (!hud || !lp) return;
    const topPx = Math.round(hud.getBoundingClientRect().bottom + 10);
    lp.style.top = topPx + 'px';
    lp.style.maxHeight = `calc(100vh - ${topPx + 60}px)`;
  }

  function layoutOffsets() {
    const lp = document.getElementById('left-panel');
    const padLeft = (lp && !lp.classList.contains('collapsed')) ? (lp.getBoundingClientRect().width + 20) : 52;
    const padRight = document.body.classList.contains('sidebar-collapsed') ? 52 : 312;
    const hudH = (document.getElementById('map-hud')?.getBoundingClientRect().height || 76) + 18;
    return { padLeft, padRight, hudH };
  }

  function fitMainTree(animate = false) {
    state.viewingAsc = false;
    updateJumpAscBtn();
    syncLeftPanelTop();
    const b = DATA.bounds;
    const bw = b.maxX - b.minX;
    const bh = b.maxY - b.minY;
    const { padLeft, padRight, hudH } = layoutOffsets();
    const availW = Math.max(360, camera.w - padLeft - padRight - 24);
    const availH = Math.max(300, camera.h - hudH - 28);
    const sc = Math.min(availW / bw, availH / bh) * 0.96;
    const cx = (b.minX + b.maxX) / 2 + ((padRight - padLeft) / 2) / sc;
    const cy = (b.minY + b.maxY) / 2 - (hudH / 2) / sc;
    if (animate) animateCameraTo(cx, cy, sc);
    else { camera.x = cx; camera.y = cy; camera.scale = sc; updateZoomLabel(); requestDraw(); }
  }

  function focusAscendancy() {
    const asc = getAsc();
    if (!asc) return;
    state.viewingAsc = true;
    updateJumpAscBtn();
    syncLeftPanelTop();
    const { padLeft, padRight, hudH } = layoutOffsets();
    const availW = Math.max(360, camera.w - padLeft - padRight - 36);
    const availH = Math.max(300, camera.h - (hudH + 28) - 36);
    const sc = Math.min(0.22, Math.max(0.08, Math.min(availW / (asc.radius * 2.25), availH / (asc.radius * 2.35))));
    animateCameraTo(asc.cx + ((padRight - padLeft) / 2) / sc, asc.cy - ((hudH + 24) / 2) / sc, sc);
  }

  function panToNode(node, targetScale) {
    if (!node) return;
    const sc = targetScale || Math.max(camera.scale, 0.11);
    const { padLeft, padRight } = layoutOffsets();
    animateCameraTo(node.x + ((padRight - padLeft) / 2) / sc, node.y, sc);
  }

  function updateZoomLabel() {
    const pct = Math.round((camera.scale / 0.042) * 100);
    document.getElementById('zoom-level').textContent = pct + '%';
  }

  // Drawing helpers
  function nodeWorldRadius(n) {
    if (n.k === 'keystone') return 112;
    if (n.k === 'notable') return 82;
    if (n.k === 'socket') return 84;
    if (n.k === 'asc_start') return 94;
    if (n.k === 'class_start') return 110;
    return 52;
  }

  function traceEdge(e, pen = ctx) {
    const a = nodesById.get(e[0]);
    const b = nodesById.get(e[1]);
    if (!a || !b) return;
    if (e[2] && e[2] !== 0) {
      const ox = e[3], oy = e[4];
      const r = Math.hypot(a.x - ox, a.y - oy);
      const ang1 = Math.atan2(a.y - oy, a.x - ox);
      const ang2 = Math.atan2(b.y - oy, b.x - ox);
      let diff = ((ang2 - ang1 + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      pen.moveTo(a.x, a.y);
      pen.arc(ox, oy, r, ang1, ang1 + diff, diff < 0);
    } else {
      pen.moveTo(a.x, a.y);
      pen.lineTo(b.x, b.y);
    }
  }

  function drawSpriteFrame(img, rect, wx, wy, worldW, worldH) {
    if (!img || !rect) return false;
    ctx.drawImage(img, rect[0], rect[1], rect[2], rect[3], wx - worldW / 2, wy - worldH / 2, worldW, worldH);
    return true;
  }

  function getFrameKey(n, isAlloc, canAlloc) {
    if (isOracleNode(n) && (n.k === 'small' || n.k === 'notable')) {
      const base = n.k === 'notable' ? 'frame:OracleFrameNotable' : 'frame:OracleFrame';
      return base + (isAlloc ? 'Allocated' : canAlloc ? 'CanAllocate' : 'Unallocated');
    }
    if (n.k === 'keystone') {
      return isAlloc ? 'frame:KeystoneFrameAllocated' : canAlloc ? 'frame:KeystoneFrameCanAllocate' : 'frame:KeystoneFrameUnallocated';
    }
    if (n.k === 'socket') {
      return isAlloc ? 'frame:JewelFrameAllocated' : canAlloc ? 'frame:JewelFrameCanAllocate' : 'frame:JewelFrameUnallocated';
    }
    if (n.k === 'asc_start') return 'frame:AscendancyStartNode';
    if (n.asc) {
      if (n.k === 'notable') return isAlloc ? 'frame:AscendancyFrameNotableAllocated' : canAlloc ? 'frame:AscendancyFrameNotableCanAllocate' : 'frame:AscendancyFrameNotableUnallocated';
      return isAlloc ? 'frame:AscendancyFrameNormalAllocated' : canAlloc ? 'frame:AscendancyFrameNormalCanAllocate' : 'frame:AscendancyFrameNormalUnallocated';
    }
    if (n.k === 'notable') {
      if (n.anoint) return isAlloc ? 'frame:BlightedNotableFrameAllocated' : canAlloc ? 'frame:BlightedNotableFrameCanAllocate' : 'frame:BlightedNotableFrameUnallocated';
      return isAlloc ? 'frame:NotableFrameAllocated' : canAlloc ? 'frame:NotableFrameCanAllocate' : 'frame:NotableFrameUnallocated';
    }
    return isAlloc ? 'frame:PSSkillFrameActive' : canAlloc ? 'frame:PSSkillFrameHighlighted' : 'frame:PSSkillFrame';
  }

  function getIconRect(n, isAlloc) {
    const map = isAlloc ? DATA.sprites.activeIcons : DATA.sprites.disabledIcons;
    if (!n.ic) return null;
    if (n.k === 'small' && map['normal:' + n.ic]) return map['normal:' + n.ic];
    if (n.k === 'notable' && map['notable:' + n.ic]) return map['notable:' + n.ic];
    return map[n.ic] || null;
  }

  function render(now) {
    drawRaf = 0;
    if (camAnim) camAnim(now || performance.now());

    ctx.setTransform(camera.dpr, 0, 0, camera.dpr, 0, 0);
    ctx.fillStyle = '#090c10';
    ctx.fillRect(0, 0, camera.w, camera.h);

    // Subtle radial vignette backdrop
    const bgGrad = ctx.createRadialGradient(camera.w * 0.5, camera.h * 0.5, 80, camera.w * 0.5, camera.h * 0.5, Math.max(camera.w, camera.h) * 0.72);
    bgGrad.addColorStop(0, '#0f141c');
    bgGrad.addColorStop(1, '#07090d');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, camera.w, camera.h);

    ctx.save();
    ctx.translate(camera.w / 2, camera.h / 2);
    ctx.scale(camera.scale, camera.scale);
    ctx.translate(-camera.x, -camera.y);

    const viewHalfW = (camera.w / 2) / camera.scale + 400;
    const viewHalfH = (camera.h / 2) / camera.scale + 400;
    const minVX = camera.x - viewHalfW, maxVX = camera.x + viewHalfW;
    const minVY = camera.y - viewHalfH, maxVY = camera.y + viewHalfH;
    const inView = (x, y, pad = 200) => x >= minVX - pad && x <= maxVX + pad && y >= minVY - pad && y <= maxVY + pad;

    const cls = getClass();
    const asc = getAsc();
    const ascBaseId = asc?.baseAscId || null;

    // 1. Center class wheel & sector subtle guides
    if (inView(0, 0, 2200)) {
      const bgRect = DATA.sprites.groupBg?.['startNode:MainCircle'];
      if (sprites.groupBg && bgRect) {
        ctx.save();
        ctx.globalAlpha = 0.58;
        drawSpriteFrame(sprites.groupBg, bgRect, 0, 0, 3150, 3150);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 1480, 0, Math.PI * 2);
        ctx.strokeStyle = '#25303d';
        ctx.lineWidth = 36;
        ctx.stroke();
      }
      // Subtle 6-sector radial hairlines
      ctx.save();
      ctx.strokeStyle = 'rgba(130, 152, 178, 0.08)';
      ctx.lineWidth = 18;
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 1650, Math.sin(ang) * 1650);
        ctx.lineTo(Math.cos(ang) * 12400, Math.sin(ang) * 12400);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Active Ascendancy backdrop medallion
    if (asc && inView(asc.cx, asc.cy, asc.radius + 300)) {
      ctx.save();
      const g = ctx.createRadialGradient(asc.cx, asc.cy, 80, asc.cx, asc.cy, asc.radius);
      g.addColorStop(0, 'rgba(34, 28, 20, 0.92)');
      g.addColorStop(0.84, 'rgba(18, 22, 30, 0.88)');
      g.addColorStop(1, 'rgba(12, 16, 22, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(asc.cx, asc.cy, asc.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(242, 193, 78, 0.34)';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(asc.cx, asc.cy, asc.radius - 110, 0, Math.PI * 2);
      ctx.stroke();

      // Ascendancy crest title
      ctx.fillStyle = 'rgba(242, 193, 78, 0.88)';
      ctx.font = '700 185px system-ui, "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const title = state.lang === 'en' ? asc.nameEn : asc.nameZh;
      ctx.fillText(title, asc.cx, asc.cy - asc.radius + 70);
      ctx.restore();
    }

    // 3. Draw Edges (unallocated, then allocated, then hover preview)
    const mainEdges = edgesByAsc.get('') || [];
    const ascEdges = ascBaseId ? (edgesByAsc.get(ascBaseId) || []) : [];

    // 3a. Unallocated edges
    const oracleEdges = [];
    ctx.beginPath();
    for (const e of mainEdges) {
      const a = nodesById.get(e[0]), b = nodesById.get(e[1]);
      if (!inView(a.x, a.y, 1200) && !inView(b.x, b.y, 1200)) continue;
      if (!isNodeUnlocked(a) || !isNodeUnlocked(b)) continue;
      if (a.k === 'class_start' || b.k === 'class_start') continue;
      if (isOracleNode(a) || isOracleNode(b)) oracleEdges.push(e);
      else traceEdge(e);
    }
    for (const e of ascEdges) {
      const a = nodesById.get(e[0]), b = nodesById.get(e[1]);
      if (!isNodeUnlocked(a) || !isNodeUnlocked(b)) continue;
      if (!inView(a.x, a.y, 1200) && !inView(b.x, b.y, 1200)) continue;
      traceEdge(e);
    }
    ctx.strokeStyle = '#2d3745';
    ctx.lineWidth = Math.max(9, 0.9 / camera.scale);
    ctx.lineCap = 'round';
    ctx.stroke();
    if (oracleEdges.length) {
      ctx.beginPath();
      for (const e of oracleEdges) traceEdge(e);
      ctx.strokeStyle = '#6e6596';
      ctx.stroke();
    }

    // 3b. Entry lines from active class start to entryIds
    const activeEdges = { shared: new Path2D(), w1: new Path2D(), w2: new Path2D(), w3: new Path2D() };
    if (cls) {
      ctx.beginPath();
      for (const eid of cls.entryIds) {
        const en = nodesById.get(eid);
        if (!isNodeUnlocked(en)) continue;
        ctx.moveTo(cls.startX, cls.startY);
        ctx.lineTo(en.x, en.y);
      }
      ctx.strokeStyle = 'rgba(242, 193, 78, 0.45)';
      ctx.lineWidth = Math.max(10, 1.15 / camera.scale);
      ctx.stroke();

      // Allocated entry lines brighter
      for (const eid of cls.entryIds) {
        const owner = ownerOf(eid);
        if (!owner) continue;
        const en = nodesById.get(eid);
        if (!isNodeUnlocked(en)) continue;
        activeEdges[owner].moveTo(cls.startX, cls.startY);
        activeEdges[owner].lineTo(en.x, en.y);
      }
    }

    // 3c. Allocated edges
    const edgeOwner = (id) => asc && id === asc.startNodeId ? 'shared' : ownerOf(id);
    const drawAllocEdges = (list) => {
      for (const e of list) {
        const aId = e[0], bId = e[1];
        const a = nodesById.get(aId), b = nodesById.get(bId);
        if (!isNodeUnlocked(a) || !isNodeUnlocked(b)) continue;
        if (a.k === 'class_start' || b.k === 'class_start') continue;
        const aMode = edgeOwner(aId), bMode = edgeOwner(bId);
        if (!aMode || !bMode) continue;
        if (aMode !== bMode && aMode !== 'shared' && bMode !== 'shared') continue;
        if (allocations(aMode).get(aId) === 'remote' || allocations(bMode).get(bId) === 'remote') continue;
        traceEdge(e, activeEdges[aMode === 'shared' ? bMode : aMode]);
      }
    };
    drawAllocEdges(mainEdges);
    drawAllocEdges(ascEdges);
    const drawOrder = state.mode === 'shared'
      ? ['shared', ...WEAPON_SETS]
      : [...WEAPON_SETS.filter(isDimmedSet), 'shared', state.mode];
    for (const mode of drawOrder) {
      const dim = isDimmedSet(mode);
      ctx.lineWidth = dim ? Math.max(9, 1.1 / camera.scale) : Math.max(13, 1.55 / camera.scale);
      ctx.strokeStyle = dim ? hexAlpha(MODE_COLORS[mode], 0.28) : MODE_COLORS[mode];
      ctx.stroke(activeEdges[mode]);
    }

    // 3d. Hover path preview
    if (hoverPlan && hoverPlan.path && hoverPlan.path.length > 0 && (hoverPlan.kind === 'connected' || hoverPlan.kind === 'asc')) {
      ctx.save();
      ctx.beginPath();
      const path = hoverPlan.path;
      for (let i = 0; i < path.length; i++) {
        const cur = path[i];
        const prev = i === 0 ? null : path[i - 1];
        if (prev) {
          const edge = neighbors.get(cur)?.get(prev);
          if (edge) traceEdge(edge);
        } else if (hoverPlan.kind === 'connected' && cls && cls.entryIds.includes(cur)) {
          const n = nodesById.get(cur);
          ctx.moveTo(cls.startX, cls.startY);
          ctx.lineTo(n.x, n.y);
        } else if (hoverPlan.kind === 'asc' && asc) {
          const edge = neighbors.get(cur)?.get(asc.startNodeId);
          if (edge) traceEdge(edge);
        }
      }
      ctx.strokeStyle = hexAlpha(MODE_COLORS[state.mode], 0.8);
      ctx.lineWidth = Math.max(12, 1.4 / camera.scale);
      ctx.setLineDash([42, 34]);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Jewel & From Nothing Radius Circles (below node icons so nodes remain ultra crisp)
    for (const src of state.activeJewels.values()) {
      if (!src.visible) continue;
      const sn = nodesById.get(src.nodeId);
      if (!isNodeUnlocked(sn)) continue;
      const { worldInner, worldOuter } = effectiveRadii(src.mode);
      if (!inView(sn.x, sn.y, worldOuter + 200)) continue;

      ctx.save();
      if (worldInner > 0) {
        // Controlled Metamorphosis Annular Ring (even-odd fill)
        ctx.beginPath();
        ctx.arc(sn.x, sn.y, worldOuter, 0, Math.PI * 2, false);
        ctx.arc(sn.x, sn.y, worldInner, 0, Math.PI * 2, true);
        ctx.fillStyle = hexAlpha(src.color, 0.06);
        ctx.fill('evenodd');

        ctx.beginPath();
        ctx.arc(sn.x, sn.y, worldOuter, 0, Math.PI * 2);
        ctx.strokeStyle = src.color;
        ctx.lineWidth = Math.max(10, 1.35 / camera.scale);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sn.x, sn.y, worldInner, 0, Math.PI * 2);
        ctx.strokeStyle = hexAlpha(src.color, 0.8);
        ctx.lineWidth = Math.max(8, 1.0 / camera.scale);
        ctx.setLineDash([54, 42]);
        ctx.stroke();
      } else {
        // Circular Jewel or From Nothing
        ctx.beginPath();
        ctx.arc(sn.x, sn.y, worldOuter, 0, Math.PI * 2);
        ctx.fillStyle = hexAlpha(src.color, 0.05);
        ctx.fill();
        ctx.strokeStyle = src.color;
        ctx.lineWidth = Math.max(10, 1.35 / camera.scale);
        if (src.mode === 'from_nothing') ctx.setLineDash([70, 52]);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const id of entwinedKeystones) {
      const sn = nodesById.get(id);
      if (!inView(sn.x, sn.y, ENTWINED_RADIUS)) continue;
      ctx.beginPath();
      ctx.arc(sn.x, sn.y, ENTWINED_RADIUS, 0, Math.PI * 2);
      ctx.strokeStyle = ENTWINED_COLOR;
      ctx.lineWidth = 1 / camera.scale;
      ctx.stroke();
    }

    // 5. Render Nodes (Main Tree + Active Ascendancy)
    const detailed = camera.scale >= 0.028;
    const searchSet = state.searchMatches.length ? new Set(state.searchMatches) : null;
    const renderNodeList = (list, deferSet) => {
      for (const rawNode of list) {
        if (deferSet?.has(rawNode.id)) continue;
        if (rawNode.k === 'class_start' || !isNodeUnlocked(rawNode)) continue;
        if (!inView(rawNode.x, rawNode.y, 260)) continue;
        const n = resolveNode(rawNode);
        const owner = ownerOf(n.id);
        const allocKind = owner && allocations(owner).get(n.id);
        const allocColor = MODE_COLORS[owner || 'shared'];
        const isAlloc = !!allocKind || (asc && n.id === asc.startNodeId);
        const dimmed = isDimmedSet(owner);
        const isHover = state.hoveredId === n.id;
        const r = nodeWorldRadius(n);
        const showFrame = detailed || isOracleNode(n);

        // Quick check if adjacent to allocated (canAllocate visual highlight)
        let canAlloc = false;
        if (!isAlloc && showFrame) {
          if (n.asc) {
            for (const nbId of neighbors.get(n.id).keys()) {
              if (state.allocated.has(nbId) || (asc && nbId === asc.startNodeId)) { canAlloc = true; break; }
            }
          } else if (state.mode === 'shared' || supportsWeaponPoints(n)) {
            if (cls?.entryIds.includes(n.id) || canAllocateRemotely(n)) canAlloc = true;
            else {
              for (const nbId of neighbors.get(n.id).keys()) {
                if (state.allocated.get(nbId) === 'connected' || allocations(state.mode).get(nbId) === 'connected') { canAlloc = true; break; }
              }
            }
          }
        }

        // Draw Node Icon + Frame
        if (showFrame && sprites.ready) {
          const lit = isAlloc && !dimmed;
          const iconImg = lit ? sprites.active : sprites.disabled;
          const iconRect = getIconRect(n, lit);
          const frameKey = getFrameKey(n, lit, canAlloc);
          const frameRect = DATA.sprites.frame[frameKey];

          // Dark backing circle
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * 0.94, 0, Math.PI * 2);
          ctx.fillStyle = lit ? '#1d1810' : '#0f141b';
          ctx.fill();

          if (dimmed) { ctx.save(); ctx.globalAlpha = 0.45; }
          if (iconImg && iconRect && n.k !== 'socket') {
            ctx.save();
            ctx.beginPath();
            ctx.arc(n.x, n.y, r * 0.78, 0, Math.PI * 2);
            ctx.clip();
            drawSpriteFrame(iconImg, iconRect, n.x, n.y, r * 1.62, r * 1.62);
            ctx.restore();
          }

          if (sprites.frame && frameRect) {
            // GGG sprite scale is 0.5 => 2 world units per sprite px, slightly sleeker framing
            const fw = frameRect[2] * 1.92;
            const fh = frameRect[3] * 1.92;
            drawSpriteFrame(sprites.frame, frameRect, n.x, n.y, fw, fh);
          } else {
            ctx.beginPath();
            ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
            ctx.strokeStyle = isAlloc ? allocColor : '#465466';
            ctx.lineWidth = 8;
            ctx.stroke();
          }
          if (dimmed) ctx.restore();
        } else {
          // Fast crisp LOD when zoomed far out
          const lodCol = dimmed ? hexAlpha(allocColor, 0.3) : allocColor;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * (n.k === 'small' ? 0.78 : 0.92), 0, Math.PI * 2);
          ctx.fillStyle = isAlloc
            ? lodCol
            : n.k === 'keystone' ? '#8c6b2e'
            : n.k === 'socket' ? '#173644'
            : n.k === 'notable' ? '#2c3747'
            : '#1b232e';
          ctx.fill();
          if (n.k !== 'small' || isAlloc) {
            ctx.strokeStyle = isAlloc ? lodCol : n.k === 'socket' ? CYAN : n.k === 'keystone' ? '#d9a745' : '#536275';
            ctx.lineWidth = n.k === 'small' ? 7 : 10;
            ctx.stroke();
          }
        }

        if (owner && owner !== 'shared') {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * 1.04, 0, Math.PI * 2);
          ctx.strokeStyle = dimmed ? hexAlpha(allocColor, 0.32) : allocColor;
          ctx.lineWidth = dimmed ? Math.max(5, 0.85 / camera.scale) : Math.max(6, 1 / camera.scale);
          ctx.stroke();
        }

        // Generic Attribute allocated tint & badge (STR/DEX/INT)
        if (n.attr && isAlloc) {
          const ac = state.attrChoice.get(n.id) || primaryAttrOfClass(cls);
          const col = ac === 'str' ? '#e66a5c' : ac === 'dex' ? '#5cd68d' : '#69a8ff';
          if (owner === 'shared') {
            ctx.beginPath();
            ctx.arc(n.x, n.y, r * 1.03, 0, Math.PI * 2);
            ctx.strokeStyle = col;
            ctx.lineWidth = Math.max(7, 1.05 / camera.scale);
            ctx.stroke();
          }
          if (camera.scale >= 0.048) {
            ctx.fillStyle = dimmed ? hexAlpha(col, 0.4) : col;
            ctx.font = '700 42px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const lbl = state.lang === 'en' ? ac.toUpperCase()[0] : (ac === 'str' ? '力' : ac === 'dex' ? '敏' : '智');
            ctx.fillText(lbl, n.x, n.y + r * 1.42);
          }
        }

        // Remote allocation halo (From Nothing / Controlled Metamorphosis)
        if (allocKind === 'remote') {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * 1.18, 0, Math.PI * 2);
          ctx.strokeStyle = dimmed ? hexAlpha(allocColor, 0.32) : allocColor;
          ctx.lineWidth = Math.max(8, 1.15 / camera.scale);
          ctx.setLineDash([32, 24]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Socket marker overlay (cyan ring + S01 label)
        if (n.k === 'socket' && (state.flags.sockets || state.activeJewels.has(n.id))) {
          const active = state.activeJewels.get(n.id);
          const col = active ? active.color : CYAN;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * 1.12, 0, Math.PI * 2);
          ctx.strokeStyle = active ? col : hexAlpha(CYAN, 0.75);
          ctx.lineWidth = Math.max(8, (active ? 1.5 : 1.05) / camera.scale);
          ctx.stroke();
          if (active) {
            ctx.beginPath();
            ctx.arc(n.x, n.y, r * 0.4, 0, Math.PI * 2);
            ctx.fillStyle = col;
            ctx.fill();
          }
          if (n.code && (active || isHover || camera.scale >= 0.045)) {
            drawTag(n.x, n.y - r * 1.5, n.code, active ? col : '#b7e9f5');
          }
        }

        // Keystone marker overlay (gold diamond)
        if (n.k === 'keystone' && (state.flags.keystones || state.activeJewels.has(n.id))) {
          const active = state.activeJewels.get(n.id);
          const dR = r * 1.2;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(n.x, n.y - dR);
          ctx.lineTo(n.x + dR, n.y);
          ctx.lineTo(n.x, n.y + dR);
          ctx.lineTo(n.x - dR, n.y);
          ctx.closePath();
          ctx.strokeStyle = active ? GOLD : 'rgba(218, 170, 74, 0.68)';
          ctx.lineWidth = Math.max(9, (active ? 1.5 : 1.05) / camera.scale);
          ctx.stroke();
          ctx.restore();
          if (active || isHover || camera.scale >= 0.055) {
            drawTag(n.x, n.y - dR - 35, nodeShortName(n), active ? GOLD : '#e8cf91');
          }
        }

        // Jewel Coverage Highlights (Notables always; Smalls if flag enabled)
        const cov = visibleCoverageByNode.get(n.id);
        if (cov && cov.length > 0 && (n.k === 'notable' || (n.k === 'small' && state.flags.smalls))) {
          const ringR = r * (n.k === 'notable' ? 1.18 : 1.12);
          const lw = Math.max(n.k === 'notable' ? 11 : 7, (n.k === 'notable' ? 1.6 : 1.1) / camera.scale);
          // Dark separation outline
          ctx.beginPath();
          ctx.arc(n.x, n.y, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = '#070a0e';
          ctx.lineWidth = lw + Math.max(6, 0.9 / camera.scale);
          ctx.stroke();

          // Multi-color segmented ring
          const step = (Math.PI * 2) / cov.length;
          for (let i = 0; i < cov.length; i++) {
            ctx.beginPath();
            ctx.arc(n.x, n.y, ringR, -Math.PI / 2 + i * step, -Math.PI / 2 + (i + 1) * step);
            ctx.strokeStyle = cov[i].color;
            ctx.lineWidth = lw;
            ctx.stroke();
          }

          // White count badge on 2+ overlaps
          if (cov.length >= 2 && n.k === 'notable') {
            const bx = n.x + ringR * 0.78;
            const by = n.y - ringR * 0.78;
            const br = Math.max(54, 7.5 / camera.scale);
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.fillStyle = '#f3f6f9';
            ctx.fill();
            ctx.strokeStyle = '#090c10';
            ctx.lineWidth = Math.max(8, 1.2 / camera.scale);
            ctx.stroke();
            ctx.fillStyle = '#090c10';
            ctx.font = `700 ${Math.round(br * 1.32)}px ui-monospace, Consolas, monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(cov.length), bx, by + br * 0.06);
          }
        }

        // Search Match Beacon
        if (searchSet && searchSet.has(n.id)) {
          const isCur = state.searchMatches[state.searchCursor] === n.id;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * 1.38, 0, Math.PI * 2);
          ctx.strokeStyle = isCur ? '#ff6b6b' : '#ffe066';
          ctx.lineWidth = Math.max(12, (isCur ? 2.0 : 1.5) / camera.scale);
          ctx.stroke();
        }

        // Highlighted overlap from sidebar hover
        if (state.highlightedOverlapId === n.id) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * 1.5, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(13, 1.9 / camera.scale);
          ctx.stroke();
        }

        // Hover ring
        if (isHover) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * 1.14, 0, Math.PI * 2);
          ctx.strokeStyle = '#ffffffcc';
          ctx.lineWidth = Math.max(8, 1.15 / camera.scale);
          ctx.stroke();
        }
      }
    };

    // Paint the edited set's icons and badges last, just like its connections.
    const editedSet = state.weaponSets[state.mode];
    renderNodeList(mainNodes, editedSet);
    if (ascBaseId) renderNodeList(ascNodesByAsc.get(ascBaseId) || []);
    if (editedSet?.size) renderNodeList(Array.from(editedSet.keys(), id => nodesById.get(id)));

    // 6. Active Class Start Anchor Emblem
    if (cls && inView(cls.startX, cls.startY, 400)) {
      ctx.beginPath();
      ctx.arc(cls.startX, cls.startY, 120, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(242, 193, 78, 0.16)';
      ctx.fill();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = Math.max(10, 1.4 / camera.scale);
      ctx.stroke();
      const clsLbl = state.lang === 'en' ? cls.nameEn : cls.nameZh;
      drawTag(cls.startX, cls.startY, clsLbl, GOLD);
    }

    ctx.restore();
  }

  function drawTag(wx, wy, text, color) {
    const fontSize = Math.max(120, Math.min(260, 11.5 / camera.scale));
    ctx.save();
    ctx.font = `600 ${fontSize}px system-ui, "Microsoft YaHei", sans-serif`;
    const padX = fontSize * 0.48;
    const tw = ctx.measureText(text).width;
    const bw = tw + padX * 2;
    const bh = fontSize * 1.42;
    ctx.fillStyle = 'rgba(10, 14, 20, 0.88)';
    ctx.strokeStyle = hexAlpha(color, 0.55);
    ctx.lineWidth = Math.max(10, 1 / camera.scale);
    ctx.beginPath();
    ctx.roundRect(wx - bw / 2, wy - bh / 2, bw, bh, fontSize * 0.32);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, wx, wy + fontSize * 0.04);
    ctx.restore();
  }

  function hexAlpha(hex, a) {
    const h = hex.replace('#', '');
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${a})`;
  }

  // Hit testing
  function hitTest(sx, sy) {
    const { x: wx, y: wy } = screenToWorld(sx, sy);
    let best = null;
    let bestD = Infinity;
    const ascBaseId = getActiveAscBaseId();
    const checkList = (list) => {
      for (const n of list) {
        if (n.k === 'class_start' || n.k === 'asc_start' || !isNodeUnlocked(n)) continue;
        const hitR = Math.max(nodeWorldRadius(n) * 1.25, 11 / camera.scale);
        const dx = n.x - wx, dy = n.y - wy;
        if (Math.abs(dx) > hitR || Math.abs(dy) > hitR) continue;
        const d = Math.hypot(dx, dy);
        if (d <= hitR && d < bestD) { bestD = d; best = n; }
      }
    };
    checkList(mainNodes);
    if (ascBaseId) checkList(ascNodesByAsc.get(ascBaseId) || []);
    return best;
  }

  // Tooltip
  const tooltipEl = document.getElementById('node-tooltip');
  let hoverX = 0, hoverY = 0;
  function hideTooltip() { tooltipEl.hidden = true; }

  function showTooltip(rawNode, sx, sy) {
    if (!isNodeUnlocked(rawNode) || state.selectedPopoverId) { hideTooltip(); return; }
    hoverX = sx;
    hoverY = sy;
    const n = resolveNode(rawNode);
    const { primary, secondary } = nodeDisplayNames(n);
    const ttTitle = document.getElementById('tt-title');
    ttTitle.textContent = primary;
    ttTitle.className = 'tt-title ' + (n.k === 'keystone' ? 'keystone' : n.k === 'socket' ? 'socket' : '');

    const ttSub = document.getElementById('tt-sub-name');
    ttSub.textContent = secondary;
    ttSub.hidden = !secondary;

    const kindMap = I18N[state.lang].kindMap;
    document.getElementById('tt-kind').textContent = (n.anoint ? '涂油 · ' : '') + (kindMap[n.k] || n.k);

    // Stats lines (with generic attribute active value if allocated)
    const statsEl = document.getElementById('tt-stats');
    statsEl.innerHTML = '';
    const { sEn = [], sZh = [] } = effectiveStats(n);
    for (let i = 0; i < sEn.length; i++) {
      const row = document.createElement('div');
      row.className = 'tt-stat-only';
      row.textContent = state.lang === 'en' ? sEn[i] : sZh[i] || sEn[i];
      statsEl.appendChild(row);
    }
    statsEl.hidden = statsEl.children.length === 0;

    const flvEl = document.getElementById('tt-flavour');
    flvEl.textContent = n.flv || '';
    flvEl.hidden = !n.flv;

    // Jewel coverage sources
    const srcEl = document.getElementById('tt-sources');
    const cov = visibleCoverageByNode.get(n.id) || [];
    srcEl.innerHTML = '';
    for (const src of cov) {
      const sn = nodesById.get(src.nodeId);
      const chip = document.createElement('span');
      chip.className = 'tt-src-chip';
      chip.innerHTML = `<span class="dot-marker ${sn.k === 'keystone' ? 'keystone' : ''}" style="--c:${src.color}"></span>${esc(nodeShortName(sn))} · ${esc(modeLabel(src.mode))}`;
      srcEl.appendChild(chip);
    }
    for (const id of n.kir || []) {
      if (!entwinedKeystones.has(id) || n.k === 'keystone') continue;
      const chip = document.createElement('span');
      chip.className = 'tt-src-chip';
      chip.textContent = nodeShortName(nodesById.get(ENTWINED_REALITIES)) + ' · ' + nodeShortName(nodesById.get(id));
      srcEl.appendChild(chip);
    }
    srcEl.hidden = !srcEl.childElementCount;

    // Footer hint
    const plan = hoverPlan || planAllocation(n.id);
    const footEl = document.getElementById('tt-foot');
    const isJorK = n.k === 'socket' || n.k === 'keystone';
    let leftTxt = '';
    const t = I18N[state.lang];
    const modeName = (mode) => ({ shared: t.modeShared, w1: t.modeW1, w2: t.modeW2, w3: t.modeW3 })[mode];
    if (plan.kind === 'sharedOnly') leftTxt = t.sharedOnly;
    else if (plan.kind === 'weaponLimit') leftTxt = state.lang === 'en'
      ? `Allocation would exceed the ${plan.weaponMax}-point weapon set limit`
      : `分配后将超过武器组 ${plan.weaponMax} 点上限`;
    else if (plan.kind === 'otherMode') {
      const name = modeName(plan.owner);
      leftTxt = state.lang === 'en' ? `Allocated to ${name} · Switch to ${name} to refund` : `已分配至${name} · 切换至${name}可取消`;
    } else if (plan.promoteFrom) {
      leftTxt = state.lang === 'en' ? `Convert ${modeName(plan.promoteFrom)} path to Shared · ${plan.cost} pts` : `将${modeName(plan.promoteFrom)}路径转为通用 · ${plan.cost} 点`;
    } else if (plan.kind === 'allocated') leftTxt = state.lang === 'en' ? 'Allocated · Click to refund' : '已分配 · 点击取消';
    else if (plan.kind === 'remote') leftTxt = state.lang === 'en' ? 'Remote allocate · 1 pt' : '可隔空分配 · 需 1 点';
    else if (plan.kind === 'connected') leftTxt = state.lang === 'en' ? `Allocate · ${plan.cost} pts` : `点击分配 · 需 ${plan.cost} 点`;
    else if (plan.kind === 'asc') leftTxt = state.lang === 'en' ? `Ascendancy · ${plan.cost} pts` : `升华分配 · 需 ${plan.cost} 点`;
    else leftTxt = state.lang === 'en' ? 'Unreachable' : '不可达';

    const rightTxt = isJorK
      ? (plan.kind === 'sharedOnly'
        ? (state.lang === 'en' ? 'Click to configure jewel' : '左键配置珠宝')
        : (state.lang === 'en' ? 'Click: Jewel · Shift/R-Click: Alloc' : '左键配珠宝 · Shift/右键加点'))
      : (n.attr && plan.kind === 'allocated' ? (state.lang === 'en' ? 'R-Click: STR/DEX/INT' : '右键切属性') : '');
    footEl.innerHTML = `<span>${esc(leftTxt)}</span><span class="tt-hint-muted">${esc(rightTxt)}</span>`;

    tooltipEl.hidden = false;
    const rect = tooltipEl.getBoundingClientRect();
    let tx = sx + 18;
    let ty = sy + 18;
    if (tx + rect.width > window.innerWidth - 12) tx = sx - rect.width - 18;
    if (ty + rect.height > window.innerHeight - 12) ty = window.innerHeight - rect.height - 12;
    if (tx < 12) tx = 12;
    if (ty < 12) ty = 12;
    tooltipEl.style.left = tx + 'px';
    tooltipEl.style.top = ty + 'px';
  }

  // Popover (Jewel Socket & Keystone From Nothing)
  const popEl = document.getElementById('node-popover');

  function openPopover(nodeId) {
    state.selectedPopoverId = nodeId;
    hideTooltip();
    renderPopover();
    popEl.hidden = false;
    positionPopover();
  }

  function closePopover() {
    state.selectedPopoverId = null;
    popEl.hidden = true;
  }

  function positionPopover() {
    if (!state.selectedPopoverId || popEl.hidden) return;
    const n = nodesById.get(state.selectedPopoverId);
    if (!n) return;
    const p = worldToScreen(n.x, n.y);
    const r = popEl.getBoundingClientRect();
    let lx = p.x + 22;
    let ty = p.y - r.height / 2;
    if (lx + r.width > window.innerWidth - 14) lx = p.x - r.width - 22;
    lx = Math.max(12, Math.min(window.innerWidth - r.width - 12, lx));
    ty = Math.max(12, Math.min(window.innerHeight - r.height - 12, ty));
    popEl.style.left = lx + 'px';
    popEl.style.top = ty + 'px';
  }

  function renderPopover() {
    const id = state.selectedPopoverId;
    if (!id) return;
    const raw = nodesById.get(id);
    if (!raw) return;
    const n = resolveNode(raw);
    const active = state.activeJewels.get(id);
    const { primary, secondary } = nodeDisplayNames(n);

    document.getElementById('pop-title').textContent = secondary ? `${primary} (${secondary})` : primary;
    const rmBtn = document.getElementById('pop-remove');
    rmBtn.hidden = !active;
    rmBtn.textContent = state.lang === 'en' ? 'Remove' : '移除';

    const body = document.getElementById('pop-body');
    body.innerHTML = '';

    if (n.k === 'socket') {
      // Color palette row
      const swRow = document.createElement('div');
      swRow.className = 'swatch-row';
      const curColor = active?.color || state.savedPrefs.get(id)?.color || PALETTE[state.nextColorIdx % PALETTE.length];
      PALETTE.forEach((col, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch-btn' + (curColor === col ? ' active' : '');
        b.style.background = col;
        b.title = state.lang === 'en' ? COLOR_NAMES_EN[i] : COLOR_NAMES_ZH[i];
        b.onclick = () => setJewelColor(id, col);
        swRow.appendChild(b);
      });
      body.appendChild(swRow);

      // Circular radius modes
      const cLbl = document.createElement('div');
      cLbl.className = 'mode-label';
      cLbl.innerHTML = `<span>${state.lang === 'en' ? 'Circular Radius (1.0 -30%)' : '圆形范围珠宝（失落时空 / 抗衡黑暗）'}</span><span>${state.flags.baryanic ? '+40% 巴雅地脉' : '1.0 基准'}</span>`;
      body.appendChild(cLbl);

      const cGrid = document.createElement('div');
      cGrid.className = 'mode-grid-4';
      for (const mk of CIRCLE_KEYS) {
        const rad = effectiveRadii(mk);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mode-btn' + (active?.mode === mk ? ' active' : '');
        btn.innerHTML = `<span>${esc(modeLabel(mk))}</span><span class="sub">${rad.outer}</span>`;
        btn.onclick = () => {
          if (active?.mode === mk) removeJewel(id);
          else setJewelMode(id, mk);
        };
        cGrid.appendChild(btn);
      }
      body.appendChild(cGrid);

      // Controlled Metamorphosis rings
      const rLbl = document.createElement('div');
      rLbl.className = 'mode-label';
      rLbl.innerHTML = `<span>${state.lang === 'en' ? 'Controlled Metamorphosis (Rings · Remote Alloc)' : '受控蜕变（环形 · 支持隔空加点）'}</span>`;
      body.appendChild(rLbl);

      const rGrid = document.createElement('div');
      rGrid.className = 'mode-grid-4';
      for (const mk of RING_KEYS) {
        const rad = effectiveRadii(mk);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mode-btn' + (active?.mode === mk ? ' active' : '');
        btn.innerHTML = `<span>${esc(modeLabel(mk))}</span><span class="sub">${rad.inner}-${rad.outer}</span>`;
        btn.onclick = () => {
          if (active?.mode === mk) removeJewel(id);
          else setJewelMode(id, mk);
        };
        rGrid.appendChild(btn);
      }
      body.appendChild(rGrid);
    } else if (n.k === 'keystone') {
      // Show concise keystone stats
      if (n.sEn?.length) {
        const stDiv = document.createElement('div');
        stDiv.style.fontSize = '12px';
        stDiv.style.color = '#9fc5f8';
        stDiv.style.lineHeight = '1.45';
        stDiv.innerHTML = n.sEn.map((en, i) => {
          const zh = n.sZh?.[i];
          if (state.lang === 'en') return esc(en);
          if (state.lang === 'zh') return esc(zh || en);
          return zh && zh !== en ? `${esc(zh)}<div style="color:#8da0b4;font-size:11px">${esc(en)}</div>` : esc(en);
        }).join('<br>');
        body.appendChild(stDiv);
      }

      const fnBtn = document.createElement('button');
      fnBtn.type = 'button';
      const isOn = active?.mode === 'from_nothing';
      fnBtn.className = 'mode-btn' + (isOn ? ' gold-active' : '');
      fnBtn.style.padding = '8px';
      fnBtn.innerHTML = `<span>${isOn ? '✓ ' : ''}${state.lang === 'en' ? 'From Nothing (1.0 Small · 700 · Remote Alloc)' : '从无到有（1.0 小范围 · 700 · 隔空加点）'}</span>`;
      fnBtn.onclick = () => {
        if (isOn) removeJewel(id);
        else setJewelMode(id, 'from_nothing');
      };
      body.appendChild(fnBtn);
    }

    // Coverage stats footer
    const covEl = document.getElementById('pop-coverage');
    const st = perSourceStats.get(id);
    if (st) {
      covEl.innerHTML = state.lang === 'en'
        ? `Notables <b>${st.notables}</b> · Smalls <b>${st.smalls}</b>${st.overlaps ? ` · Overlap <b>${st.overlaps}</b>` : ''}`
        : `核心 <b>${st.notables}</b> · 小点 <b>${st.smalls}</b>${st.overlaps ? ` · 重叠 <b>${st.overlaps}</b>` : ''}`;
    } else {
      covEl.textContent = state.lang === 'en' ? 'Select a radius above' : '选择上方范围预览覆盖';
    }

    // Allocate button in popover
    const allocBtn = document.getElementById('pop-alloc-btn');
    const plan = planAllocation(id);
    allocBtn.disabled = !plan.path && plan.kind !== 'allocated';
    if (plan.kind === 'sharedOnly') {
      allocBtn.textContent = I18N[state.lang].sharedOnly;
    } else if (plan.kind === 'allocated') {
      allocBtn.textContent = state.lang === 'en' ? 'Refund Node' : '取消分配';
    } else if (plan.kind === 'remote') {
      allocBtn.textContent = state.lang === 'en' ? 'Remote Alloc (+1)' : '隔空分配 (+1 点)';
    } else if (plan.kind === 'connected' || plan.kind === 'asc') {
      allocBtn.textContent = state.lang === 'en' ? `Allocate (+${plan.cost})` : `分配节点 (+${plan.cost} 点)`;
    } else {
      allocBtn.textContent = state.lang === 'en' ? 'Unreachable' : '不可达';
    }
    allocBtn.onclick = () => toggleAllocation(id);
  }

  // Sidebar & HUD UI Sync
  function renderOracleStatus() {
    const bar = document.getElementById('oracle-status');
    bar.hidden = getAsc()?.id !== ORACLE;
    if (bar.hidden) return;
    for (const [elementId, nodeId] of [['oracle-path', UNSEEN_PATH], ['oracle-reality', ENTWINED_REALITIES]]) {
      const el = document.getElementById(elementId);
      const name = nodeShortName(nodesById.get(nodeId));
      const unlocked = state.allocated.has(nodeId);
      const status = state.lang === 'en' ? (unlocked ? 'Unlocked' : 'Locked') : (unlocked ? '已解锁' : '未解锁');
      el.classList.toggle('unlocked', unlocked);
      el.textContent = (unlocked ? '✓ ' : '○ ') + name;
      el.title = name + ' · ' + status;
      el.setAttribute('aria-label', el.title);
    }
    const jump = document.getElementById('oracle-jump');
    jump.hidden = state.allocated.has(UNSEEN_PATH) && state.allocated.has(ENTWINED_REALITIES);
    jump.textContent = state.lang === 'en' ? '↗' : '升华树 ↗';
    jump.title = state.lang === 'en' ? 'Go to Ascendancy Tree' : '前往升华树';
    jump.setAttribute('aria-label', jump.title);
  }

  function pointTotals() {
    let sharedPts = 0, ascPts = 0, maxPts = 123, weaponMax = 24;
    for (const [id, kind] of state.allocated.entries()) {
      const n = nodesById.get(id);
      if (!n) continue;
      // GGG encodes "X Passive Points become Weapon Set Points" as gPts = -X, gWpts = +X (net total delta = gPts + gWpts)
      maxPts += (n.gPts || 0) + (n.gWpts || 0);
      weaponMax += n.gWpts || 0;
      if (kind === 'asc') { if (!n.free) ascPts++; }
      else sharedPts++;
    }
    const mainPts = sharedPts + Math.max(...WEAPON_SETS.map(mode => allocations(mode).size));
    return { mainPts, ascPts, maxPts, weaponMax: Math.min(weaponMax, maxPts) };
  }

  function updateMetrics() {
    const { mainPts, ascPts, maxPts, weaponMax } = pointTotals();
    document.getElementById('weapon-metrics').hidden = state.mode === 'shared' && !hasWeaponSet3() && WEAPON_SETS.every(mode => !allocations(mode).size);
    for (const mode of WEAPON_SETS) {
      const count = allocations(mode).size;
      document.getElementById('m-' + mode).textContent = count;
      document.getElementById('m-' + mode + '-max').textContent = weaponMax;
      document.getElementById('metric-' + mode).classList.toggle('over', count > weaponMax);
      document.getElementById('metric-' + mode).classList.toggle('dimmed', isDimmedSet(mode));
    }
    let jewelCnt = 0, fnCnt = 0;
    for (const src of state.activeJewels.values()) {
      if (src.mode === 'from_nothing') fnCnt++;
      else jewelCnt++;
    }
    document.getElementById('m-pts').textContent = mainPts;
    document.getElementById('m-pts-max').textContent = maxPts;
    document.getElementById('passive-metric').classList.toggle('over-budget', mainPts > maxPts);
    document.getElementById('m-asc-pts').textContent = ascPts;
    document.getElementById('m-jewels').textContent = jewelCnt;
    document.getElementById('m-fn').textContent = fnCnt;
    document.getElementById('m-cov').textContent = coveredNotablesCount;
    document.getElementById('m-ov').textContent = overlappingNotables.length;
    document.getElementById('btn-clear-alloc').disabled = mainPts === 0 && state.allocated.size === 0;
    document.getElementById('btn-clear-jewels').disabled = state.activeJewels.size === 0;
  }

  function renderSidebar() {
    renderOracleStatus();
    // Tab 1: Active Jewels & Overlapping Notables
    const activeList = document.getElementById('active-list');
    const emptyJ = document.getElementById('empty-jewels');
    document.getElementById('active-count').textContent = state.activeJewels.size;
    activeList.innerHTML = '';
    emptyJ.hidden = state.activeJewels.size > 0;

    for (const src of state.activeJewels.values()) {
      const n = nodesById.get(src.nodeId);
      const st = perSourceStats.get(src.nodeId) || { notables: 0, smalls: 0 };
      const li = document.createElement('li');
      li.className = 'list-row' + (src.visible ? '' : ' is-hidden');
      li.innerHTML = `
        <span class="dot-marker ${n.k === 'keystone' ? 'keystone' : ''}" style="--c:${src.color}"></span>
        <div class="row-main">
          <div class="row-title">${esc(nodeShortName(n))} · ${esc(modeLabel(src.mode))}</div>
          <div class="row-sub">${state.lang === 'en' ? `Notables ${st.notables} · Smalls ${st.smalls}` : `核心 ${st.notables} · 小点 ${st.smalls}`}</div>
        </div>
      `;
      li.onclick = () => panToNode(n, Math.max(camera.scale, 0.085));

      const eyeBtn = document.createElement('button');
      eyeBtn.type = 'button';
      eyeBtn.className = 'icon-btn';
      eyeBtn.textContent = src.visible ? '◉' : '○';
      eyeBtn.title = src.visible ? '隐藏' : '显示';
      eyeBtn.onclick = (e) => { e.stopPropagation(); toggleJewelVisible(src.nodeId); };

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-btn';
      delBtn.textContent = '×';
      delBtn.title = '移除';
      delBtn.onclick = (e) => { e.stopPropagation(); removeJewel(src.nodeId); };

      li.append(eyeBtn, delBtn);
      activeList.appendChild(li);
    }

    const ovBlock = document.getElementById('overlap-block');
    const ovList = document.getElementById('overlap-list');
    document.getElementById('overlap-count').textContent = overlappingNotables.length;
    ovBlock.hidden = overlappingNotables.length === 0;
    ovList.innerHTML = '';
    for (const item of overlappingNotables) {
      const { primary, secondary } = nodeDisplayNames(item.node);
      const li = document.createElement('li');
      li.className = 'list-row';
      li.innerHTML = `
        <span class="overlap-badge">${item.sources.length}</span>
        <div class="row-main">
          <div class="row-title">${esc(primary)}</div>
          <div class="row-sub">${esc(item.sources.map((s) => nodeShortName(nodesById.get(s.nodeId))).join(' + '))}${secondary ? ' · ' + esc(secondary) : ''}</div>
        </div>
      `;
      li.onmouseenter = () => { state.highlightedOverlapId = item.node.id; requestDraw(); };
      li.onmouseleave = () => { if (state.highlightedOverlapId === item.node.id) { state.highlightedOverlapId = null; requestDraw(); } };
      li.onclick = () => panToNode(item.node, Math.max(camera.scale, 0.12));
      ovList.appendChild(li);
    }

    // Tab 2: Stats & Allocated Keystones/Notables
    const cls = getClass();
    let str = cls?.str || 0, dex = cls?.dex || 0, int = cls?.int || 0;
    const allocImportant = [];
    const statAgg = new Map(); // templateKey -> { vals: [], enTmpl, zhTmpl, count }
    const numRe = /[+-]?\d+(?:\.\d+)?/g;

    const statIds = [...state.allocated.keys(), ...allocations(state.statsSet).keys()];
    for (const id of statIds) {
      const raw = nodesById.get(id);
      if (!raw) continue;
      const n = resolveNode(raw);
      if (n.gStr) str += n.gStr;
      if (n.gDex) dex += n.gDex;
      if (n.gInt) int += n.gInt;
      if (n.attr) {
        const ac = state.attrChoice.get(id) || primaryAttrOfClass(cls);
        if (ac === 'str') str += 5;
        else if (ac === 'dex') dex += 5;
        else int += 5;
      }
      if (n.k === 'keystone' || n.k === 'notable') allocImportant.push(n);

      const { sEn = [], sZh = [] } = effectiveStats(n);
      for (let i = 0; i < sEn.length; i++) {
        const en = sEn[i], zh = sZh[i] || '';
        const enNums = (en.match(numRe) || []).map(Number);
        const zhNums = (zh.match(numRe) || []).map(Number);
        const canSum = enNums.length === 1 && (!zh || zhNums.length === 1);
        const key = canSum ? en.replace(numRe, '#').toLowerCase() : en.toLowerCase();
        if (!statAgg.has(key)) {
          statAgg.set(key, { canSum, sum: canSum ? enNums[0] : 0, en, zh, count: 1 });
        } else {
          const cur = statAgg.get(key);
          cur.count++;
          if (cur.canSum) cur.sum = Math.round((cur.sum + enNums[0]) * 100) / 100;
        }
      }
    }

    document.getElementById('stat-str').textContent = str;
    document.getElementById('stat-dex').textContent = dex;
    document.getElementById('stat-int').textContent = int;

    allocImportant.sort((a, b) => (a.k === 'keystone' ? 0 : 1) - (b.k === 'keystone' ? 0 : 1) || (a.asc ? 0 : 1) - (b.asc ? 0 : 1));
    document.getElementById('alloc-notable-count').textContent = allocImportant.length;
    document.getElementById('empty-alloc').hidden = allocImportant.length > 0;
    const allocUl = document.getElementById('alloc-notables-list');
    allocUl.innerHTML = '';
    for (const n of allocImportant) {
      const { primary, secondary } = nodeDisplayNames(n);
      const li = document.createElement('li');
      li.className = 'list-row';
      const col = n.k === 'keystone' ? GOLD : n.asc ? '#e09cff' : '#85b8f0';
      li.innerHTML = `
        <span class="dot-marker ${n.k === 'keystone' ? 'keystone' : ''}" style="--c:${col}"></span>
        <div class="row-main">
          <div class="row-title">${esc(primary)}</div>
          ${secondary ? `<div class="row-sub">${esc(secondary)}</div>` : ''}
        </div>
      `;
      li.onclick = () => panToNode(n, Math.max(camera.scale, 0.12));
      allocUl.appendChild(li);
    }

    const rollupBlock = document.getElementById('stat-rollup-block');
    const rollupUl = document.getElementById('stat-summary-list');
    const entries = [...statAgg.values()].sort((a, b) => (b.canSum ? 1 : 0) - (a.canSum ? 1 : 0) || b.count - a.count);
    document.getElementById('stat-line-count').textContent = entries.length;
    rollupBlock.hidden = entries.length === 0;
    rollupUl.innerHTML = '';
    for (const item of entries) {
      const fmt = (strVal) => {
        if (!item.canSum) return item.count > 1 ? `${strVal} (×${item.count})` : strVal;
        return strVal.replace(numRe, (m) => (m.startsWith('+') && item.sum >= 0 ? '+' : '') + item.sum);
      };
      const enTxt = fmt(item.en);
      const zhTxt = item.zh ? fmt(item.zh) : '';
      const li = document.createElement('li');
      if (state.lang === 'en') li.textContent = enTxt;
      else if (state.lang === 'zh') li.textContent = zhTxt || enTxt;
      else li.innerHTML = zhTxt && zhTxt !== enTxt ? `${esc(zhTxt)}<span class="en-sub">${esc(enTxt)}</span>` : esc(enTxt);
      rollupUl.appendChild(li);
    }
  }

  function populateClassAndAscSelects() {
    const cSel = document.getElementById('class-select');
    const aSel = document.getElementById('asc-select');
    cSel.innerHTML = '';
    for (const c of DATA.classes) {
      const opt = document.createElement('option');
      opt.value = c.id;
      const ascTag = c.ascendancies.length ? '' : (state.lang === 'en' ? ' (No Asc)' : ' (无升华)');
      opt.textContent = (state.lang === 'en' ? c.nameEn : c.nameZh) + ascTag;
      cSel.appendChild(opt);
    }
    cSel.value = state.classId;

    const cls = getClass();
    aSel.innerHTML = '';
    const noneOpt = document.createElement('option');
    noneOpt.value = '';
    noneOpt.textContent = I18N[state.lang].noAsc;
    aSel.appendChild(noneOpt);
    for (const a of cls.ascendancies || []) {
      const opt = document.createElement('option');
      opt.value = a.id;
      opt.textContent = state.lang === 'en' ? a.nameEn : a.nameZh;
      aSel.appendChild(opt);
    }
    if (!state.ascId || (cls.ascendancies || []).some((a) => a.id === state.ascId)) aSel.value = state.ascId;
    else { state.ascId = cls.ascendancies?.[0]?.id || ''; aSel.value = state.ascId; }
    updateJumpAscBtn();
  }

  function updateJumpAscBtn() {
    const btn = document.getElementById('btn-jump-asc');
    const asc = getAsc();
    btn.disabled = !asc;
    btn.textContent = state.viewingAsc ? I18N[state.lang].backMain : I18N[state.lang].jumpAsc;
  }

  function applyLanguage() {
    const t = I18N[state.lang];
    document.getElementById('app-title').textContent = t.title;
    document.getElementById('sidebar-title').textContent = t.sidebarTitle;
    document.getElementById('search-input').placeholder = t.searchPh;
    document.getElementById('allocation-mode').setAttribute('aria-label', state.lang === 'en' ? 'Allocation mode' : '加点模式');
    document.getElementById('stats-mode').setAttribute('aria-label', state.lang === 'en' ? 'Weapon set for stats' : '属性汇总武器组');
    document.getElementById('share-msg').textContent = '';
    document.getElementById('baryanic-tip').textContent = t.baryanicTip;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (t[k]) el.textContent = t[k];
    });
    document.querySelectorAll('#lang-seg button').forEach((b) => {
      b.classList.toggle('active', b.dataset.lang === state.lang);
    });
    populateClassAndAscSelects();
    syncModeButtons();
    updateMetrics();
    renderSidebar();
    renderSavedBuildsList();
    if (state.selectedPopoverId) renderPopover();
    if (state.hoveredId && !tooltipEl.hidden) showTooltip(nodesById.get(state.hoveredId), hoverX, hoverY);
    requestDraw();
  }

  // Bilingual Search
  function runSearch(query, keepCursor = false) {
    const current = keepCursor ? state.searchMatches[state.searchCursor] : null;
    state.searchQuery = query.trim().toLowerCase();
    state.searchMatches = [];
    state.searchCursor = -1;
    const cntEl = document.getElementById('search-count');
    const clrEl = document.getElementById('search-clear');
    clrEl.hidden = !state.searchQuery;

    if (state.searchQuery) {
      const terms = state.searchQuery.split(/\s+/).filter(Boolean);
      const ascBaseId = getActiveAscBaseId();
      const searchIn = (list) => {
        for (const raw of list) {
          if (raw.k === 'class_start' || !isNodeUnlocked(raw)) continue;
          const n = resolveNode(raw);
          const hay = [n.code || '', n.nEn || '', n.nZh || '', ...(n.sEn || []), ...(n.sZh || [])].join(' ').toLowerCase();
          if (terms.every((w) => hay.includes(w))) state.searchMatches.push(n.id);
        }
      };
      searchIn(mainNodes);
      if (ascBaseId) searchIn(ascNodesByAsc.get(ascBaseId) || []);
      cntEl.textContent = String(state.searchMatches.length);
      cntEl.hidden = false;
      if (state.searchMatches.length > 0) state.searchCursor = Math.max(0, state.searchMatches.indexOf(current));
    } else {
      cntEl.hidden = true;
    }
    requestDraw();
  }

  function jumpNextSearch() {
    if (!state.searchMatches.length) return;
    const id = state.searchMatches[state.searchCursor];
    panToNode(nodesById.get(id), Math.max(camera.scale, 0.11));
    state.searchCursor = (state.searchCursor + 1) % state.searchMatches.length;
    requestDraw();
  }

  // Build Code & Saved Builds Management
  function buildSnapshotObj() {
    const { mainPts, ascPts } = pointTotals();
    return {
      v: 1,
      name: (state.buildName || '').trim() || (state.lang === 'en' ? 'Untitled Build' : '未命名构筑'),
      c: state.classId,
      a: state.ascId,
      n: [...state.allocated.keys()],
      w1: [...state.weaponSets.w1.keys()],
      w2: [...state.weaponSets.w2.keys()],
      ...(hasWeaponSet3() && { w3: [...state.weaponSets.w3.keys()] }),
      r: [...state.allocated].filter(([, kind]) => kind === 'remote').map(([id]) => id),
      at: Object.fromEntries(state.attrChoice),
      j: [...state.activeJewels.values()].map((x) => [x.nodeId, x.mode, x.color, x.visible ? 1 : 0]),
      b: state.flags.baryanic ? 1 : 0,
      meta: { mainPts, ascPts, jewels: state.activeJewels.size, updatedAt: Date.now() },
    };
  }

  function applySnapshotObj(obj, buildId = null) {
    if (!obj || !classesById.has(obj.c)) return false;
    if (WEAPON_SETS.some(mode => obj[mode] != null && !Array.isArray(obj[mode]))) return false;
    state.currentBuildId = buildId;
    state.classId = obj.c;
    state.ascId = getClass().ascendancies.some(asc => asc.id === obj.a) ? obj.a : '';
    state.flags.baryanic = !!obj.b;
    document.getElementById('flag-baryanic').checked = state.flags.baryanic;

    if (obj.name) {
      state.buildName = obj.name;
      document.getElementById('build-name').value = obj.name;
    }

    state.activeJewels.clear();
    for (const [nid, mode, color, vis] of obj.j || []) {
      if (nodesById.has(nid) && JEWEL_MODES[mode]) {
        state.activeJewels.set(nid, { nodeId: nid, mode, color: color || PALETTE[0], visible: vis !== 0 });
      }
    }
    clearAllocations();
    for (const rawId of obj.n || []) {
      const nid = String(rawId);
      const node = nodesById.get(nid);
      if (!node) continue;
      state.allocated.set(nid, node.asc ? 'asc' : 'connected');
    }
    // Stage candidate points. Reconciliation validates the ascendancy before any weapon branch.
    for (const mode of WEAPON_SETS) {
      for (const id of obj[mode] || []) allocations(mode).set(String(id), 'connected');
    }
    for (const [nid, ac] of Object.entries(obj.at || {})) {
      if (nodesById.get(nid)?.attr && ['str', 'dex', 'int'].includes(ac)) state.attrChoice.set(nid, ac);
    }
    populateClassAndAscSelects();
    reconcileAllocation();
    onStateChanged(false);
    return true;
  }

  let toastTimer = 0;
  function showSaveToast(msg) {
    const el = document.getElementById('save-toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
  }

  function setDirty(flag) {
    state.dirty = flag;
    document.getElementById('unsaved-dot').hidden = !flag;
  }

  function createNewBuild() {
    closePopover();
    const nextNum = state.savedBuilds.length + 1;
    state.currentBuildId = null;
    state.buildName = state.lang === 'en' ? `New Build ${nextNum}` : `新构筑 ${nextNum}`;
    const nameInput = document.getElementById('build-name');
    nameInput.value = state.buildName;
    clearAllocations();
    state.mode = 'shared';
    state.statsSet = 'w1';
    state.activeJewels.clear();
    state.flags.baryanic = false;
    document.getElementById('flag-baryanic').checked = false;
    reconcileAllocation();
    setDirty(false);
    onStateChanged(false);
    showSaveToast(state.lang === 'en' ? 'New build created' : '已新建空白方案');
    nameInput.focus();
    nameInput.select();
  }

  function saveCurrentBuild() {
    const nameInput = document.getElementById('build-name');
    state.buildName = (nameInput.value || '').trim() || (state.lang === 'en' ? 'Untitled Build' : '未命名构筑');
    nameInput.value = state.buildName;
    const snap = buildSnapshotObj();
    const id = state.currentBuildId || ('b_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6));
    state.currentBuildId = id;
    const record = { id, ...snap };
    const idx = state.savedBuilds.findIndex((b) => b.id === id);
    if (idx >= 0) state.savedBuilds[idx] = record;
    else state.savedBuilds.unshift(record);
    const persisted = writeSavedBuilds(state.savedBuilds);
    setDirty(false);
    renderSavedBuildsList();
    showSaveToast(persisted
      ? (state.lang === 'en' ? 'Saved ✓' : '已保存 ✓')
      : (state.lang === 'en' ? 'Saved (session)' : '已保存（当前会话）'));
  }

  function loadSavedBuild(id) {
    const rec = state.savedBuilds.find((b) => b.id === id);
    if (!rec) return;
    closePopover();
    if (!applySnapshotObj(rec, rec.id)) return;
    setDirty(false);
    renderSavedBuildsList();
    showSaveToast(state.lang === 'en' ? `Loaded: ${rec.name}` : `已载入：${rec.name}`);
  }

  function deleteSavedBuild(id) {
    state.savedBuilds = state.savedBuilds.filter((b) => b.id !== id);
    if (state.currentBuildId === id) state.currentBuildId = null;
    writeSavedBuilds(state.savedBuilds);
    renderSavedBuildsList();
  }

  function renderSavedBuildsList() {
    const ul = document.getElementById('saved-builds-list');
    const empty = document.getElementById('empty-saved');
    document.getElementById('saved-count').textContent = state.savedBuilds.length;
    empty.hidden = state.savedBuilds.length > 0;
    ul.innerHTML = '';
    for (const b of state.savedBuilds) {
      const cls = classesById.get(b.c);
      const asc = cls?.ascendancies?.find((a) => a.id === b.a);
      const clsTxt = cls ? (state.lang === 'en' ? cls.nameEn : cls.nameZh) : b.c;
      const ascTxt = asc ? (' · ' + (state.lang === 'en' ? asc.nameEn : asc.nameZh)) : '';
      const pts = b.meta?.mainPts ?? (b.n?.length || 0);
      const ascPts = b.meta?.ascPts ?? 0;
      const jw = b.meta?.jewels ?? (b.j?.length || 0);
      const li = document.createElement('li');
      li.className = 'list-row build-row' + (state.currentBuildId === b.id ? ' is-current' : '');
      li.innerHTML = `
        <div class="row-main">
          <div class="row-title">${esc(b.name)}</div>
          <div class="row-sub">${esc(clsTxt + ascTxt)} · ${state.lang === 'en' ? `${pts}P / ${ascPts}A / ${jw}J` : `天赋 ${pts} · 升华 ${ascPts} · 珠宝 ${jw}`}</div>
        </div>
      `;
      li.onclick = () => loadSavedBuild(b.id);

      const dupBtn = document.createElement('button');
      dupBtn.type = 'button';
      dupBtn.className = 'icon-btn';
      dupBtn.textContent = '❐';
      dupBtn.title = state.lang === 'en' ? 'Duplicate' : '复制方案';
      dupBtn.onclick = (e) => {
        e.stopPropagation();
        const copy = { ...JSON.parse(JSON.stringify(b)), id: 'b_' + Date.now().toString(36), name: b.name + ' (副本)' };
        state.savedBuilds.unshift(copy);
        writeSavedBuilds(state.savedBuilds);
        renderSavedBuildsList();
      };

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-btn';
      delBtn.textContent = '×';
      delBtn.title = state.lang === 'en' ? 'Delete' : '删除';
      delBtn.onclick = (e) => { e.stopPropagation(); deleteSavedBuild(b.id); };

      li.append(dupBtn, delBtn);
      ul.appendChild(li);
    }
  }

  function exportBuildCode() {
    const obj = buildSnapshotObj();
    delete obj.meta;
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return 'POE2_10_' + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function importBuildCode(code) {
    const clean = String(code || '').trim().replace(/^#/, '');
    if (!clean.startsWith('POE2_10_')) return false;
    try {
      const b64 = clean.slice(8).replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const obj = JSON.parse(new TextDecoder().decode(bytes));
      return applySnapshotObj(obj);
    } catch {
      return false;
    }
  }

  function onStateChanged(markDirty = true) {
    if (markDirty) setDirty(true);
    updateMetrics();
    renderSidebar();
    if (state.selectedPopoverId) renderPopover();
    requestDraw();
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // Event Wiring
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.button !== 2) return;
    camAnim = null;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: camera.x, cy: camera.y, moved: false, btn: e.button };
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;

    if (drag && drag.id === e.pointerId && drag.btn === 0) {
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (Math.hypot(dx, dy) > 4) {
        drag.moved = true;
        canvas.classList.add('dragging');
        hideTooltip();
        camera.x = drag.cx - dx / camera.scale;
        camera.y = drag.cy - dy / camera.scale;
        if (state.selectedPopoverId) positionPopover();
        requestDraw();
        return;
      }
    }

    const hit = hitTest(sx, sy);
    const newId = hit ? hit.id : null;
    if (newId !== state.hoveredId) {
      state.hoveredId = newId;
      hoverPlan = newId ? planAllocation(newId) : null;
      canvas.classList.toggle('pointer', !!newId);
      requestDraw();
    }
    if (hit) showTooltip(hit, e.clientX, e.clientY);
    else hideTooltip();
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const wasMoved = drag.moved;
    const btn = drag.btn;
    drag = null;
    canvas.classList.remove('dragging');
    if (wasMoved) return;

    const rect = canvas.getBoundingClientRect();
    const hit = hitTest(e.clientX - rect.left, e.clientY - rect.top);
    if (!hit) { closePopover(); return; }

    if (btn === 2) {
      // Right-click: cycle attribute if allocated attribute node, else directly allocate/refund
      if (hit.attr && ownerOf(hit.id)) {
        if (ownerOf(hit.id) === state.mode || hit.asc) cycleAttribute(hit.id);
      } else toggleAllocation(hit.id);
      return;
    }

    // Left-click
    if (hit.k === 'socket' || hit.k === 'keystone') {
      if (e.shiftKey) toggleAllocation(hit.id);
      else openPopover(hit.id);
    } else {
      closePopover();
      toggleAllocation(hit.id);
    }
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('dblclick', (e) => {
    const rect = canvas.getBoundingClientRect();
    if (!hitTest(e.clientX - rect.left, e.clientY - rect.top)) fitMainTree(true);
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    camAnim = null;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    const before = screenToWorld(sx, sy);
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    camera.scale = Math.max(0.014, Math.min(0.32, camera.scale * factor));
    const after = screenToWorld(sx, sy);
    camera.x += before.x - after.x;
    camera.y += before.y - after.y;
    updateZoomLabel();
    if (state.selectedPopoverId) positionPopover();
    requestDraw();
  }, { passive: false });

  // HUD Controls
  function syncModeButtons() {
    const unlocked = hasWeaponSet3();
    for (const el of document.querySelectorAll('[data-requires-w3]')) el.hidden = !unlocked;
    for (const btn of document.querySelectorAll('#allocation-mode button, #stats-mode button')) {
      const active = btn.dataset.mode === state.mode || btn.dataset.statsSet === state.statsSet;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  }

  function setAllocationMode(mode) {
    if (mode === state.mode || (mode === 'w3' && !hasWeaponSet3())) return;
    state.mode = mode;
    syncModeButtons();
    updateMetrics();
    hoverPlan = state.hoveredId ? planAllocation(state.hoveredId) : null;
    if (state.selectedPopoverId) renderPopover();
    else if (state.hoveredId && !tooltipEl.hidden) showTooltip(nodesById.get(state.hoveredId), hoverX, hoverY);
    requestDraw();
  }

  document.getElementById('allocation-mode').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-mode]');
    if (btn) setAllocationMode(btn.dataset.mode);
  });
  document.getElementById('stats-mode').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-stats-set]');
    if (!btn || btn.dataset.statsSet === state.statsSet || (btn.dataset.statsSet === 'w3' && !hasWeaponSet3())) return;
    state.statsSet = btn.dataset.statsSet;
    syncModeButtons();
    renderSidebar();
  });

  document.getElementById('lang-seg').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-lang]');
    if (!btn) return;
    state.lang = btn.dataset.lang;
    applyLanguage();
  });

  document.getElementById('class-select').addEventListener('change', (e) => {
    state.classId = e.target.value;
    const cls = getClass();
    state.ascId = cls.ascendancies?.[0]?.id || '';
    clearAllocations();
    populateClassAndAscSelects();
    reconcileAllocation();
    onStateChanged();
  });

  document.getElementById('asc-select').addEventListener('change', (e) => {
    state.ascId = e.target.value;
    for (const [id, kind] of [...state.allocated.entries()]) {
      if (kind === 'asc') state.allocated.delete(id);
    }
    reconcileAllocation();
    updateJumpAscBtn();
    onStateChanged();
  });

  document.getElementById('btn-jump-asc').addEventListener('click', () => {
    if (state.viewingAsc) fitMainTree(true);
    else focusAscendancy();
  });
  document.getElementById('oracle-jump').addEventListener('click', focusAscendancy);

  const searchInput = document.getElementById('search-input');
  searchInput.addEventListener('input', () => runSearch(searchInput.value));
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); jumpNextSearch(); }
    if (e.key === 'Escape') { searchInput.value = ''; runSearch(''); searchInput.blur(); }
  });
  document.getElementById('search-clear').addEventListener('click', () => {
    searchInput.value = '';
    runSearch('');
  });

  document.getElementById('flag-sockets').addEventListener('change', (e) => { state.flags.sockets = e.target.checked; requestDraw(); });
  document.getElementById('flag-keystones').addEventListener('change', (e) => { state.flags.keystones = e.target.checked; requestDraw(); });
  document.getElementById('flag-smalls').addEventListener('change', (e) => { state.flags.smalls = e.target.checked; requestDraw(); });
  document.getElementById('flag-baryanic').addEventListener('change', (e) => {
    state.flags.baryanic = e.target.checked;
    reconcileAllocation();
    onStateChanged();
  });

  document.getElementById('btn-clear-alloc').addEventListener('click', () => {
    clearAllocations();
    reconcileAllocation();
    onStateChanged();
  });

  document.getElementById('btn-clear-jewels').addEventListener('click', () => {
    state.activeJewels.clear();
    closePopover();
    reconcileAllocation();
    onStateChanged();
  });

  document.getElementById('zoom-fit').addEventListener('click', () => fitMainTree(true));
  document.getElementById('zoom-in').addEventListener('click', () => animateCameraTo(camera.x, camera.y, Math.min(0.32, camera.scale * 1.35), 200));
  document.getElementById('zoom-out').addEventListener('click', () => animateCameraTo(camera.x, camera.y, Math.max(0.014, camera.scale / 1.35), 200));

  document.getElementById('pop-close').addEventListener('click', closePopover);
  document.getElementById('pop-remove').addEventListener('click', () => {
    if (state.selectedPopoverId) removeJewel(state.selectedPopoverId);
  });

  // Left Panel & Right Sidebar collapse & tabs
  const leftPanelEl = document.getElementById('left-panel');
  const toggleLeftBtn = document.getElementById('btn-toggle-left');
  toggleLeftBtn.addEventListener('click', () => {
    const collapsed = leftPanelEl.classList.toggle('collapsed');
    toggleLeftBtn.textContent = collapsed ? '»' : '«';
  });

  const sidebarEl = document.getElementById('map-sidebar');
  const toggleSbBtn = document.getElementById('btn-toggle-sidebar');
  toggleSbBtn.addEventListener('click', () => {
    const collapsed = sidebarEl.classList.toggle('collapsed');
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    toggleSbBtn.textContent = collapsed ? '«' : '»';
    syncLeftPanelTop();
  });

  document.querySelectorAll('.sidebar-tabs button').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      document.querySelectorAll('.sidebar-tabs button').forEach((b) => b.classList.toggle('active', b === btn));
      ['jewels', 'stats'].forEach((t) => {
        document.getElementById('pane-' + t).hidden = t !== state.activeTab;
      });
    });
  });

  // New / Save Build Controls & JSON File Export/Import
  document.getElementById('build-name').addEventListener('input', (e) => {
    state.buildName = e.target.value;
    setDirty(true);
  });
  document.getElementById('build-name').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); saveCurrentBuild(); e.target.blur(); }
  });
  document.getElementById('btn-new-build').addEventListener('click', createNewBuild);
  document.getElementById('btn-save-build').addEventListener('click', saveCurrentBuild);

  const shareMsg = document.getElementById('share-msg');
  document.getElementById('btn-download-json').addEventListener('click', () => {
    const snap = buildSnapshotObj();
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (snap.name.replace(/[\\/:*?"<>|]/g, '_') || 'poe2-build') + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    shareMsg.textContent = state.lang === 'en' ? 'JSON file downloaded!' : '已导出构筑 JSON 文件！';
  });

  const fileInput = document.getElementById('file-import-input');
  document.getElementById('btn-upload-json').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result || ''));
        const ok = applySnapshotObj(obj);
        shareMsg.textContent = ok
          ? (state.lang === 'en' ? 'JSON build imported!' : '已导入 JSON 构筑文件！')
          : (state.lang === 'en' ? 'Invalid build JSON.' : 'JSON 构筑文件格式无效。');
      } catch {
        shareMsg.textContent = state.lang === 'en' ? 'Failed to parse JSON.' : '无法解析该 JSON 文件。';
      }
      fileInput.value = '';
    };
    reader.readAsText(file);
  });

  // Share buttons
  document.getElementById('btn-export').addEventListener('click', () => {
    const code = exportBuildCode();
    document.getElementById('share-code').value = code;
    try { history.replaceState(null, '', '#' + code); } catch {}
    navigator.clipboard?.writeText(code).catch(() => {});
    shareMsg.textContent = state.lang === 'en' ? 'Build code exported & copied!' : '已生成构筑代码并复制到剪贴板！';
  });
  document.getElementById('btn-import').addEventListener('click', () => {
    const ok = importBuildCode(document.getElementById('share-code').value);
    shareMsg.textContent = ok
      ? (state.lang === 'en' ? 'Build imported!' : '构筑导入成功！')
      : (state.lang === 'en' ? 'Invalid build code.' : '构筑代码无效，请检查是否完整。');
  });
  document.getElementById('btn-copy-url').addEventListener('click', () => {
    const code = exportBuildCode();
    try { history.replaceState(null, '', '#' + code); } catch {}
    const url = location.href.split('#')[0] + '#' + code;
    navigator.clipboard?.writeText(url).catch(() => {});
    shareMsg.textContent = state.lang === 'en' ? 'Shareable link copied!' : '含当前构筑的链接已复制！';
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveCurrentBuild();
      return;
    }
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    const modeKey = { q: 'shared', w: 'w1', e: 'w2', r: 'w3' }[e.key.toLowerCase()];
    if (modeKey && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); setAllocationMode(modeKey); }
    else if (e.key === 'Escape') { closePopover(); hideTooltip(); }
    else if (e.key === '1') { state.lang = 'zh'; applyLanguage(); }
    else if (e.key === '2') { state.lang = 'en'; applyLanguage(); }
    else if (e.key === 'a' || e.key === 'A') { if (getAsc()) { state.viewingAsc ? fitMainTree(true) : focusAscendancy(); } }
    else if (e.key === '/' || (e.ctrlKey && e.key.toLowerCase() === 'f')) { e.preventDefault(); searchInput.focus(); searchInput.select(); }
  });

  window.addEventListener('resize', () => { resizeCanvas(); syncLeftPanelTop(); });
  new ResizeObserver(syncLeftPanelTop).observe(document.getElementById('map-hud'));

  // Boot
  state.savedBuilds = readSavedBuilds();
  resizeCanvas();
  loadSprites();

  // Try restoring build from URL hash, else start with Shadow (1.0 new class) + a clean sample overlap showcase!
  let restored = false;
  try {
    if (location.hash && location.hash.length > 10) restored = importBuildCode(location.hash);
  } catch {}

  if (!restored) {
    populateClassAndAscSelects();
    setDirty(false);
    fitMainTree(false);
  } else {
    setDirty(false);
    fitMainTree(false);
  }

  applyLanguage();
  document.getElementById('map-status').hidden = true;
})();
