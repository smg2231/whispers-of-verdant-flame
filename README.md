# Whispers of Verdant Flame

A browser farming and action RPG. Create a hero, tend a farm, fight through Whisperwood and Ember Hollow, and save your journey in one of four local save slots. It runs in any modern PC browser and needs no install and no build step.

**Play online (after deploying):** https://smg2231.github.io/whispers-of-verdant-flame/

## Features

- **4 save slots** stored in the browser (localStorage). Each slot shows name, race, level, date, gold and play time. You can delete a slot, overwrite it, or copy a **backup code** to move a save to another PC.
- **Saving:** sleep at home (writes your diary and starts the next day) or use **Save** in the Esc menu.
- **Character creator:** race, hair style and color, eye shape and color, face (mouth), skin tone, body type, height, outfit and accent colors. There is a live preview you can rotate, and custom color pickers. Your choices are drawn in-game too.
- **4 races from the design sheets**
  - **Human (Adventurer):** Kinetic Pulse, Channel Drive, Phantom Step dash, cheaper tools, Momentum Chain finisher.
  - **Elf (Windborne):** spear, Wind-Boosted Shot, Verdant Growth, faster crop growth, short dash cooldown.
  - **Fairy (Spring's Light):** Bloomfocus staff (ranged), Flower Blast, Sun Bloom heal, Glide over water, extra harvests.
  - **Nymph (Elemental Soul):** twin daggers. *Water Path* has Tidal Dagger, Magical Irrigation, water walking and a can that never runs dry. *Fire Path* has Raging Ember, Ember Nova, cheaper forging and fire resistance.
- **Farming:** till, plant, water and harvest 6 crops, each with its own seasons. Crops only grow on days they were watered, and rain waters them for you. Ship crops in the bin and get paid the next morning.
- **World:** Verdant Farm, Willowmere Village (shop, forge, villagers), Whisperwood (monsters and forage), and Ember Hollow with the Cinder Treant boss.
- **Progression:** XP and levels, weapon upgrades at the forge, a day/night cycle, seasons, and rain and snow.

## Controls

| Key | Action |
| --- | --- |
| W A S D / Arrows | Move |
| Space or J | Use tool / attack |
| 1 2 3 4 | Hoe, Watering Can, Seeds, Weapon |
| Q | Switch seed type |
| E | Talk, harvest, ship, gather, open doors |
| K / L | Race abilities |
| Shift | Dash (brief invulnerability) |
| H / T | Drink Herb Tea / Spirit Tonic |
| I or Tab | Character & bag |
| Esc | Menu (save, quit) |

## Run it on your PC

Double-click `index.html`. That's it.

## Put it online with GitHub Pages

1. Install Git (one time), then reopen PowerShell:
   ```powershell
   winget install --id Git.Git -e
   ```
2. On GitHub, create an empty repository named `whispers-of-verdant-flame`.
3. In this folder:
   ```powershell
   git init
   git add .
   git commit -m "Whispers of Verdant Flame: first playable"
   git branch -M main
   git remote add origin https://github.com/smg2231/whispers-of-verdant-flame.git
   git push -u origin main
   ```
4. On GitHub, open the repo's **Settings → Pages**. Under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then click Save.
5. After a minute the game is live at `https://smg2231.github.io/whispers-of-verdant-flame/`.

Every later `git push` updates the live game.

## Project layout

```
index.html        page, screens and HUD markup
css/style.css     all styling
js/data.js        races, abilities, crops, items, monsters, forge costs (tune the game here)
js/save.js        4-slot local save system, backup codes, save migration
js/avatar.js      procedural character renderer used by the creator and the game
js/maps.js        world maps, generated in code
js/game.js        engine: movement, farming, combat, abilities, days, rendering
js/ui.js          title, slots, character creator, HUD, shop, bin, forge, menus
```

Quick tuning:

- `WV.SEASON_DAYS` in `data.js` sets days per season (10 by default; set it to 28-30 for a longer year).
- `WV.MINUTES_PER_SECOND` sets how fast the clock runs.
- Add crops to `WV.CROPS` and they show up in the shop list if added to `WV.SHOP_STOCK`.

## Moving to React later

The game logic (`data.js`, `save.js`, `avatar.js`, `maps.js`, `game.js`) has no framework dependency. To use React (for example with Vite), keep those files as they are. Rebuild only the menus in `ui.js` as React components that call `WV.Game.start(...)`, `WV.Game.get()` and `WV.Save.*`. That needs Node.js (`winget install OpenJS.NodeJS.LTS`).
