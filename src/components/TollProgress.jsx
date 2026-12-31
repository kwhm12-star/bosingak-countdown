import { TOTAL_TOLLS } from '../utils/countdown.js';

export default function TollProgress({ count }) {
  return (
    <div className="toll-section">
      <div className="toll-header">
        <span>33번의 타종 (33천 · 새해 평안 기원)</span>
        <span className="toll-counter">
          {count} / {TOTAL_TOLLS}
        </span>
      </div>
      <div className="beads-grid" role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={TOTAL_TOLLS}>
        {Array.from({ length: TOTAL_TOLLS }, (_, idx) => {
          const isLit = idx < count - 1 || (count >= TOTAL_TOLLS && idx < TOTAL_TOLLS);
          const isActive = idx === count - 1 && count < TOTAL_TOLLS;
          const cls = `bead${isLit ? ' lit' : ''}${isActive ? ' active' : ''}`;
          return <span key={idx} className={cls} title={`${idx + 1}번째 타종`} />;
        })}
      </div>
    </div>
  );
}
