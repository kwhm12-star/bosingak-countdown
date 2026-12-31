import { useCallback, useEffect, useRef, useState } from 'react';
import BosingakBell from './components/BosingakBell.jsx';
import NightSkyCanvas from './components/NightSkyCanvas.jsx';
import TollProgress from './components/TollProgress.jsx';
import { ensureAudioContext, playBellSound, playTickSound } from './utils/bellAudio.js';
import { formatKSTClock, pad2, splitDuration, TARGET_UTC_MS, TOTAL_TOLLS } from './utils/countdown.js';

export default function App() {
  const skyRef = useRef(null);
  const impactTimerRef = useRef(null);
  const flashTimerRef = useRef(null);
  const tollTimerRef = useRef(null);
  const isRingingRef = useRef(false);
  const tollCountRef = useRef(0);
  const lastFinalSecRef = useRef(null);
  const soundEnabledRef = useRef(false);

  const [mode, setMode] = useState('live'); // 'live' | 'demo'
  const [demoRunId, setDemoRunId] = useState(0);
  const [remainingMs, setRemainingMs] = useState(() => Math.max(0, TARGET_UTC_MS - Date.now()));
  const [kstClock, setKstClock] = useState(() => formatKSTClock(Date.now()));
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [strikeKey, setStrikeKey] = useState(0);
  const [isSwinging, setIsSwinging] = useState(false);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [ripples, setRipples] = useState([]);
  const [tollCount, setTollCount] = useState(0);
  const [wishText, setWishText] = useState('');

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    const t1 = setTimeout(() => skyRef.current?.spawnLantern('평안한 2027'), 400);
    const t2 = setTimeout(() => skyRef.current?.spawnLantern('건강·행복'), 1400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const triggerBellStrike = useCallback((incrementCount = true) => {
    setStrikeKey((k) => k + 1);
    setIsSwinging(false);

    clearTimeout(impactTimerRef.current);
    clearTimeout(flashTimerRef.current);

    impactTimerRef.current = setTimeout(() => {
      setIsSwinging(true);
      setIsFlashOn(true);
      flashTimerRef.current = setTimeout(() => setIsFlashOn(false), 280);

      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev, id]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item !== id));
      }, 3600);

      skyRef.current?.spawnSparks(22, false);
      if (soundEnabledRef.current) {
        playBellSound(1.0);
      }

      if (incrementCount) {
        const next = tollCountRef.current >= TOTAL_TOLLS ? 1 : tollCountRef.current + 1;
        tollCountRef.current = next;
        setTollCount(next);
      }
    }, 620);
  }, []);

  const stopSequence = useCallback(() => {
    isRingingRef.current = false;
    clearTimeout(tollTimerRef.current);
    tollTimerRef.current = null;
  }, []);

  const start33TollSequence = useCallback(() => {
    if (isRingingRef.current) return;
    isRingingRef.current = true;
    tollCountRef.current = 0;
    setTollCount(0);

    const step = () => {
      if (!isRingingRef.current || tollCountRef.current >= TOTAL_TOLLS) {
        isRingingRef.current = false;
        return;
      }
      triggerBellStrike(true);
      if (tollCountRef.current % 2 === 0) {
        skyRef.current?.spawnSparks(34, true);
      }
      tollTimerRef.current = setTimeout(step, 2400);
    };
    step();
  }, [triggerBellStrike]);

  // Countdown loop for both live KST and 10s demo mode
  useEffect(() => {
    const startWall = Date.now();
    const demoDuration = 10400;

    const timer = setInterval(() => {
      const now = Date.now();
      setKstClock(formatKSTClock(now));

      const rem = mode === 'live' ? TARGET_UTC_MS - now : Math.max(0, demoDuration - (now - startWall));
      setRemainingMs(rem);

      if (rem > 0 && rem <= 10000) {
        const secCeil = Math.ceil(rem / 1000);
        if (secCeil !== lastFinalSecRef.current) {
          lastFinalSecRef.current = secCeil;
          if (soundEnabledRef.current) {
            playTickSound();
          }
        }
      } else if (rem <= 0) {
        if (!isRingingRef.current && tollCountRef.current === 0) {
          start33TollSequence();
        }
      }
    }, 100);

    return () => clearInterval(timer);
  }, [mode, demoRunId, start33TollSequence]);

  useEffect(() => () => {
    stopSequence();
    clearTimeout(impactTimerRef.current);
    clearTimeout(flashTimerRef.current);
  }, [stopSequence]);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) ensureAudioContext();
      return next;
    });
  };

  const handleStartDemo = () => {
    stopSequence();
    tollCountRef.current = 0;
    lastFinalSecRef.current = null;
    setTollCount(0);
    setRemainingMs(10400);
    setMode('demo');
    setDemoRunId((id) => id + 1);
  };

  const handleResetLive = () => {
    stopSequence();
    tollCountRef.current = 0;
    lastFinalSecRef.current = null;
    setTollCount(0);
    setMode('live');
    setRemainingMs(Math.max(0, TARGET_UTC_MS - Date.now()));
  };

  const handleWishSubmit = (e) => {
    e.preventDefault();
    const trimmed = wishText.trim();
    if (!trimmed) return;
    skyRef.current?.spawnLantern(trimmed);
    setWishText('');
  };

  const phase = remainingMs > 10000 ? 'grid' : remainingMs > 0 ? 'final' : 'celebrate';
  const duration = splitDuration(remainingMs);
  const finalSecond = Math.ceil(Math.max(0, remainingMs) / 1000);

  return (
    <main className="page-shell">
      <div className="app-container">
        <section className="stage-card">
          <NightSkyCanvas ref={skyRef} />

          <svg className="pavilion-eave" viewBox="0 0 800 72" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="roofGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1b1817" />
                <stop offset="65%" stopColor="#28201d" />
                <stop offset="100%" stopColor="#3c2b21" />
              </linearGradient>
            </defs>
            <path d="M-10,0 L810,0 L810,30 Q680,44 400,26 Q120,44 -10,30 Z" fill="url(#roofGrad)" />
            <path d="M-10,30 Q120,44 400,26 Q680,44 810,30 L810,36 Q680,50 400,32 Q120,50 -10,36 Z" fill="#6b2d24" opacity="0.88" />
            <path d="M-10,36 Q120,50 400,32 Q680,50 810,36 L810,41 Q680,55 400,37 Q120,55 -10,41 Z" fill="#2d4c3e" opacity="0.82" />
            <rect x="290" y="32" width="220" height="8" rx="2" fill="#3a261c" />
            <rect x="378" y="36" width="44" height="10" rx="2" fill="#4f3326" />
          </svg>

          <div className="lantern lantern-left" aria-hidden="true">
            <span className="lantern-cord" />
            <span className="lantern-body">福</span>
            <span className="lantern-base" />
          </div>
          <div className="lantern lantern-right" aria-hidden="true">
            <span className="lantern-cord" />
            <span className="lantern-body">慶</span>
            <span className="lantern-base" />
          </div>

          <div className="stage-content">
            <header className="stage-header">
              <div>
                <p className="eyebrow">普信閣 · 2027 丁未年</p>
                <h1 className="headline">보신각 제야의 종 카운트다운</h1>
              </div>
              <div className="clock-block">
                <div className="clock-badge">
                  <span className={`status-dot status-${phase}`} />
                  <span>{kstClock}</span>
                </div>
                <p className="mode-text">
                  {mode === 'live' ? '실시간 한국 표준시 기준' : '미리보기 모드 (10초 전 시뮬레이션)'}
                </p>
              </div>
            </header>

            <BosingakBell
              strikeKey={strikeKey}
              isSwinging={isSwinging}
              isFlashOn={isFlashOn}
              ripples={ripples}
              onStrike={() => triggerBellStrike(true)}
            />

            <div className="countdown-panel">
              {phase === 'grid' && (
                <div className="digits-grid">
                  {[
                    ['일', pad2(duration.days), false],
                    ['시간', pad2(duration.hours), false],
                    ['분', pad2(duration.minutes), false],
                    ['초', pad2(duration.seconds), remainingMs <= 60000],
                  ].map(([label, value, urgent]) => (
                    <div key={label} className={`digit-card${urgent ? ' urgent' : ''}`}>
                      <div className={`digit-value${label === '초' ? ' accent' : ''}`}>{value}</div>
                      <div className="digit-label">{label}</div>
                    </div>
                  ))}
                </div>
              )}

              {phase === 'final' && (
                <div className="final-view">
                  <p className="final-eyebrow">2027 새해 카운트다운</p>
                  <div key={finalSecond} className="final-number">
                    {finalSecond}
                  </div>
                  <div className="final-track">
                    <div className="final-bar" style={{ width: `${(remainingMs / 10000) * 100}%` }} />
                  </div>
                </div>
              )}

              {phase === 'celebrate' && (
                <div className="celebrate-view">
                  <p className="final-eyebrow">2027 丁未年 · 새해가 밝았습니다</p>
                  <h2 className="celebrate-title">새해 복 많이 받으세요</h2>
                  <p className="celebrate-sub">
                    {tollCount >= TOTAL_TOLLS
                      ? '33번의 제야의 종 타종 완료 · 평안한 2027년 되세요'
                      : `제야의 종 타종 ${tollCount} / ${TOTAL_TOLLS}`}
                  </p>
                </div>
              )}
            </div>

            <TollProgress count={tollCount} />

            <div className="controls-row">
              <button type="button" className="btn btn-primary" onClick={() => triggerBellStrike(true)}>
                종 치기 (타종)
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleStartDemo}>
                {mode === 'demo' ? '미리보기 다시 시작' : '10초 전 미리보기'}
              </button>
              {mode === 'demo' && (
                <button type="button" className="btn btn-secondary" onClick={handleResetLive}>
                  실제 KST 복귀
                </button>
              )}
              <button
                type="button"
                className={`btn btn-ghost${soundEnabled ? ' active' : ''}`}
                onClick={handleToggleSound}
              >
                {soundEnabled ? '소리 끄기' : '소리 켜기'}
              </button>
            </div>
          </div>
        </section>

        <section className="wish-card">
          <div className="wish-meta">
            <p className="wish-title">2027 새해 소원 풍등</p>
            <p className="wish-desc">밤하늘로 띄워 보세요</p>
          </div>
          <form className="wish-form" onSubmit={handleWishSubmit}>
            <input
              type="text"
              maxLength={24}
              value={wishText}
              onChange={(e) => setWishText(e.target.value)}
              placeholder="예: 가족 모두 건강하고 행복하기"
              className="wish-input"
            />
            <button type="submit" className="btn btn-primary">
              띄우기
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
