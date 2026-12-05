export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTHS_SHORT = MONTHS.map((m) => m.slice(0, 3));

export const img = (name, small = false) => (name ? `/images/${name}${small ? '-sm' : ''}.jpg` : null);

export const pad = (n) => String(n).padStart(2, '0');

/** Shared easing curve: a soft, decelerating "expo-out". */
export const ease = [0.22, 1, 0.36, 1];

export const gallery = [
  { src: 'karimabad-ultar', caption: 'Karimabad & Baltit Fort beneath Ultar' },
  { src: 'hussaini-bridge', caption: 'Hussaini Bridge & the Passu Cones' },
  { src: 'fairy-meadows', caption: 'Fairy Meadows & Nanga Parbat' },
  { src: 'poplar-lane', caption: 'Autumn poplars, Hunza' },
  { src: 'shangrila', caption: 'Shangrila & Lower Kachura, Skardu' },
  { src: 'baltit-fort', caption: 'Baltit Fort, Karimabad' },
  { src: 'turquoise-lake', caption: 'Glacial blue, high in the north' },
  { src: 'glacier', caption: 'Black ice & seracs, Nagar' },
  { src: 'autumn-garden', caption: 'An autumn morning in Hunza' },
  { src: 'misty-meadow', caption: 'Mist over a high meadow' },
  { src: 'naltar-valley', caption: 'Clear water and late snow, Naltar' },
  { src: 'rakaposhi-viewpoint', caption: 'Rakaposhi in morning light, Nagar' },
  { src: 'deosai-national-park', caption: 'Sheosar Lake, Deosai' },
  { src: 'shigar-valley', caption: 'Shigar Fort, Baltistan' },
  { src: 'bagrote-valley', caption: 'Bagrote Valley, Gilgit' },
  { src: 'k2-base-camp', caption: 'Camp at Concordia beneath K2' },
  { src: 'phander-valley', caption: 'Phander Valley, Ghizer' },
  { src: 'ganish-village', caption: 'The old pond at Ganish' },
  { src: 'gojal-remote-valleys', caption: 'High pastures of Gojal' },
  { src: 'khunjerab-pass', caption: 'Khunjerab Pass, 4,693 m' },
];
