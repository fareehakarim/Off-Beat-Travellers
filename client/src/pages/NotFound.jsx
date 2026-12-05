import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import { SplitText, Reveal } from '../components/Motion.jsx';
import { Arrow } from '../components/Icons.jsx';

export default function NotFound() {
  return (
    <Page title="Page not found">
      <section className="notfound">
        <div>
          <SplitText as="h1" text="404" />
          <Reveal><h2 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>This trail goes nowhere</h2></Reveal>
          <Reveal delay={0.1}><p className="muted" style={{ margin: '1.2rem auto 2.4rem', maxWidth: '36ch' }}>Even off-beat travellers take a wrong turn sometimes. Let's get you back on the road.</p></Reveal>
          <Reveal delay={0.2}><Link to="/" className="btn solid">Back home <Arrow /></Link></Reveal>
        </div>
      </section>
    </Page>
  );
}
