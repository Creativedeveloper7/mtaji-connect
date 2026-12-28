import PollCard from '../components/PollCard.jsx';

export default function Polls({ v }) {
  return (
    <div
      data-scroll="1"
      style={{
        position: 'absolute',
        inset: '0',
        overflowX: 'hidden',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          flex: 'none',
          padding: '22px 16px 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <header
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}
        >
          <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: '600',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}
            >
              {v.pv.area}
            </span>
            <h1 style={{ fontSize: '30px', fontWeight: '600', lineHeight: '1.05', letterSpacing: '-0.02em' }}>
              My Polls<span style={{ color: 'var(--red)' }}>.</span>
            </h1>
          </div>
          <button
            className="tap"
            aria-label={v.themeLabel}
            onClick={v.toggleTheme}
            style={{
              flex: 'none',
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: 'var(--surface)',
              boxShadow: 'var(--shadow)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text)',
            }}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" style={{ width: '18px', height: '18px' }}>
              <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
            </svg>
          </button>
        </header>
        <div
          className="noscroll"
          role="tablist"
          aria-label="Poll lists"
          style={{
            display: 'flex',
            gap: '6px',
            overflowX: 'auto',
            margin: '0 -16px',
            padding: '2px 16px 4px',
          }}
        >
          {v.pv.tabs.map((pt, i) => (
            <button
              key={i}
              className="tap"
              role="tab"
              aria-selected={pt.on}
              onClick={pt.pick}
              style={{
                flex: 'none',
                height: '44px',
                padding: '0 12px 0 14px',
                borderRadius: '22px',
                background: pt.bg,
                color: pt.fg,
                boxShadow: 'var(--shadow)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: '600',
              }}
            >
              {pt.label}
              <span
                style={{
                  minWidth: '20px',
                  height: '20px',
                  boxSizing: 'border-box',
                  padding: '0 6px',
                  borderRadius: '10px',
                  background: pt.nBg,
                  color: pt.nFg,
                  fontSize: '11px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {pt.n}
              </span>
            </button>
          ))}
        </div>
        {v.pv.empty && (
          <div
            style={{
              borderRadius: '22px',
              background: 'var(--surface)',
              color: 'var(--text)',
              boxShadow: 'var(--shadow)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              padding: '28px 18px',
              gap: '6px',
            }}
          >
            <p style={{ fontSize: '15px', fontWeight: '600' }}>{v.pv.emptyTitle}</p>
            <p style={{ fontSize: '13px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.pv.emptySub}</p>
          </div>
        )}
        {v.pv.cards.map((pc, i) => (
          <PollCard key={i} pc={pc} />
        ))}
        {v.pv.hasMore && (
          <h2 style={{ padding: '6px 2px 0', fontSize: '17px', fontWeight: '700', letterSpacing: '-0.01em' }}>
            In Your Area
          </h2>
        )}
        {v.pv.more.map((pc, i) => (
          <PollCard key={i} pc={pc} />
        ))}
        <div aria-hidden="true" style={{ flex: 'none', height: '110px' }} />
      </div>
    </div>
  );
}
