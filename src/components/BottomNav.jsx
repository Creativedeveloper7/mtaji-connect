import Icon from './Icon.jsx';

export default function BottomNav({ v }) {
  return (
    <>
      {v.showMani && (
        <button
          className="tap"
          onClick={v.openSheet}
          style={{
            position: 'absolute',
            right: '16px',
            bottom: '90px',
            height: '46px',
            padding: '0 16px 0 6px',
            borderRadius: '23px',
            background: 'var(--pill-bg)',
            color: 'var(--pill-fg)',
            boxShadow: '0 10px 24px rgba(0,0,0,0.22)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '14px',
            fontWeight: '600',
          }}
        >
          <span
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: 'rgba(128,128,128,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" size={16} style={{ flex: 'none' }} />
          </span>{' '}
          Manifestos{' '}
        </button>
      )}
      <nav
        aria-label="Main"
        style={{
          position: 'absolute',
          left: '16px',
          right: '16px',
          bottom: '14px',
          height: '66px',
          boxSizing: 'border-box',
          padding: '0 10px',
          borderRadius: '33px',
          background: 'var(--surface)',
          boxShadow: '0 12px 34px rgba(0,0,0,0.18), 0 0 0 1px var(--line)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {v.navL.map((nv, i) => (
          <button
            key={i}
            className="navi"
            aria-pressed={nv.on}
            onClick={nv.go}
            style={{
              flex: '1',
              minWidth: '0',
              height: '58px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              color: nv.fg,
            }}
          >
            <Icon d={nv.d} size={20} />
            <span style={{ fontSize: '11px', fontWeight: '600' }}>{nv.label}</span>
            <span
              aria-hidden="true"
              style={{ width: '18px', height: '3px', borderRadius: '2px', background: nv.bar }}
            />
          </button>
        ))}
        <button
          className="tap"
          aria-label="Search"
          onClick={v.navSearch}
          style={{
            flex: 'none',
            width: '56px',
            height: '56px',
            margin: '0 4px',
            borderRadius: '50%',
            background: 'var(--pill-bg)',
            color: 'var(--pill-fg)',
            boxShadow: '0 8px 18px rgba(0,0,0,0.22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            style={{ width: '20px', height: '20px' }}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.200"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M16.500 16.500L21 21" />
          </svg>
        </button>
        {v.navR.map((nv, i) => (
          <button
            key={i}
            className="navi"
            aria-pressed={nv.on}
            onClick={nv.go}
            style={{
              flex: '1',
              minWidth: '0',
              height: '58px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              color: nv.fg,
            }}
          >
            <Icon d={nv.d} size={20} />
            <span style={{ fontSize: '11px', fontWeight: '600' }}>{nv.label}</span>
            <span
              aria-hidden="true"
              style={{ width: '18px', height: '3px', borderRadius: '2px', background: nv.bar }}
            />
          </button>
        ))}
      </nav>
    </>
  );
}
