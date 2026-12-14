# Whispers of Verdant Flame

A browser farming and action RPG. Create a hero, rescue a stolen dragon egg from two hunters, then farm, fight and travel through five districts to carry the egg home. Befriend and romance six characters, and save your journey in one of four local save slots. It runs in any modern PC browser and needs no install and no build step.

**Play online (once GitHub Pages is turned on, see below):** https://smg2231.github.io/whispers-of-verdant-flame/

## Story

1. **Opening (Ambrosia):** after character creation you crouch in Whisperwood and watch two hunters with a glowing Royal Blue Dragon Egg. They spot you. Defeat them (they are weak) with your starter weapon to take the egg, then flee to the town of Ambrose Hill. Old Thistle gives you the empty farm.
2. **Etheria (Persephone Hill):** talk to Elder Pell, then drive the Hollow Wraith out of the Heart Grove.
3. **Jubily (Hallow Town):** talk to Mayor Crane, then defeat Gourdlord Wick in the pumpkin patch.
4. **Fierian (Oasis Village):** talk to Warden Ozan, then defeat Captain Moraine at the hunters' camp.
5. **Verdant Steep (Ethereal Village):** beat the Frost Sentinel and place the egg on the temple altar.

Each district opens on the **World Map (M)** once the chapter before it is done, like Rune Factory's story-locked regions. Travelling takes an hour of game time.

## Features

- **Romance and bonds:** Ren (Ambrosia), Siv (Etheria), Elowen (Jubily), Kieran (Verdant Steep), Fasad (Fierian) and Avra/Avar (the Royal Dragon, after the ending). The first time you talk to one you see their full profile (art, race, home, personality, appearance, loves and hates) and a short intro. After that: talk daily, give one gift a day, unlock heart events at 3, 5 and 8 hearts (the 5-heart event reveals their secret), break curses (Siv, Elowen, Kieran), and propose with a Promise Charm.
- **Backpack (B):** your stats, five gear slots (head, body, hands, feet, accessory) and your items. It starts with **10 slots**; each slot holds a stack of one item. Key items such as the dragon egg don't take a slot. Upgrade it to 15, 20 and 30 slots at Rosalind's store in Ambrose Hill.
- **Armor:** basic gear at Rosalind's, stronger armor in each district's shop as the story opens them. Equip it from the Backpack for extra Defense, HP or SP.
- **4 save slots** stored in the browser (localStorage), with a **backup code** to move a save to another PC. Sleep at home or use **Save** in the Esc menu.
- **Character creator:** race, pronouns, hair style and color, eye shape and color, face, skin tone, body type, height and outfit colors.
- **4 races:** Human (sword), Elf (spear), Fairy (staff, flight over water) and Nymph (twin daggers, Water or Fire path), each with two abilities, a dash and race traits.
- **Farming:** till, plant, water and harvest 6 crops with their own seasons. Ship crops in the bin and get paid the next morning.
- **Progression:** XP and levels, weapon upgrades at the forge, a day/night cycle, seasons and weather.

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
| B, I or Tab | Backpack: stats, gear and items |
| M | World map and travel |
| N | Journal: story chapters and bonds |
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
js/data.js        races, abilities, crops, items, armor, backpack sizes, monsters (tune the game here)
js/save.js        4-slot local save system, backup codes, save migration
js/avatar.js      procedural character renderer used by the creator and the game
js/maps.js        farm, town, Whisperwood and Ember Hollow maps
js/pixelmaps.js   district maps (Etheria, Jubily, Fierian, Verdant Steep) and the pixel-art map painter
js/story.js       chapters, districts, bosses, shops, romance characters and bonds
js/sprites.js     character sprites recolored from the Ren sheet
js/game.js        engine: movement, farming, combat, abilities, days, rendering
js/ui.js          title, slots, creator, HUD, shops, backpack, world map, profiles, journal
assets/           painted maps, character sheets, cards and the opening cutscene
```

Quick tuning:

- `WV.SEASON_DAYS` in `data.js` sets days per season (10 by default; set it to 28-30 for a longer year).
- `WV.MINUTES_PER_SECOND` sets how fast the clock runs.
- Add crops to `WV.CROPS` and they show up in the shop list if added to `WV.SHOP_STOCK`.

## Moving to React later

The game logic (`data.js`, `save.js`, `avatar.js`, `maps.js`, `game.js`) has no framework dependency. To use React (for example with Vite), keep those files as they are. Rebuild only the menus in `ui.js` as React components that call `WV.Game.start(...)`, `WV.Game.get()` and `WV.Save.*`. That needs Node.js (`winget install OpenJS.NodeJS.LTS`).
