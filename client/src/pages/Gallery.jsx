import { useState } from 'react';
import Page from '../components/Page.jsx';
import PageHero from '../components/PageHero.jsx';
import { img, gallery } from '../lib/utils.js';
import { Reveal, Img } from '../components/Motion.jsx';
import Lightbox from '../components/Lightbox.jsx';
import { CTA } from './Home.jsx';

export default function Gallery() {
  const [open, setOpen] = useState(null);
  return (
    <Page title="Gallery">
      <PageHero
        image={img('turquoise-lake')}
        eyebrow="From the road"
        title="The north, *as we see it*"
        text="Moments from our journeys across Gilgit-Baltistan, through every season."
      />
      <section className="section" style={{ paddingTop: 'clamp(3rem, 6vw, 5rem)' }}>
        <div className="container">
          <div className="masonry">
            {gallery.map((g, i) => (
              <Reveal as="figure" key={g.src} delay={(i % 3) * 0.12} onClick={() => setOpen(i)}>
                <Img src={img(g.src)} alt={g.caption} width="900" height="1600" />
                <figcaption>{g.caption}</figcaption>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <Lightbox items={gallery} index={open} onChange={setOpen} />
      <CTA />
    </Page>
  );
}
