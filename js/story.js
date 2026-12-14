// Story chapters, districts that open as the story goes on, romanceable
// characters and the friendship ("bond") system. From the design document.

// ---------- new items ----------
Object.assign(WV.ITEMS, {
  dragon_egg:      { name: 'Royal Blue Dragon Egg', type: 'key', price: 0, color: '#2f6fd6', desc: 'Warm and humming, blue and gold. It belongs in Verdant Steep.' },
  promise_charm:   { name: 'Promise Charm', type: 'key', price: 0, buy: 3000, color: '#ff7aa8', desc: 'Offer it to someone at 8+ hearts to ask them to be your partner.' },
  revival_potion:  { name: 'Revival Potion', type: 'key', price: 0, buy: 2500, color: '#ff5a7a', desc: 'Said to call a spirit back into flesh.' },
  flower_bouquet:  { name: 'Flower Bouquet', type: 'gift', price: 60, buy: 150, color: '#f2a7c3', desc: 'A hand-tied bunch of spring flowers.' },
  honey:           { name: 'Wild Honey', type: 'gift', price: 40, buy: 120, color: '#f5b942', desc: 'Golden and sweet.' },
  poetry_book:     { name: 'Poetry Book', type: 'gift', price: 80, buy: 240, color: '#6a8fd0', desc: 'Verses about rivers and longing.' },
  silver_strings:  { name: 'Silver Harp Strings', type: 'gift', price: 150, buy: 600, color: '#dfe5ea', desc: 'Fine strings that ring like moonlight.' },
  magic_scroll:    { name: 'Magical Scroll', type: 'gift', price: 120, buy: 400, color: '#e8d8a8', desc: 'Old runes that shimmer when read.' },
  antique_book:    { name: 'Antique Book', type: 'gift', price: 110, color: '#8a5a3a', desc: 'Dusty, leather-bound and centuries old.' },
  stone_carving:   { name: 'Stone Carving', type: 'gift', price: 150, buy: 450, color: '#a8a8b4', desc: 'A little mountain fox, carved from granite.' },
  sushi:           { name: 'Oasis Sushi', type: 'gift', price: 120, buy: 320, color: '#ff8a6a', desc: 'Fresh fish from the oasis.' },
  coffee:          { name: 'Desert Coffee', type: 'gift', price: 30, buy: 80, color: '#4a2a1a', desc: 'Strong enough to wake a dragon. (Do not.)' },
  feather_earring: { name: 'Feather Earring', type: 'gift', price: 200, buy: 550, color: '#d8b45a', desc: 'A golden feather on a fine chain.' },
  gold_bracelet:   { name: 'Gold Bracelet', type: 'gift', price: 350, buy: 900, color: '#f5c542', desc: 'Heavy, gleaming and very extravagant.' },
  warm_cocoa:      { name: 'Warm Cocoa', type: 'potion', price: 40, buy: 100, heal: 30, color: '#7a4a2a', desc: 'Sweet and warm. Restores 30 HP.' },
  moon_dew:        { name: 'Moon Dew', type: 'forage', price: 70, color: '#bff8ff' },
  white_lily:      { name: 'White Lily', type: 'forage', price: 90, color: '#ffffff' },
  snow_crystal:    { name: 'Snow Crystal', type: 'forage', price: 80, color: '#d8f2ff' },
  winter_berries:  { name: 'Winter Berries', type: 'forage', price: 60, color: '#c0304a' },
  desert_nuts:     { name: 'Desert Nuts', type: 'forage', price: 30, color: '#b08050' },
  aloe:            { name: 'Aloe', type: 'forage', price: 40, color: '#6fbf8a' },
  coconut:         { name: 'Coconut', type: 'forage', price: 50, color: '#8a6a3a' },
  white_fox_fur:   { name: 'White Fox Fur', type: 'material', price: 120, color: '#f4f8fc' },
  gold_nugget:     { name: 'Gold Nugget', type: 'material', price: 300, color: '#f5c542' },
  raw_crystal:     { name: 'Raw Crystal', type: 'material', price: 200, color: '#b08af0' },
  mana_shard:      { name: 'Mana Shard', type: 'material', price: 70, color: '#6fe6e8' },
  ecto_wisp:       { name: 'Ecto Wisp', type: 'material', price: 50, color: '#c8c0f0' },
  scarab_shell:    { name: 'Scarab Shell', type: 'material', price: 80, color: '#3fa08a' }
});

// ---------- shops (one per district) ----------
WV.SHOPS = {
  rosalind: { title: "Rosalind's General Store", stock: WV.SHOP_STOCK.concat(['flower_bouquet', 'honey', 'promise_charm', 'leather_cap', 'traveler_coat', 'work_gloves', 'trail_boots']) },
  mirelle:  { title: "Mirelle's Mana Stall", stock: ['silver_strings', 'magic_scroll', 'poetry_book', 'herb_tea', 'spirit_tonic', 'mana_circlet', 'fairy_silk_vest'] },
  hazel:    { title: "Hazel's Apothecary", stock: ['revival_potion', 'warm_cocoa', 'poetry_book', 'herb_tea', 'spirit_tonic', 'ghostweave_cloak', 'lantern_charm'] },
  saffi:    { title: "Saffi's Oasis Bazaar", stock: ['sushi', 'coffee', 'feather_earring', 'gold_bracelet', 'herb_tea', 'spirit_tonic', 'desert_wraps', 'sandstride_boots', 'scarab_mail'] },
  sela:     { title: "Sela's Mountain Goods", stock: ['stone_carving', 'warm_cocoa', 'frostleaf_seed', 'herb_tea', 'spirit_tonic', 'frost_helm', 'snowfur_boots', 'dragonscale_ring'] }
};

