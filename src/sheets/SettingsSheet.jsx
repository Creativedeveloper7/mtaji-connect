import Icon from '../components/Icon.jsx';

export default function SettingsSheet({ v }) {
  return (
    <>
      <button
        aria-label="Close settings"
        onClick={v.closeSet}
        style={{
          position: 'absolute',
          inset: '0',
          width: '100%',
          height: '100%',
          background: 'rgba(0,0,0,0.5)',
        }}
      />
      <div
        role="dialog"
        aria-label="Settings"
        style={{
          position: 'absolute',
          left: '0',
          right: '0',
          bottom: '0',
          maxHeight: 'calc(100% - 44px)',
          overflowY: 'auto',
          boxSizing: 'border-box',
          padding: '18px 16px 26px',
          borderRadius: '32px 32px 0 0',
          background: 'var(--bg)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: '700', letterSpacing: '-0.01em' }}>Settings</h2>
          <button
            className="tap"
            aria-label="Close"
            onClick={v.closeSet}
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
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <span style={{ fontSize: '14px', fontWeight: '600' }}>Profile</span>
            <span
              style={{
                padding: '4px 9px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                background: v.me.stBg,
                color: v.me.stFg,
              }}
            >
              {v.me.verified && (
                <Icon d="M5 12.500l4.500 4.500L19 7.500" size={12} weight={2.8} style={{ flex: 'none' }} />
              )}
              {v.me.status}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              aria-hidden="true"
              style={{
                flex: 'none',
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: v.me.avBg,
                color: v.me.avFg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                fontWeight: '700',
              }}
            >
              {v.me.signedOut && (
                <Icon
                  d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20c.800-3.600 3.800-5.500 7.500-5.500s6.700 1.900 7.500 5.500"
                  size={22}
                />
              )}
              {v.me.ini}
            </span>
            <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span
                style={{
                  fontSize: '16px',
                  fontWeight: '700',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {v.me.name}
              </span>
              <span style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.me.note}</span>
            </div>
          </div>
          {v.me.signedOut && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="tap pos"
                onClick={v.me.login}
                style={{
                  flex: '1',
                  minWidth: '0',
                  height: '46px',
                  borderRadius: '23px',
                  fontSize: '14px',
                  fontWeight: '700',
                  textAlign: 'center',
                  background: 'var(--green)',
                  color: '#ffffff',
                }}
              >
                Sign In Or Create Account
              </button>
            </div>
          )}
          {v.me.signedIn && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="tap"
                onClick={v.me.edit}
                style={{
                  flex: '1',
                  height: '46px',
                  borderRadius: '23px',
                  background: 'rgba(0,0,0,0)',
                  color: 'var(--text)',
                  boxShadow: 'inset 0 0 0 1px var(--line)',
                  fontSize: '14px',
                  fontWeight: '700',
                  textAlign: 'center',
                }}
              >
                Edit Profile
              </button>
              <button
                className="tap"
                onClick={v.me.logout}
                style={{
                  flex: '1',
                  height: '46px',
                  borderRadius: '23px',
                  background: 'rgba(0,0,0,0)',
                  color: 'var(--text)',
                  boxShadow: 'inset 0 0 0 1px var(--line)',
                  fontSize: '14px',
                  fontWeight: '700',
                  textAlign: 'center',
                }}
              >
                Log Out
              </button>
            </div>
          )}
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <span style={{ fontSize: '14px', fontWeight: '600' }}>Your Area</span>
            <span
              style={{
                padding: '4px 9px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                background: 'var(--surface2)',
                color: 'var(--muted)',
              }}
            >
              Kenya
            </span>
          </div>
          <span style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>
            Sets what you see first. You can still explore everywhere.
          </span>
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
          <span style={{ fontSize: '11px', lineHeight: '1.4', color: 'var(--muted)' }}>
            All 47 counties, 290 constituencies and 1,450 wards. Source: kenya-locations, with data from IEBC
            and KNBS (CC BY 4.0).
          </span>
        </div>
        {v.sets.map((so, i) => (
          <div
            key={i}
            style={{
              borderRadius: '20px',
              background: 'var(--surface)',
              boxShadow: 'var(--shadow)',
              padding: '12px 12px 12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '14px', fontWeight: '600' }}>{so.label}</span>
              <span style={{ fontSize: '12px', lineHeight: '1.35', color: 'var(--muted)' }}>{so.sub}</span>
            </div>
            <button
              role="switch"
              aria-checked={so.on}
              aria-label={so.label}
              onClick={so.flip}
              style={{
                flex: 'none',
                width: '56px',
                height: '44px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  width: '52px',
                  height: '32px',
                  boxSizing: 'border-box',
                  padding: '3px',
                  borderRadius: '16px',
                  background: so.bg,
                  display: 'flex',
                  justifyContent: so.just,
                }}
              >
                <span
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: '#ffffff',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                  }}
                />
              </span>
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
