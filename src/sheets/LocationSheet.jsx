import Icon from '../components/Icon.jsx';

export default function LocationSheet({ v }) {
  return (
    <>
      <button
        aria-label="Close location"
        onClick={v.closeLoc}
        style={{
          position: 'absolute',
          inset: '0',
          width: '100%',
          height: '100%',
          zIndex: '6',
          background: 'rgba(0,0,0,0.5)',
        }}
      />
      <div
        role="dialog"
        aria-label="Choose location"
        style={{
          position: 'absolute',
          left: '0',
          right: '0',
          bottom: '0',
          zIndex: '7',
          boxSizing: 'border-box',
          padding: '8px 16px 26px',
          borderRadius: '30px 30px 0 0',
          background: 'var(--bg)',
          color: 'var(--text)',
          boxShadow: '0 -12px 40px rgba(0,0,0,0.18)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            alignSelf: 'center',
            flex: 'none',
            width: '40px',
            height: '4px',
            borderRadius: '2px',
            background: 'var(--line)',
          }}
        />
        <div
          style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}
        >
          <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: '700', lineHeight: '1.15', letterSpacing: '-0.01em' }}>
              Choose Location
            </h2>
            <p style={{ fontSize: '13px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.locHint}</p>
          </div>
          <button
            className="tap"
            aria-label="Close"
            onClick={v.closeLoc}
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
            }}
          >
            <Icon d="M6 6l12 12M18 6L6 18" size={18} weight={2.2} join="miter" />
          </button>
        </div>
        <div
          style={{
            borderRadius: '20px',
            background: 'var(--surface)',
            boxShadow: 'var(--shadow)',
            padding: '14px 16px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {v.locs.map((lc, i) => (
            <label
              key={i}
              style={{
                height: '48px',
                boxSizing: 'border-box',
                padding: '0 12px 0 14px',
                borderRadius: '24px',
                background: 'var(--surface2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <span style={{ flex: 'none', fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>
                {lc.label}
              </span>
              <span
                style={{
                  minWidth: '0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px',
                  color: 'var(--text)',
                }}
              >
                <select
                  aria-label={lc.label}
                  value={lc.value}
                  onChange={lc.pick}
                  style={{
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    background: 'transparent',
                    height: '44px',
                    maxWidth: '220px',
                    padding: '0 4px 0 6px',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: 'var(--text)',
                    textAlign: 'right',
                  }}
                >
                  {lc.opts.map((lo, i) => (
                    <option key={i} value={lo.name} style={{ color: '#0c0c0c', background: '#ffffff' }}>
                      {lo.name}
                    </option>
                  ))}
                </select>
                <Icon d="M6 9l6 6 6-6" size={14} weight={2.4} style={{ flex: 'none' }} />
              </span>
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="tap"
            onClick={v.allKenya}
            style={{
              flex: '1',
              minWidth: '0',
              height: '52px',
              borderRadius: '26px',
              background: 'rgba(0,0,0,0)',
              color: 'var(--text)',
              boxShadow: 'inset 0 0 0 1px var(--line)',
              fontSize: '14px',
              fontWeight: '700',
              textAlign: 'center',
            }}
          >
            All Of Kenya
          </button>
          <button
            className="tap pos"
            onClick={v.closeLoc}
            style={{
              flex: '1',
              minWidth: '0',
              height: '52px',
              borderRadius: '26px',
              background: 'var(--green)',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '700',
              textAlign: 'center',
            }}
          >
            Show Candidates
          </button>
        </div>
      </div>
    </>
  );
}