// ---------- monsters ----------
WV.HUNTER_LOOK = { race: 'human', skin: '#d9a77f', hair: '#3a2a22', eyes: '#2f2a26', hairStyle: 'shaggy', body: 'sturdy', height: 1.06, outfit: '#4a4036', outfit2: '#3a3028' };
WV.HUNTER2_LOOK = { race: 'human', skin: '#c98a5a', hair: '#6b4a2e', eyes: '#2f2a26', hairStyle: 'ponytail', body: 'average', height: 1.02, outfit: '#5a5040', outfit2: '#3a3028', extras: ['ears'] };
WV.CAPTAIN_LOOK = { race: 'human', skin: '#e0b08a', hair: '#8a8a94', eyes: '#c0392b', hairStyle: 'long', body: 'sturdy', height: 1.1, outfit: '#7a1e28', outfit2: '#2a2228' };
(function () {
  const M = WV.MONSTERS;
  M.mossling.shape = 'slime'; M.hare.shape = 'hare'; M.wisp.shape = 'wisp'; M.golemite.shape = 'golem';
  Object.assign(M.treant, { shape: 'treant', flag: 'bossDefeated', lines: ['The Cinder Treant crumbles to embers. A Verdant Heart pulses with green flame in the ashes.', 'Whispers of the forest grow calm.'] });
  Object.assign(M, {
    garr:       { name: 'Hunter Garr', hp: 22, atk: 4, spd: 0.95, xp: 20, r: 12, color: '#5a4a3a', drop: ['herb_tea', 1], aggro: 12, shape: 'human', shoot: 3.4, look: WV.HUNTER_LOOK },
    lisk:       { name: 'Hunter Lisk', hp: 18, atk: 3, spd: 1.05, xp: 20, r: 12, color: '#5a4a3a', drop: ['wild_herb', 1], aggro: 12, shape: 'human', shoot: 3.0, look: WV.HUNTER2_LOOK },
    hunter:     { name: 'Egg Hunter', hp: 55, atk: 9, spd: 1.25, xp: 30, r: 12, color: '#5a4a3a', drop: ['herb_tea', 0.4], aggro: 10, shape: 'human', shoot: 2.4, look: WV.HUNTER_LOOK },
    manasprite: { name: 'Mana Sprite', hp: 46, atk: 10, spd: 1.7, xp: 18, r: 11, color: '#6fe6e8', drop: ['mana_shard', 0.5], aggro: 7, shape: 'wisp', pal: ['#e0ffff', '#3fd0d8', '#7fe8f0', '#0a3a4a'] },
    thornling:  { name: 'Thornling', hp: 60, atk: 11, spd: 1.0, xp: 20, r: 12, color: '#5a8fb0', drop: ['moon_dew', 0.25], aggro: 5, shape: 'slime', pal: ['#2a4f6a'] },
    manawraith: { name: 'Hollow Wraith', hp: 900, atk: 16, spd: 0.75, xp: 450, r: 30, color: '#3a2a5a', drop: ['raw_crystal', 1], aggro: 12, boss: true, flag: 'wraithDown', gold: 2500, shape: 'treant', pal: ['#2a2a4a', '#3a3a62', '#1a1a30', '#e0ffff', '#3fd0d8', '#bff8ff'], bolt: '#6fe6e8' },
    shade:      { name: 'Lantern Shade', hp: 70, atk: 13, spd: 1.6, xp: 26, r: 11, color: '#a898d0', drop: ['ecto_wisp', 0.5], aggro: 7, shape: 'wisp', pal: ['#ffffff', '#8a7ac0', '#c8c0f0', '#2a1a4a'] },
    gourdling:  { name: 'Gourdling', hp: 90, atk: 14, spd: 1.1, xp: 28, r: 13, color: '#e0782a', drop: ['antique_book', 0.15], aggro: 5, shape: 'slime', pal: ['#3a6a2a'] },
    gourdlord:  { name: 'Gourdlord Wick', hp: 1400, atk: 20, spd: 0.8, xp: 700, r: 32, color: '#e0782a', drop: ['gold_nugget', 1], aggro: 12, boss: true, flag: 'gourdDown', gold: 3500, shape: 'treant', pal: ['#3a2a1a', '#4a3a22', '#2a1a10', '#fff0a0', '#ff8a2a', '#ffd04a'], bolt: '#ff9a3a', fire: true },
    scarab:     { name: 'Sand Scarab', hp: 110, atk: 16, spd: 1.0, xp: 34, r: 14, color: '#3fa08a', drop: ['scarab_shell', 0.5], aggro: 6, shape: 'golem', pal: ['#2a6a5a', '#3fa08a', '#1f5a4a', '#ffd04a'] },
    captain:    { name: 'Captain Moraine', hp: 1700, atk: 22, spd: 1.2, xp: 900, r: 16, color: '#8c2f39', drop: ['gold_bracelet', 1], aggro: 12, boss: true, flag: 'captainDown', gold: 4000, shape: 'human', scale: 1.3, shoot: 1.4, look: WV.CAPTAIN_LOOK, bolt: '#ffd04a' },
    snowfox:    { name: 'Snow Fox', hp: 120, atk: 17, spd: 2.3, xp: 40, r: 11, color: '#f4f8fc', drop: ['white_fox_fur', 0.45], aggro: 7, shape: 'hare', pal: ['#a8c8e0'] },
    frostling:  { name: 'Frostling', hp: 150, atk: 19, spd: 1.0, xp: 42, r: 13, color: '#bfe4f4', drop: ['snow_crystal', 0.4], aggro: 5, shape: 'slime', pal: ['#7ab4d8'] },
    sentinel:   { name: 'Frost Sentinel', hp: 2400, atk: 26, spd: 0.7, xp: 1400, r: 28, color: '#bfe4f4', drop: ['raw_crystal', 1], aggro: 12, boss: true, flag: 'sentinelDown', gold: 6000, shape: 'golem', pal: ['#7a8aa8', '#bfe4f4', '#5a6a88', '#3fb6e0'], bolt: '#bfe8ff' }
  });
})();

