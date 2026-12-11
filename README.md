# PoE2 1.0 Skill Tree Planner & Jewel Radius Simulator

A standalone, bilingual (简体中文 / English) Path of Exile 2 **1.0.0** passive skill tree planner and jewel radius simulator powered by official GGG `grindinggear/poe2-skilltree-export` data.

**Live Site:** https://doryani-s-institute.github.io/poe2-skilltree-planner/

## Features

- **Official PoE2 1.0.0 Passive Tree**: All 4,981 nodes (60 main jewel sockets, 38 keystones, 1,325 notables, 506 ascendancy nodes), official curved arcs, and official sprites.
- **Instant ZH / EN Switching**: Toggle cleanly between 简体中文 and English (`1` / `2` shortcuts), with full bilingual search (`/`) and 100% Chinese coverage across all 1.0 Ascendancy trees (including Duelist, Shadow, and Abyssal Lich).
- **Smart Pathing & Stats**: Shortest-path BFS allocation, cascade refund, generic `+5 Attribute` cycling (right-click), separate Passive/Ascendancy point counters, and live stat aggregation.
- **1.0 Jewel & From Nothing Simulation**: Calibrated to 1.0 `-30%` radii (`×1.2` world scale), **Baryanic Leylines (+40%)** toggle, all 8 **Controlled Metamorphosis** ring tiers, **From Nothing** keystone circles, multi-color overlap badges, and remote allocation.
- **Builds & Sharing**: Dedicated left panel for creating, saving, switching, duplicating, and deleting builds locally, plus build code, URL hash, and JSON file export/import.

## Local Rebuild

1. Clone official upstream tree data into `./upstream`:
   ```bash
   git clone --depth 1 https://github.com/grindinggear/poe2-skilltree-export.git upstream
   ```
2. Build `generated/tree-data.json` and bundle standalone `index.html`:
   ```bash
   npm run build
   ```
   Optional environment variables for external Chinese dictionaries: `POE2_05_CN_TREE`, `POE2_05_EN_TREE`, `POE2_ZH_DICT_DIR`.

## Credits

Passive skill tree data and art assets from [grindinggear/poe2-skilltree-export](https://github.com/grindinggear/poe2-skilltree-export) (Grinding Gear Games).
