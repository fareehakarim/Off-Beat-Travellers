// ─────────────────────────────────────────────────────────────────────────
//  Agency details. Edit these and they update everywhere on the site.
//  ⚠ Facebook and TikTok links below are still PLACEHOLDERS.
// ─────────────────────────────────────────────────────────────────────────
export const site = {
  name: 'Off-Beat Travellers',
  owner: 'Afaq Uddin',
  tagline: 'Guided journeys across Gilgit-Baltistan',
  base: 'Gilgit-Baltistan, Pakistan',
  phone: '+92 348 0588288',
  whatsapp: '+92 348 0588288', // any format; spaces and + are stripped for the link
  email: 'afaquddin45@gmail.com',
  social: {
    instagram: 'https://www.instagram.com/offbeat_travels2.0',
    facebook: 'https://facebook.com/', // TODO
    tiktok: 'https://tiktok.com/', // TODO
  },
};

export const whatsappLink = (text = 'Hi Afaq, I would like to plan a trip to Gilgit-Baltistan.') =>
  `https://wa.me/${site.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