// ---------- districts: each opens when its chapter begins ----------
WV.DISTRICTS = [
  { id: 'ambrosia', name: 'Ambrosia', place: 'Ambrose Hill', theme: 'Spring Forest', color: '#6fae4a', chapter: 1,
    blurb: 'Your farm, the village of Ambrose Hill and the deep green Whisperwood.',
    dest: [{ label: 'Verdant Farm', map: 'farm', x: 18.5, y: 12.2 }, { label: 'Ambrose Hill', map: 'town', x: 3, y: 13 }, { label: 'Whisperwood', map: 'forest', x: 18.5, y: 44.5 }] },
  { id: 'etheria', name: 'Etheria', place: 'Persephone Hill', theme: 'Mana Forest', color: '#3fd0d8', chapter: 2,
    blurb: 'Glowing mana pools and fairy lore beneath a blue canopy.', dest: [{ label: 'Persephone Hill', map: 'etheria', x: 24, y: 29 }] },
  { id: 'jubily', name: 'Jubily', place: 'Hallow Town', theme: 'Haunted Autumn Woods', color: '#e0782a', chapter: 3,
    blurb: 'Pumpkin magic, creaking graves and an abandoned library.', dest: [{ label: 'Hallow Town', map: 'jubily', x: 3, y: 16 }] },
  { id: 'fierian', name: 'Fierian', place: 'Oasis Village', theme: 'Desert & Volcano', color: '#e0b060', chapter: 4,
    blurb: 'Sun-baked dunes, an oasis and volcanic secrets.', dest: [{ label: 'Oasis Village', map: 'fierian', x: 24, y: 29 }] },
  { id: 'steep', name: 'Verdant Steep', place: 'Ethereal Village', theme: 'Snowy Peaks', color: '#9fd0ea', chapter: 5,
    blurb: 'Frozen ruins and the temple of the Royal Dragon.', dest: [{ label: 'Ethereal Village', map: 'steep', x: 24, y: 29 }] }
];
WV.CHAPTERS = ['', 'The Royal Blue Egg', 'Mana Pools of Persephone Hill', 'Lanterns of Hallow Town', 'Ashes of the Oasis', 'Return to Verdant Steep', 'Epilogue'];
WV.MAP_DISTRICT = { farm: 'ambrosia', town: 'ambrosia', forest: 'ambrosia', hollow: 'ambrosia', etheria: 'etheria', jubily: 'jubily', fierian: 'fierian', steep: 'steep' };

