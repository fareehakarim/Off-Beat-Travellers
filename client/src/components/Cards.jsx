import { Link } from 'react-router-dom';
import { img, MONTHS_SHORT } from '../lib/utils.js';
import { Img } from './Motion.jsx';
import Contours from './Contours.jsx';
import { ArrowUpRight } from './Icons.jsx';

const bestRange = (best) => {
  if (!best?.length) return '';
  if (best.length === 12) return 'All year';
  return `${MONTHS_SHORT[best[0] - 1]}–${MONTHS_SHORT[best[best.length - 1] - 1]}`;
};

export function DestinationCard({ d }) {
  return (
    <Link to={`/destinations/${d.slug}`} className="card">
      <div className="card-media">
        <span className="card-badge">
          <i className={`dot ${d.openNow ? '' : 'off'}`} />
          {d.openNow ? 'Open now' : 'Seasonal'}
        </span>
        {d.image ? (
          <Img src={img(d.image, true)} alt={d.name} />
        ) : (
          <div className="card-text-media">
            <Contours seed={d.slug} />
            <span />
            <div>
              <div className="area">{d.area}</div>
              <div className="big-name">{d.name}</div>
            </div>
          </div>
        )}
      </div>
      <div className="card-body">
        <div className="card-meta">
          <span>{d.regionName}</span>
          {d.altitude && <span>{d.altitude}</span>}
        </div>
        <h3>{d.name}</h3>
        <p>{d.summary}</p>
      </div>
    </Link>
  );
}

export function TourCard({ t }) {
  return (
    <Link to={`/tours/${t.slug}`} className="card tour-card">
      <div className="card-media">
        {t.inSeason && (
          <span className="card-badge"><i className="dot" />In season</span>
        )}
        <Img src={img(t.image, true)} alt={t.title} />
        <div className="overlay">
          <div className="days">
            {t.days}
            <small>Days</small>
          </div>
          <span className="view"><ArrowUpRight /></span>
        </div>
      </div>
      <div className="card-body">
        <div className="card-meta">
          <span>{t.season}</span>
          <span>{t.difficulty}</span>
        </div>
        <h3>{t.title}</h3>
        <p>{t.subtitle}</p>
      </div>
    </Link>
  );
}

export { bestRange };
