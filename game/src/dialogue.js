// Breakwater Light — every word spoken in the game. Tobin and the sailor
// remember what Wren did: the lines they give at the end change when she
// sneaked, hurried, helped, or asked nicely. Nothing here is placeholder.
import { say, narrate, addItem, hasItem } from './state.js';

export const INTRO_LINES = [
  'Breakwater Point, an hour before the tide turns. The great lamp is dark,',
  'the storm is coming in off the sea, and the ships out there are counting',
  'on a light that is not burning. Wren, the keeper\u2019s apprentice, has',
  'one night to do what Old Tobin has done for forty years: light the lamp.',
];

export function talkToTobin(state) {
  const f = state.flags;
  if (f.won) return;
  if (!f.tobinAwake) {
    say(state, 'Old Tobin', [
      'Tob\u2026 Tobin? Tobin! The lamp is dark and the storm is nearly here.',
      'Hnh? Wha\u2014 oh. Wren. Is that you, girl? My knees said rain, and',
      'my knees are never wrong. The lamp, is it? Aye. The lamp.',
    ], [
      {
        label: '\u201cPlease, the key to the store cupboard.\u201d',
        run: () => {
          f.tobinAwake = true;
          f.askedKey = true;
          addItem(state, 'brass-key');
          say(state, 'Old Tobin', [
            'Ha! Manners. Your mother raised you right. Here — the brass key.',
            'Oil\u2019s in the cupboard, matches in the drawer, and take the lens cloth',
            'off its hook. Salt cakes the great lens in weather like this, and',
            'a dirty lens drinks a lamp\u2019s light like the sea drinks a ship.',
          ]);
        },
      },
      {
        label: 'Say nothing — lift the key from his coat instead.',
        run: () => {
          f.tobinAwake = true;
          f.sneakedKey = true;
          addItem(state, 'brass-key');
          say(state, 'Old Tobin', [
            '\u2026Wren. I felt that. Forty years a keeper and you think I sleep',
            'through a hand in my coat? Take it, then. But a keeper who sneaks',
            'past her own master will sneak past her own lamp one day. Mind that.',
          ]);
        },
      },
    ]);
    return;
  }
  if (!hasItem(state, 'oil-can')) {
    say(state, 'Old Tobin', [
      'Oil first, girl. The cupboard, the brass key, and mind you don\u2019t',
      'spill a drop — that oil is the winter\u2019s worth. Matches in the drawer.',
      'And the lens cloth. A clean lens is half the light.',
    ]);
    return;
  }
  if (!f.lensClean || !f.reservoirFull) {
    say(state, 'Old Tobin', [
      'Up the cliff path, then. The stairs are black as a well in weather',
      'like this — light the storm lantern before you climb, or you\u2019ll',
      'break your neck and I\u2019ll have to light the lamp myself. At my age!',
    ]);
    return;
  }
  say(state, 'Old Tobin', [
    'Well? Don\u2019t stand here talking to an old man. The lamp room, Wren.',
    'Oil in the reservoir, cloth on the lens, and then the flint. In that',
    'order. The lamp remembers the order even when we forget it.',
  ]);
}

export function talkToSailor(state) {
  const f = state.flags;
  if (f.sailorHelped) {
    say(state, 'The Sailor', [
      'That blanket\u2019s the first warm thing I\u2019ve had since the gale took',
      'my boat. You\u2019re a good soul, keeper-girl. When that lamp burns,',
      'I\u2019ll be the first to see it from the water. Light it well.',
    ]);
    return;
  }
  if (f.sailorIgnored) {
    say(state, 'The Sailor', [
      'Still here, still cold. Don\u2019t mind me — I\u2019ll just freeze polite',
      'while you save the world. \u2026A blanket would have been nice, is all.',
    ]);
    return;
  }
  say(state, 'The Sailor', [
    'Ahoy — a light? No. Just a girl. My boat\u2019s on the rocks below and',
    'I\u2019m soaked to the bone. If you\u2019ve a blanket to spare, keeper-girl,',
    'I\u2019d trade you the best advice I own: clean the great lens before',
    'you strike the flint, or the light will die in the glass.',
  ], [
    {
      label: 'Give him the wool blanket.',
      run: () => {
        if (!hasItem(state, 'blanket')) {
          narrate(state, 'You have no blanket to give — there is one in the cottage chest.', 4200);
          state.dialogue = null;
          return;
        }
        f.sailorHelped = true;
        const i = state.inventory.indexOf('blanket');
        state.inventory.splice(i, 1);
        say(state, 'The Sailor', [
          'Oh, bless you. Warmth! I\u2019d forgotten what it felt like. Listen:',
          'clean that lens first, then the oil, then the flint. A dirty lens',
          'swallows a spark whole — I watched a lamp die that way once,',
          'off the Lizard, and three ships with it. Don\u2019t let it be four.',
        ]);
      },
    },
    {
      label: '\u201cSorry — the lamp comes first.\u201d',
      run: () => {
        f.sailorIgnored = true;
        say(state, 'The Sailor', [
          'Aye. The lamp comes first. It always does. Go on, then — but',
          'remember: a clean lens before the flint, or the light dies',
          'in the glass. That advice is free, even to the cold.',
        ]);
      },
    },
  ]);
}

export function winLines(state) {
  const f = state.flags;
  const lines = [
    'The flint strikes — and the great lamp wakes. Gold floods the lens,',
    'the beam swings out across the black water, and somewhere out in the',
    'storm, a ship\u2019s horn answers. Breakwater Point is lit again.',
  ];
  if (f.sailorHelped) {
    lines.push('Below, on the rocks, the sailor waves his blanket like a flag.');
  } else if (f.sailorIgnored) {
    lines.push('Below, on the rocks, the sailor watches the beam and nods, once.');
  }
  if (f.sneakedKey) {
    lines.push('Old Tobin will grumble about his coat for a week. But tonight,',
    'as the light sweeps the sea, he only says: \u201cYou did it, girl.\u201d');
  } else if (f.askedKey) {
    lines.push('Old Tobin, dozing by the hearth, smiles in his sleep: \u201cManners,',
    'girl. Manners and oil. That\u2019s the whole of keeping.\u201d');
  }
  if (f.hastySpark) {
    lines.push('And Wren remembers the dry spark that caught nothing — a lesson',
    'the lamp taught her for free, before the night asked its price.');
  }
  lines.push('THE LAMP IS LIT. The ships see the light. The night is yours.');
  return lines;
}

export const NARRATOR = {
  needKey: 'Locked. The store cupboard wants the brass key.',
  needOil: 'The reservoir is empty — it wants lamp oil, not wishes.',
  needClean: 'The lens is salt-caked and grey. The flint can wait; the cloth cannot.',
  drySpark: 'The striker sparks — but the wick is dry. Oil first, then the flint.',
  dimSpark: 'The lamp catches, sputters, and dies in the salt-caked lens. Clean it first.',
  darkStairs: 'The stairwell is black as a well. You need a lit lantern to climb safely.',
  rustedGate: 'The gate is rusted shut. The bolt will not move by hand.',
  gateFreed: 'The wrench bites, the bolt screams, and the gate swings open.',
  lanternLit: 'The lantern catches — a small, stubborn flame behind the glass.',
  cupboardOpened: 'The cupboard opens on lamplight and the smell of oil.',
  takeFlint: 'The flint striker, cold and ready on the bench.',
};