// ---------- romanceable characters ----------
const FLOWERS = ['flower_bouquet', 'lavender', 'wild_lavender', 'sunbloom', 'white_lily'];
WV.ROMANCE = {
  ren: {
    name: 'Ren', pronouns: 'He/Him', race: 'Human', district: 'Ambrosia', where: 'Ambrose Hill', location: 'A quiet glade near your farm',
    personality: 'Shy, kind-hearted, deeply connected to nature', vibe: 'A gentle woodcutter with a humble spirit; totally oblivious to flirting.',
    appearance: 'Tall, tan skin, brown hair, green eyes, light freckles. A simple tank top, shorts, boots and a leaf accessory.',
    secret: 'He was cursed into a magical sleep for three years.',
    loves: ['flower_bouquet', 'honey', 'poetry_book'], likes: ['moonradish', 'dewberry', 'wild_herb', 'glowshroom', 'herb_tea'], hates: ['coffee'],
    art: 'assets/ren_profile.jpg', card: 'assets/card_ren.jpg', bg: '#4f8a3c',
    look: { race: 'human', skin: '#c98a5a', hair: '#6b4226', eyes: '#3f8a3c', hairStyle: 'shaggy', body: 'average', height: 1.06, outfit: '#ece4d4', outfit2: '#5f6b3a', leaf: true },
    intro: [
      'Oh! Sorry. I didn\'t hear you over the axe. I\'m Ren. I cut wood in this glade... well, mostly I talk to the trees.',
      'You\'re the one who took over the old farm? It\'s nice to see smoke from that chimney again.',
      'If you ever need firewood, or someone to sit by the fire with... I\'m usually here. The robins keep me company.'
    ],
    lines: [
      ['The oaks are restless today. Maybe it\'ll rain.', 'I found a robin\'s nest this morning. Three blue eggs!', 'Do you like poetry? I... read some. Out loud. To the trees.'],
      ['You came by again. I was hoping you would.', 'I carved a little fox from birch. It\'s for... never mind. It\'s for you.', 'Your crops look happy. You can tell, if you listen.'],
      ['When I\'m with you, the forest feels quieter. In a good way.', 'Three years asleep, and I woke up just in time to meet you. Funny how that works.', 'Stay for the sunset? The light here turns everything gold.']
    ],
    gift: { love: 'For me? This is... this is wonderful. Thank you. Really.', like: 'Oh, that\'s kind of you. Thanks!', neutral: 'Thank you. I\'ll find a use for it.', hate: 'Ah... I\'m sure someone will like this. Just not me, sorry.' },
    events: [
      { h: 3, lines: ['Ren leads you to a hidden spring behind the glade.', 'Ren: "I\'ve never shown anyone this place. The water stays warm, even in winter."', 'Ren: "...I don\'t know why I wanted you to see it. I just did."'] },
      { h: 5, reveal: true, lines: ['Ren sits on a stump, turning his axe over in his hands.', 'Ren: "I should tell you something. Three years ago I fell asleep under that big oak... and I didn\'t wake up."', 'Ren: "A curse, the fairies said. Three whole years. Everyone I knew had moved away."', 'Ren: "Sometimes I\'m scared I\'ll close my eyes and lose another three. But lately... I have a reason to wake up."'] },
      { h: 8, lines: ['At sunset, Ren tucks a fresh leaf into your hair.', 'Ren: "There. Now we match."', 'Ren: "Wait. Was that... was that flirting? Did I just flirt?"'] }
    ],
    propose: ['Ren stares at the Promise Charm, ears turning red.', 'Ren: "You want... me? The guy who talks to trees?"', 'Ren: "Yes. Yes! I\'ll bring my axe. And the robins, probably."']
  },
  siv: {
    name: 'Siv', pronouns: 'She/Her', race: 'Forest Nymph', district: 'Etheria', where: 'Persephone Hill', location: 'A hidden rock club deep in the forest',
    personality: 'Poetic and aloof, but deeply caring once opened up', vibe: 'Quietly intense, artistic, soft tsundere energy with fierce loyalty underneath.',
    appearance: 'Light pink skin, long blonde hair, violet eyes. A crop top, green denim shorts and combat boots.',
    secret: 'She is bound by oath to the forest, and only a mended harp and a white lily can free her.',
    loves: ['moon_dew', 'silver_strings', 'magic_scroll'], likes: ['white_lily', 'poetry_book', 'mana_shard', 'glowshroom'], hates: ['coffee', 'honey'],
    art: 'assets/siv_profile.jpg', card: 'assets/card_siv.jpg', bg: '#8a6cc8',
    look: { race: 'human', skin: '#f2b8c0', hair: '#f0d68c', eyes: '#8a6cc8', hairStyle: 'long', body: 'slim', height: 1.0, outfit: '#2a2428', outfit2: '#5a7a52', extras: ['ears'] },
    curse: { need: { silver_strings: 1, white_lily: 1 }, label: 'Mend her harp',
      lines: ['You hand Siv the silver strings and a white lily.', 'She restrings the old harp without a word, then plays. The whole forest goes still.', 'Light rises from the moss like fireflies. Something old and heavy lifts from her shoulders.', 'Siv: "The oath... it\'s gone. I\'m free. You did that."', 'Siv: "Don\'t look at me like that. I\'m not crying. It\'s pollen."'] },
    intro: [
      '...You found the club. Nobody finds the club.',
      'I\'m Siv. I write songs here, where the forest can\'t hear them. Don\'t make it weird.',
      'If you\'re staying, sit. If you\'re talking, talk quietly. The moss is listening.'
    ],
    lines: [
      ['Hm. You again. ...That\'s not a complaint.', 'Moonlight tastes different here. Don\'t ask how I know.', 'I\'m not sulking. I\'m composing.'],
      ['I wrote a verse about a farmer. It\'s not about you. Mostly.', 'You can stay a little longer. The song needs an audience.', 'Your boots are muddy. ...Sit anyway.'],
      ['When I play now, I think of you. It\'s ruining my brooding reputation.', 'Stay. ...Please. I said it. Happy?', 'Every song I write ends with your name. It\'s a problem.']
    ],
    gift: { love: '...Where did you even find this? Ugh. Thank you. Don\'t tell anyone I smiled.', like: 'Hm. Not bad. I\'ll keep it.', neutral: 'Okay. Thanks, I guess.', hate: 'Is this a joke? Take it back.' },
    events: [
      { h: 3, lines: ['Siv plays you a song on an old harp. One string is missing, and the melody stumbles there every time.', 'Siv: "Silver strings are rare. Not that I need them. It\'s fine. It\'s fine."'] },
      { h: 5, reveal: true, lines: ['Siv: "You want to know why I never leave this forest?"', 'Siv: "When I was small, the oak spirit saved my life. The price was an oath: guard Etheria\'s heart, forever."', 'Siv: "The old songs say a mended harp and a white lily could break it. But who would go to that trouble for me?"'] },
      { h: 8, lines: ['Under the glowing canopy, Siv takes your hand without looking at you.', 'Siv: "Don\'t say anything. Just... stay like this a minute."'] }
    ],
    propose: ['Siv looks at the charm for a long time.', 'Siv: "You\'re serious. You actually..."', 'Siv: "Fine. Yes. Obviously yes. Stop grinning, it\'s embarrassing."']
  },
  elowen: {
    name: 'Elowen', pronouns: 'She/Her', race: 'Ghost', district: 'Jubily', where: 'Hallow Town', location: 'An abandoned, haunted library',
    personality: 'Calm, intellectual, wise beyond her years and quietly lonely', vibe: 'Smells like old books and chamomile tea; her laugh only comes out when you least expect it.',
    appearance: 'As a ghost: pale and see-through, ash-gray hair, red eyes, floating books. As a human: cozy red sweater dress, beanie, boots, glasses, black wolf-cut hair, red eyes.',
    secret: 'She is a ghost who can become human again with a Revival Potion.',
    loves: ['antique_book', 'warm_cocoa', 'herb_tea', 'moon_dew'], likes: ['poetry_book', 'magic_scroll', 'wild_lavender', 'lavender'], hates: ['coffee', 'gourd'],
    card: 'assets/card_elowen.jpg', bg: '#8c2f39',
    look: { race: 'human', skin: '#e4e8f0', hair: '#9aa0a8', eyes: '#c0392b', hairStyle: 'long', body: 'slim', height: 0.98, outfit: '#c8ccd8', outfit2: '#a8aebc', extras: ['ghost', 'books'] },
    lookHuman: { race: 'human', skin: '#f6d9bd', hair: '#1e1a1a', eyes: '#c0392b', hairStyle: 'shaggy', body: 'slim', height: 0.98, outfit: '#a8323a', outfit2: '#8c2a30', extras: ['beanie', 'glasses'] },
    curse: { need: { revival_potion: 1 }, label: 'Offer the Revival Potion',
      lines: ['You offer Elowen the Revival Potion. She hesitates, then drinks.', 'Pages whirl around her in a storm of light. Warmth floods into her hands, her cheeks, her eyes.', 'Elowen: "I can feel the floor. I can feel... cold. And my heartbeat. It\'s so loud."', 'Elowen: "First things first. I am going to drink an entire pot of tea."'] },
    intro: [
      'Oh. You can see me? ...Most visitors scream. You\'re welcome to, if it helps.',
      'I\'m Elowen. I look after these books. They\'ve outlived their readers, and so, it seems, have I.',
      'If you\'re quiet, you may stay. I\'ll put the kettle on. Out of habit. I can\'t drink it anymore.'
    ],
    lines: [
      ['This shelf is poetry. That one is curses. Please don\'t mix them up.', 'The moon is full tonight. It\'s the only light I can still feel.', 'Mind the third stair. It screams.'],
      ['I saved a chair for you. Nobody else sits in it. Nobody else comes.', 'I read your farm\'s history. Did you know it was once an orchard?', 'You make the library feel less like a tomb.'],
      ['If I had a heartbeat, I think it would be racing.', 'Stay until the candles burn down? I like hearing you breathe. That came out strangely.', 'You\'re my favorite chapter.']
    ],
    gift: { love: 'Oh... oh, this is perfect. You remembered.', like: 'How thoughtful. Thank you.', neutral: 'I\'ll shelve it somewhere safe.', hate: 'I think I\'ll pretend I didn\'t see this.' },
    events: [
      { h: 3, lines: ['Elowen shows you a book with a pressed flower inside.', 'Elowen: "Someone gave me this, a very long time ago. I don\'t remember who. I remember being happy."'] },
      { h: 5, reveal: true, lines: ['Elowen: "You\'ve probably noticed I\'m... translucent."', 'Elowen: "There is an old recipe in the restricted section. A Revival Potion. It could make me whole again."', 'Elowen: "Hazel the apothecary might be able to brew one. They\'re terribly expensive. Please don\'t feel you must."'] },
      { h: 8, lines: ['Elowen reads to you by candlelight until her voice goes soft.', 'Elowen: "If I could choose one page to live on forever, it would be this one."'] }
    ],
    propose: ['Elowen sets down her book very carefully.', 'Elowen: "I spent a hundred years alone in this library. I thought my story was finished."', 'Elowen: "Yes. Let\'s write the next one together."']
  },
  kieran: {
    name: 'Kieran', pronouns: 'He/Him', race: 'Wolfkin', district: 'Verdant Steep', where: 'Ethereal Village', location: 'A secluded sculptor\'s lodge in the mountains',
    personality: 'Warm, steady and quietly noble, deeply tied to the mountain', vibe: 'The comforting mountain guide who teaches you how to build a fire... then blushes when you thank him.',
    appearance: 'Tall and soft-featured, white hair, blue eyes, wolf ears and tail. Layered winter gear.',
    secret: 'Every night he is cursed to become a Spectral Hound. White fox fur and winter berries can free him.',
    loves: ['snow_crystal', 'stone_carving', 'herb_tea'], likes: ['frostleaf', 'warm_cocoa', 'winter_berries', 'raw_crystal'], hates: ['coffee', 'sushi'],
    card: 'assets/card_kieran.jpg', bg: '#2f4f7a',
    look: { race: 'human', skin: '#f1d9c5', hair: '#eef2f8', eyes: '#3f8fd6', hairStyle: 'shaggy', body: 'sturdy', height: 1.08, outfit: '#2f4f7a', outfit2: '#5a6070', extras: ['wolf', 'scarf'] },
    curse: { need: { white_fox_fur: 1, winter_berries: 1 }, label: 'Break the night curse',
      lines: ['You give Kieran white fox fur and winter berries.', 'He weaves them into a charm by the fire, the way the old mountain songs describe.', 'At sunset he waits, fists clenched... and nothing happens. No howl. No shadow.', 'Kieran: "It\'s night. And I\'m still me."', 'Kieran: "I haven\'t seen the stars with my own eyes in years. Will you watch them with me?"'] },
    intro: [
      'Easy there, the path\'s icy. Here, stand by the fire.',
      'Kieran. I carve stone, and I keep travelers from freezing on the Steep.',
      'If you\'re heading for the temple, come back down before dark. Promise me that.'
    ],
    lines: [
      ['The mountain\'s calm today. Good day for carving.', 'Keep your hands moving in the cold. Here, take my gloves.', 'You can tell a storm\'s coming when the ravens go quiet.'],
      ['I carved something. A little farmhouse. Is it... is it yours? It might be yours.', 'You came all this way to see me? In the snow?', 'Sit closer to the fire. You\'re shivering.'],
      ['The lodge feels empty when you leave.', 'I used to dread nightfall. Now I dread you walking away.', 'You make the whole mountain feel warm.']
    ],
    gift: { love: 'You... thank you. I\'ll treasure this. Really.', like: 'That\'s kind. Thank you.', neutral: 'Thanks. I\'ll put it by the hearth.', hate: 'Ah. Hm. I appreciate the thought.' },
    events: [
      { h: 3, lines: ['Kieran teaches you how to build a proper fire, stick by stick.', 'You thank him. He turns away quickly, and his tail wags once before he catches it.'] },
      { h: 5, reveal: true, lines: ['Kieran: "You saw the hound, didn\'t you. The one with my eyes."', 'Kieran: "A curse. Every night, I become a Spectral Hound and wander the peaks until dawn."', 'Kieran: "The old songs say white fox fur and winter berries, woven together, can break it. Snow foxes are fierce, though."'] },
      { h: 8, lines: ['Kieran wraps his scarf around you, then his arms.', 'Kieran: "Just so you don\'t freeze. That\'s the only reason."', 'He is very warm, and a very bad liar.'] }
    ],
    propose: ['Kieran\'s ears flatten, then stand straight up.', 'Kieran: "I don\'t have much. A lodge, some chisels, a lot of snow."', 'Kieran: "But everything I have is yours. Yes."']
  },
  fasad: {
    name: 'Fasad', pronouns: 'He/Him', race: 'Skyborn', district: 'Fierian', where: 'Oasis Village', location: 'A desert shrine near the volcanic cliffs',
    personality: 'Bold, confident and theatrical. Self-absorbed, but deeper than he seems', vibe: 'The peacock who flirts with everyone... until you humble him.',
    appearance: 'Golden-brown skin, brown fluffy hair, tan wings, black nails. Sleek white clothing with gold accents and desert flair.',
    secret: 'He is cursed never to fly until he learns to see beauty in others, not just himself. (Flies at 3+ hearts.)',
    loves: ['feather_earring', 'gold_bracelet', 'desert_nuts', 'aloe', 'coconut'], likes: ['gold_nugget', 'sushi', 'raw_crystal', 'coffee'], hates: FLOWERS,
    card: 'assets/card_fasad.jpg', bg: '#c8a040',
    look: { race: 'human', skin: '#b07a4a', hair: '#7a4a26', eyes: '#d8a030', hairStyle: 'shaggy', body: 'average', height: 1.04, outfit: '#f4f1ea', outfit2: '#d8b45a', extras: ['featherwings'] },
    intro: [
      'Ah! An admirer. Don\'t be shy. Everyone stares.',
      'Fasad, keeper of the Sunspire Shrine, jewel of the dunes. You may bask.',
      'The wings? Decorative, obviously. ...Why are you looking at me like that?'
    ],
    lines: [
      ['Do you think the sun rises for me, or do I rise for the sun? Trick question. Both.', 'I polished the shrine today. Mostly the parts I can see my reflection in.', 'Flowers? Too fragile. Like most people.'],
      ['You know, your face is... not unpleasant. There. A compliment.', 'You keep coming back. I suppose I\'m worth the walk.', 'I noticed you helped the old merchant today. That was... nice.'],
      ['I used to only see myself in the mirror. Now I see you in everything.', 'Fly with me later? I promise not to show off. Much.', 'You humbled me. Nobody\'s ever done that. Don\'t stop.']
    ],
    gift: { love: 'Finally, someone with taste! ...Thank you. Truly.', like: 'Acceptable. I\'ll allow it.', neutral: 'Hm. It\'s fine, I suppose.', hate: 'Flowers? To me? They wilt in a day. Take them away.' },
    events: [
      { h: 3, fly: true, lines: ['Fasad is admiring himself in a pool when a stray kitten wanders up. Without thinking, he shelters it from the sun with his wing.', 'Fasad: "Well, aren\'t you a brave little thing. Beautiful eyes, too."', 'A gust lifts him off the ground. Then higher. His wings are beating.', 'Fasad: "I\'m... flying? I\'m FLYING! Did you see? Of course you saw! Everyone, look!"', 'Fasad: "...Thank you. I think you\'re the reason."'] },
      { h: 5, reveal: true, lines: ['Fasad: "Shall I tell you a secret? I couldn\'t fly. Not for years."', 'Fasad: "The desert spirit cursed me. Grounded, until I saw beauty in someone other than myself."', 'Fasad: "Turns out all I needed was the right someone to look at."'] },
      { h: 8, lines: ['Fasad carries you above the dunes at sunset.', 'Fasad: "From up here, the whole world looks like gold. You still outshine it."'] }
    ],
    propose: ['Fasad gasps theatrically, then goes completely quiet.', 'Fasad: "For once in my life I don\'t have a clever line."', 'Fasad: "Yes. A thousand times yes. Let\'s tell absolutely everyone."']
  },
  avra: {
    name: 'Avra', pronouns: 'She/Her', race: 'Royal Dragon', district: 'Verdant Steep', where: 'Royal Dragon Temple', location: 'The temple at the peak of Verdant Steep',
    personality: 'Gruff and proud, but secretly protective and tender as trust grows', vibe: 'The noble guardian learning to trust again. Enemies fear them; they would burn the world for you.',
    appearance: 'Dragon form: majestic, massive, blue-scaled and horned. Human form: tall and regal with blue hair and emerald eyes.',
    secret: 'The egg you returned was their own child. Avra has not trusted a mortal in a thousand years.',
    loves: ['gold_nugget', 'raw_crystal', 'gold_bracelet', 'feather_earring', 'sushi'], likes: ['emberroot', 'moonradish', 'snow_crystal'], hates: ['honey', 'warm_cocoa', 'coffee', 'dewberry'],
    card: 'assets/card_avra.jpg', bg: '#1f3f7a', endgame: true,
    look: { race: 'human', skin: '#ecd8cc', hair: '#2f5fc8', eyes: '#2fae6a', hairStyle: 'long', body: 'average', height: 1.1, outfit: '#1e2a48', outfit2: '#2a6a5a', extras: ['horns'] },
    lookMale: { race: 'human', skin: '#ecd8cc', hair: '#2f5fc8', eyes: '#2fae6a', hairStyle: 'shaggy', body: 'sturdy', height: 1.1, outfit: '#1e2a48', outfit2: '#2a6a5a', extras: ['horns'] },
    intro: [
      'So. The egg-carrier returns.',
      'Don\'t look at me like that. I\'m not grateful. ...I am a little grateful.',
      'Sit, if you must. Tell me about this farm of yours. And do not bring me sweets.'
    ],
    lines: [
      ['Mortals. Always so small, always so loud.', 'My child sleeps well. Your doing, I suppose.', 'Gold is the only honest thing in this world.'],
      ['You came back. I did not say I wanted you to. I also did not say I didn\'t.', 'If anyone threatens you, give me their name.', 'I flew over your farm today. The crops are crooked. Fix them.'],
      ['A thousand years I guarded this peak alone. I don\'t want to anymore.', 'Stay. That\'s not a request. ...It is a request.', 'I would burn the sky for you. Please don\'t make me.']
    ],
    gift: { love: 'Hmph. You know what I like. ...I\'ll keep it close.', like: 'Adequate. Hoarded.', neutral: 'What is this. Fine.', hate: 'SWEETS? You dare? ...Leave it. Leave.' },
    events: [
      { h: 3, lines: ['Avra lets you sit beside the sleeping hatchling.', 'Avra: "If you wake it, I eat you." A pause. "...That was a joke. Mostly."'] },
      { h: 5, reveal: true, lines: ['Avra: "The humans who took my egg were not the first to betray me."', 'Avra: "A thousand years ago I trusted a mortal. They sold my hoard and my name. I swore never again."', 'Avra: "And then you walked up a mountain carrying my child."'] },
      { h: 8, lines: ['Avra shifts into dragon form and curls around you against the wind.', 'Avra: "Warm enough? Don\'t answer. You\'re staying here until you are."'] }
    ],
    propose: ['Avra stares at the charm, then at you, then at the charm.', 'Avra: "You offer a dragon a trinket."', 'Avra: "...It is the finest thing in my hoard. Yes."']
  }
};

