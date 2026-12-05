import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import PageHero from '../components/PageHero.jsx';
import { site } from '../config/site.js';
import { img } from '../lib/utils.js';
import { Reveal, SplitText, ImageReveal, Stagger, RevealItem } from '../components/Motion.jsx';
import Marquee from '../components/Marquee.jsx';
import { Arrow } from '../components/Icons.jsx';
import { CTA } from './Home.jsx';

const VALUES = [
  { title: 'Guided by the founder', text: `${site.owner} plans and leads every trip. You will not be handed over to someone you have never met.` },
  { title: 'Small groups', text: 'Fewer people, more time at each place, and room to change plans when the light is right.' },
  { title: 'Honest seasons', text: 'We tell you what is open and what is not. No promises of Deosai in December.' },
  { title: 'Local by nature', text: 'Family-run guesthouses, local drivers and kitchens, so your trip supports the valleys you visit.' },
];

export default function About() {
  return (
    <Page title="About">
      <PageHero
        image={img('poplar-lane')}
        eyebrow="Our story"
        title="A local agency with *a long view*"
        text={`Off-Beat Travellers is ${site.owner}'s agency: a guide-led way to see Gilgit-Baltistan, from its best-known valleys to the ones most visitors never reach.`}
      />

      <section className="section">
        <div className="container split">
          <div className="split-text">
            <Reveal><span className="eyebrow">Meet {site.owner}</span></Reveal>
            <SplitText text="Founder, planner, *and your guide*" />
            <Reveal delay={0.15}>
              <p className="lead">
                {site.owner} started Off-Beat Travellers with a simple idea: the north is best seen slowly, with someone who knows its roads, its seasons and its people.
              </p>
            </Reveal>
            <Reveal delay={0.25}>
              <p className="muted">
                From the forts of Karimabad and the bridges of Gojal to the lakes of Skardu, the meadows below Nanga Parbat and the long road to K2, Afaq guides travellers across every region of Gilgit-Baltistan. He plans each trip around the season, the group and the pace that suits it, then travels with you from start to finish.
              </p>
            </Reveal>
            <Reveal delay={0.35}><div className="signature">— {site.owner}</div></Reveal>
          </div>
          <div className="split-media">
            <ImageReveal className="main" src={img('afaq-bridge')} alt={`${site.owner} on a wooden suspension bridge`} parallax />
            <ImageReveal className="inset" src={img('afaq-jeep', true)} alt={`${site.owner} with his 4x4 beneath snow-capped peaks`} delay={0.3} />
          </div>
        </div>
      </section>

      <Marquee items={['Small groups', 'Honest seasons', 'Every trip guided', 'Local stays', 'Off the beaten path']} baseVelocity={-1.5} />

      <section className="section cream">
        <div className="container split">
          <div className="split-media">
            <ImageReveal className="main" src={img('misty-meadow')} alt="Mist over a high meadow" parallax />
          </div>
          <div className="split-text">
            <Reveal><span className="eyebrow">How we travel</span></Reveal>
            <SplitText text="What makes a trip *off-beat*" />
            <Stagger className="values" stagger={0.1}>
              {VALUES.map((v, i) => (
                <RevealItem key={v.title} y={20}>
                  <b>0{i + 1}</b>
                  <div>
                    <h4>{v.title}</h4>
                    <p>{v.text}</p>
                  </div>
                </RevealItem>
              ))}
            </Stagger>
            <Reveal><Link to="/tours" className="btn">See our journeys <Arrow /></Link></Reveal>
          </div>
        </div>
      </section>
      <CTA />
    </Page>
  );
}
