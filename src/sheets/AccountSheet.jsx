import Icon from '../components/Icon.jsx';

export default function AccountSheet({ v }) {
  return (
    <>
      <button
        aria-label="Close account"
        onClick={v.ac.close}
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
        aria-label="Account"
        style={{
          position: 'absolute',
          left: '0',
          right: '0',
          bottom: '0',
          maxHeight: 'calc(100% - 44px)',
          overflowY: 'auto',
          boxSizing: 'border-box',
          padding: '8px 16px 26px',
          borderRadius: '30px 30px 0 0',
          background: 'var(--bg)',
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
            <span
              style={{
                fontSize: '11px',
                fontWeight: '600',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}
            >
              {v.ac.kicker}
            </span>
            <h2 style={{ fontSize: '22px', fontWeight: '700', lineHeight: '1.15', letterSpacing: '-0.01em' }}>
              {v.ac.title}
            </h2>
            <p style={{ fontSize: '13px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.ac.sub}</p>
          </div>
          <button
            className="tap"
            aria-label="Close"
            onClick={v.ac.close}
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
        {v.ac.steps && (
          <div role="img" aria-label={v.ac.stepLabel} style={{ display: 'flex', gap: '6px' }}>
            {v.ac.segs.map((sx, i) => (
              <span key={i} style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ height: '4px', borderRadius: '2px', background: sx.bg }} />
                <span style={{ fontSize: '11px', fontWeight: '600', color: sx.fg }}>{sx.label}</span>
              </span>
            ))}
          </div>
        )}
        {v.ac.gate && (
          <p
            style={{
              borderRadius: '16px',
              background: 'var(--greentint)',
              color: 'var(--pos-text)',
              padding: '10px 12px',
              fontSize: '13px',
              fontWeight: '600',
              lineHeight: '1.35',
            }}
          >
            Voting, commenting and validating need a verified account.
          </p>
        )}
        {v.ac.isLogin && (
          <>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>Phone number</span>
              <input
                aria-label="Phone number"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="07XX XXX XXX"
                value={v.ac.phone}
                onChange={v.ac.onPhone}
                style={{
                  height: '52px',
                  boxSizing: 'border-box',
                  padding: '0 16px',
                  borderRadius: '18px',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  boxShadow: 'var(--shadow)',
                  fontSize: '15px',
                }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>PIN</span>
              <input
                aria-label="PIN"
                type="password"
                inputMode="numeric"
                autoComplete="current-password"
                placeholder="4-digit PIN"
                value={v.ac.pin}
                onChange={v.ac.onPin}
                style={{
                  height: '52px',
                  boxSizing: 'border-box',
                  padding: '0 16px',
                  borderRadius: '18px',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  boxShadow: 'var(--shadow)',
                  fontSize: '15px',
                }}
              />
            </label>
          </>
        )}
        {v.ac.isDetails && (
          <>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>Full name</span>
              <input
                aria-label="Full name"
                type="text"
                inputMode="text"
                autoComplete="name"
                placeholder="As it appears on your ID"
                value={v.ac.name}
                onChange={v.ac.onName}
                style={{
                  height: '52px',
                  boxSizing: 'border-box',
                  padding: '0 16px',
                  borderRadius: '18px',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  boxShadow: 'var(--shadow)',
                  fontSize: '15px',
                }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>Phone number</span>
              <input
                aria-label="Phone number"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="07XX XXX XXX"
                value={v.ac.phone}
                onChange={v.ac.onPhone}
                style={{
                  height: '52px',
                  boxSizing: 'border-box',
                  padding: '0 16px',
                  borderRadius: '18px',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  boxShadow: 'var(--shadow)',
                  fontSize: '15px',
                }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>Create a PIN</span>
              <input
                aria-label="Create a PIN"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                placeholder="4 digits"
                value={v.ac.pin}
                onChange={v.ac.onPin}
                style={{
                  height: '52px',
                  boxSizing: 'border-box',
                  padding: '0 16px',
                  borderRadius: '18px',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  boxShadow: 'var(--shadow)',
                  fontSize: '15px',
                }}
              />
            </label>
          </>
        )}
        {v.ac.isVerify && (
          <>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>
                National ID number
              </span>
              <input
                aria-label="National ID number"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Number on your national ID"
                value={v.ac.id}
                onChange={v.ac.onId}
                style={{
                  height: '52px',
                  boxSizing: 'border-box',
                  padding: '0 16px',
                  borderRadius: '18px',
                  background: 'var(--surface)',
                  color: 'var(--text)',
                  boxShadow: 'var(--shadow)',
                  fontSize: '15px',
                }}
              />
              <span style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>
                Never shown publicly. Used only to confirm you are a registered citizen.
              </span>
            </label>
            <button
              role="checkbox"
              aria-checked={v.ac.agree}
              onClick={v.ac.onAgree}
              style={{
                minHeight: '48px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                textAlign: 'left',
                color: 'var(--text)',
              }}
            >
              <span
                style={{
                  flex: 'none',
                  width: '24px',
                  height: '24px',
                  borderRadius: '8px',
                  background: v.ac.boxBg,
                  color: '#ffffff',
                  boxShadow: `inset 0 0 0 1.5px ${v.ac.boxRing}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {v.ac.agree && (
                  <Icon d="M5 12.500l4.500 4.500L19 7.500" size={14} weight={2.8} style={{ flex: 'none' }} />
                )}
              </span>
              <span style={{ fontSize: '13px', lineHeight: '1.35' }}>
                I agree to my ID being checked against the national register.
              </span>
            </button>
          </>
        )}
        {v.ac.isDone && (
          <div
            style={{
              borderRadius: '22px',
              background: 'var(--surface)',
              boxShadow: 'var(--shadow)',
              padding: '22px 16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '10px',
              textAlign: 'center',
            }}
          >
            <span
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'var(--green)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon d="M5 12.500l4.500 4.500L19 7.500" size={26} weight={2.8} style={{ flex: 'none' }} />
            </span>
            <span style={{ fontSize: '16px', fontWeight: '700' }}>{v.ac.doneName}</span>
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
                background: 'var(--greentint)',
                color: 'var(--pos-text)',
              }}
            >
              <Icon d="M5 12.500l4.500 4.500L19 7.500" size={12} weight={2.8} style={{ flex: 'none' }} />
              Verified ID holder
            </span>
          </div>
        )}
        {v.ac.hasErr && (
          <p role="alert" style={{ fontSize: '13px', fontWeight: '600', color: v.ac.errFg }}>
            {v.ac.err}
          </p>
        )}
        <button
          className="tap pos"
          onClick={v.ac.go}
          style={{
            flex: 'none',
            height: '56px',
            borderRadius: '28px',
            background: 'var(--green)',
            color: '#ffffff',
            fontSize: '16px',
            fontWeight: '700',
            textAlign: 'center',
          }}
        >
          {v.ac.cta}
        </button>
        {v.ac.hasAlt && (
          <button
            className="lift"
            onClick={v.ac.alt}
            style={{
              flex: 'none',
              minHeight: '44px',
              fontSize: '13px',
              fontWeight: '600',
              color: 'var(--text)',
              textAlign: 'center',
            }}
          >
            {v.ac.altLabel}
          </button>
        )}
        <p style={{ fontSize: '11px', lineHeight: '1.4', color: 'var(--muted)', textAlign: 'center' }}>
          {v.ac.foot}
        </p>
      </div>
    </>
  );
}