// ---------- bonds (friendship & romance) ----------
WV.Bonds = (function () {
  function rec(w, id) {
    w.bonds = w.bonds || {};
    return w.bonds[id] || (w.bonds[id] = { pts: 0, met: false, talk: '', gift: '', ev: [], cured: false, partner: false, fly: false, secret: false });
  }
  function hearts(r) { return Math.min(10, Math.floor(r.pts / 100)); }
  function day(w) { return w.year + '-' + w.season + '-' + w.day; }
  function add(r, n) { r.pts = Math.max(0, Math.min(1000, r.pts + n)); }
  function nameOf(id, w) { return id === 'avra' && w.avraGender === 'm' ? 'Avar' : WV.ROMANCE[id].name; }
  function pronounsOf(id, w) { return id === 'avra' ? (w.avraGender === 'm' ? 'He/Him' : 'She/Her') : WV.ROMANCE[id].pronouns; }
  function lookOf(id, w) {
    const C = WV.ROMANCE[id], r = rec(w, id);
    let L = C.look;
    if (id === 'elowen' && r.cured) L = C.lookHuman;
    if (id === 'avra' && w.avraGender === 'm') L = C.lookMale;
    if (id === 'fasad' && r.fly) L = Object.assign({}, L, { fly: true });
    return L;
  }
  function partner(w) { for (const id in (w.bonds || {})) if (w.bonds[id].partner) return id; return null; }
  function talk(w, id) {
    const C = WV.ROMANCE[id], r = rec(w, id), h = hearts(r);
    const pool = h >= 7 ? C.lines[2] : h >= 3 ? C.lines[1] : C.lines[0];
    const line = pool[(w.day + w.season * 3 + r.pts) % pool.length];
    let gained = 0;
    if (r.talk !== day(w)) { r.talk = day(w); add(r, 20); gained = 20; }
    return { line: line, gained: gained };
  }
  function reaction(id, item) {
    const C = WV.ROMANCE[id], it = WV.ITEMS[item];
    if (C.loves.indexOf(item) >= 0) return 'love';
    if (C.hates.indexOf(item) >= 0) return 'hate';
    if (C.likes.indexOf(item) >= 0 || it.type === 'crop' || it.type === 'gift') return 'like';
    return 'neutral';
  }
  function gift(w, id, item) {
    const r = rec(w, id);
    if (r.gift === day(w)) return { already: true };
    const kind = reaction(id, item);
    const pts = { love: 80, like: 40, neutral: 15, hate: -40 }[kind];
    r.gift = day(w); add(r, pts);
    return { kind: kind, pts: pts, line: WV.ROMANCE[id].gift[kind] };
  }
  function pendingEvent(w, id) {
    const C = WV.ROMANCE[id], r = rec(w, id), h = hearts(r);
    return C.events.find(function (e) { return h >= e.h && r.ev.indexOf(e.h) < 0; }) || null;
  }
  function markEvent(w, id, e) {
    const r = rec(w, id); r.ev.push(e.h);
    if (e.reveal) r.secret = true;
    if (e.fly) { r.fly = true; r.cured = true; }
  }
  return { rec: rec, hearts: hearts, talk: talk, gift: gift, reaction: reaction, pendingEvent: pendingEvent, markEvent: markEvent, nameOf: nameOf, pronounsOf: pronounsOf, lookOf: lookOf, partner: partner, day: day };
})();

// ---------- story ----------
WV.Story = (function () {
  function S(w) { return w.story; }

  function unlocked(w, did) { const d = WV.DISTRICTS.find(function (x) { return x.id === did; }); return !!d && S(w).ch >= d.chapter; }

  function objective(w) {
    const s = S(w);
    switch (s.ch) {
      case 1: return 'Defeat the egg hunters in Whisperwood';
      case 2: return s.metPell ? 'Defeat the Hollow Wraith in the Heart Grove, north of Persephone Hill' : 'Press M to travel to Etheria, then speak with Elder Pell';
      case 3: return s.metCrane ? 'Defeat Gourdlord Wick in the pumpkin patch south of Hallow Town' : 'Press M to travel to Jubily, then speak with Mayor Crane';
      case 4: return s.metOzan ? 'Defeat Captain Moraine at the hunters\' camp south-east of Oasis Village' : 'Press M to travel to Fierian, then speak with Warden Ozan';
      case 5: return w.flags.sentinelDown ? 'Place the Royal Blue Egg on the temple altar' : 'Climb Verdant Steep to the Royal Dragon Temple';
      default: return 'Story complete. Farm, explore and deepen your bonds';
    }
  }

  function advance(api, ch, lines) {
    const w = api.w(); S(w).ch = ch;
    const d = WV.DISTRICTS.find(function (x) { return x.chapter === ch; });
    api.refresh();
    api.dialog('', lines.concat(d ? ['Chapter ' + (ch - 1) + ' complete! ' + d.name + ' (' + d.place + ') is now open. Press M for the World Map.'] : []), function () { api.save(); });
  }

  function getEgg(api, how) {
    const w = api.w(); S(w).eggChoice = how; api.addItem('dragon_egg', 1);
    api.dialog('', [
      'You receive the Royal Blue Dragon Egg!',
      'The egg is warm against your chest. For a moment you hear a faint voice: "...Verdant... Steep..."',
      'You slip out of Whisperwood before anyone else comes looking, and follow the path to the nearest town.'
    ], function () {
      api.go('town', 4, 13);
      api.dialog('Old Thistle', [
        'Easy, traveler, you look like you ran the whole way. Welcome to Ambrose Hill.',
        'Is that... a Royal Blue Dragon Egg? Stolen from Verdant Steep, I would wager. It must go home to the Royal Dragon.',
        'The road there runs through Etheria, Jubily and Fierian. A long road. You will need a place to rest and grow strong first.',
        'The old farm just west of the village has stood empty for years. Take it. Grow something. Then carry that egg home.'
      ], function () { advance(api, 2, ['The egg hums softly in your bag, as if it agrees.']); });
    });
  }

  // the opening scene: a brand-new hero overhears the hunters in Whisperwood
  function opening(api) {
    const s = S(api.w()); s.opening = true;
    api.choice('Whispers in Whisperwood', '<img class="cut" src="assets/cutscene_hunters.jpg" alt="Two hunters kneel over a travel bag holding a glowing blue and gold egg."><p>Spring in Ambrosia. While foraging deep in Whisperwood, you hear voices and crouch behind the bushes.</p><p>Two hunters kneel over a travel bag. Inside, a large blue-and-gold egg glows and hums, as if calling for help.</p>', [
      { label: 'Listen closer', value: 'go', primary: true }
    ], function () {
      api.dialog('Hunter Garr', ['A noble will pay a fortune for this blue and gold beauty...', 'Keep it packed until we leave Ambrosia.'], function () {
        api.dialog('Hunter Lisk', ['Straight out of the Royal Dragon\'s nest. Ha! ...Wait. Someone\'s in the bushes.'], function () {
          api.dialog('Hunter Garr', ['You saw nothing, farmer. Walk away... or don\'t walk at all.'], function () {
            s.eggChoice = 'fight'; s.huntersLeft = 2;
            api.refresh();
            const z = api.zone('hunters');
            api.spawn('garr', z.x + 4, z.y + 3); api.spawn('lisk', z.x + 7, z.y + 3);
            api.drawWeapon();
            api.toast('You draw your starter ' + api.weaponName() + '! Attack with Space or J. Dash with Shift.');
          });
        });
      });
    });
  }

  function onZone(api, id) {
    const w = api.w(), s = S(w);
    if (id === 'hunters' && s.ch === 1 && !s.eggChoice) {
      api.dialog('Hunter Garr', ['Careful with that bag! A noble will pay a fortune for this blue and gold beauty.', 'Keep it packed until we leave Ambrosia.'], function () {
        api.dialog('Hunter Lisk', ['Royal Blue, straight out of a dragon\'s nest. Ha! ...Hey. Someone\'s watching us.'], function () {
          api.choice('The stolen egg', '<img class="cut" src="assets/cutscene_hunters.jpg" alt="Two hunters kneel over a travel bag holding a glowing blue and gold egg."><p>The hunters carry a large blue-and-gold egg in a travel bag. It hums softly, as if calling for help. What do you do?</p><p class="note">Your choice will be remembered by the egg\'s guardian.</p>', [
            { label: 'Fight them', value: 'fight', danger: true },
            { label: 'Buy the egg (300 G)', value: 'buy', primary: true, disabled: api.p().gold < 300 },
            { label: 'Walk away for now', value: 'leave' }
          ], function (v) {
            if (v === 'fight') {
              s.eggChoice = 'fight'; s.huntersLeft = 2;
              api.refresh();
              spawnHunters(api);
              api.dialog('Hunter Garr', ['Should have walked away, farmer!']);
            } else if (v === 'buy') {
              api.p().gold -= 300;
              api.dialog('Hunter Garr', ['300 gold? ...Fine. Less trouble than the noble. Pleasure doing business.'], function () { s.hunterGone = true; api.refresh(); getEgg(api, 'buy'); });
            } else api.toast('The hunters are still in Whisperwood.');
          });
        });
      });
    }
  }

  function spawnHunters(api) {
    const z = api.zone('hunters'); if (!z) return;
    const left = S(api.w()).huntersLeft || 0;
    if (left >= 2) api.spawn('garr', z.x + 4, z.y + 3);
    if (left >= 1) api.spawn('lisk', z.x + 7, z.y + 3);
  }

  function onEnterMap(api, id) {
    const w = api.w(), s = S(w);
    s.visited = s.visited || {};
    if (id === 'forest' && s.ch === 1 && !s.eggChoice && !s.opening) { s.visited.forest = 1; opening(api); return; }
    if (id === 'forest' && s.ch === 1 && s.eggChoice === 'fight' && s.huntersLeft > 0) spawnHunters(api);
    if (!s.visited[id]) {
      s.visited[id] = 1;
      const intro = {
        etheria: ['Persephone Hill, Etheria. The air tastes of rain and starlight.', 'Mana pools glow between the trees... though some have gone dim and gray.'],
        jubily: ['Hallow Town, Jubily. Lanterns sway in a wind you cannot feel.', 'Somewhere south, something is laughing in the pumpkin fields.'],
        fierian: ['Oasis Village, Fierian. Heat shimmers over the dunes.', 'To the south-east, smoke rises from a camp flying a noble\'s banner.'],
        steep: ['Ethereal Village, Verdant Steep. Snow crunches underfoot.', 'High above, the Royal Dragon Temple waits. The egg grows warmer with every step.']
      }[id];
      if (intro) api.dialog('', intro);
    }
  }

  function onKill(api, type) {
    const w = api.w(), s = S(w);
    if ((type === 'garr' || type === 'lisk' || type === 'hunter') && s.ch === 1 && s.eggChoice === 'fight' && api.mapId() === 'forest') {
      s.huntersLeft--;
      if (s.huntersLeft <= 0) { s.hunterGone = true; getEgg(api, 'fight'); }
    }
    if (type === 'manawraith' && s.ch === 2) advance(api, 3, ['The Hollow Wraith dissolves into motes of blue light.', 'One by one, the mana pools of Persephone Hill blaze back to life.', 'Elder Pell: "The fairies will light your way to Jubily. Go safely, egg-bearer."']);
    if (type === 'gourdlord' && s.ch === 3) advance(api, 4, ['Gourdlord Wick collapses into a heap of harmless pumpkins.', 'The lanterns of Hallow Town burn warm and gold again.', 'Mayor Crane: "The hunters who stole that egg were seen heading for the desert. Fierian, beyond the dunes."']);
    if (type === 'captain' && s.ch === 4) advance(api, 5, ['Captain Moraine drops her blade. "Keep the egg. The noble can rot."', 'The hunters scatter into the dunes. Nobody will chase the egg again.', 'Warden Ozan: "The northern pass to Verdant Steep is open. Take the egg home."']);
    if (type === 'sentinel') api.dialog('', ['The Frost Sentinel shatters into glittering ice.', 'Behind it, the temple altar begins to glow. Place the egg there.']);
  }

  function onTalk(api, id) {
    const s = S(api.w());
    if (id === 'pell' && s.ch === 2 && !s.metPell) { s.metPell = true; return ['A dragon egg... and a Royal Blue one! It must return to the Royal Dragon\'s temple in Verdant Steep.', 'But the way is long, and our mana pools are failing. A Hollow Wraith has rooted in the Heart Grove to the north, drinking the forest\'s magic.', 'Drive it out, and the fairies of Persephone Hill will light your path onward.']; }
    if (id === 'crane' && s.ch === 3 && !s.metCrane) { s.metCrane = true; return ['Welcome to Hallow Town. You picked a fine time to visit. Our lanterns keep going out.', 'A creature calling itself Gourdlord Wick has taken the pumpkin patch to the south. It steals the light from every lantern.', 'Put it out for good, and I\'ll tell you where those egg hunters went.']; }
    if (id === 'ozan' && s.ch === 4 && !s.metOzan) { s.metOzan = true; return ['You carry a dragon egg into my village? Then you have met Captain Moraine\'s hunters.', 'They camp south-east of the oasis, waiting for their noble buyer. They want the egg back.', 'Break their captain, and the pass to Verdant Steep is yours.']; }
    return null;
  }

  function onAltar(api) {
    const w = api.w(), s = S(w), p = api.p();
    if (s.ch >= 6) return api.dialog('', ['The altar is quiet. High above, the hatchling sleeps in a nest of blue fire.']);
    if (s.ch < 5) return api.dialog('', ['An altar of blue stone. It feels like it is waiting for something.']);
    if (!w.flags.sentinelDown) return api.dialog('', ['The Frost Sentinel still guards the temple.']);
    if (!p.inventory.dragon_egg) return api.dialog('', ['You need the Royal Blue Dragon Egg.']);
    api.takeItem('dragon_egg', 1);
    const male = w.avraGender === 'm', name = male ? 'Avar' : 'Avra';
    const hair = male ? 'medium-length blue hair' : 'long blue hair';
    s.ch = 6; s.eggReturned = true;
    api.refresh();
    api.dialog('', [
      'You set the Royal Blue Egg upon the altar. Frost blooms into light.',
      'A roar shakes the peaks. A massive blue-scaled dragon descends, then folds into the shape of a person with ' + hair + ' and emerald eyes.',
      name + ': "' + (s.eggChoice === 'fight' ? 'You fought for my child. Blood on your hands, for a stranger\'s egg... I will not forget that."' : 'You paid the thieves instead of cutting them down. Soft. ...But my child is alive because of it."'),
      name + ': "I am ' + name + ', Royal Dragon and guardian of the five realms."',
      name + ': "Hmph. You may visit. Bring gold. And never, ever bring me sweets."',
      'The egg glows, safe at last. Story complete! ' + name + ' can now be befriended and romanced.'
    ], function () { api.save(); });
  }

  return { objective: objective, unlocked: unlocked, onZone: onZone, onEnterMap: onEnterMap, onKill: onKill, onTalk: onTalk, onAltar: onAltar };
})();
