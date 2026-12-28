import Icon from '../components/Icon.jsx';

const LABEL = { display: 'flex', flexDirection: 'column', gap: '6px' };
const CAPTION = { fontSize: '12px', fontWeight: '600', color: 'var(--muted)' };
const BOX = {
  height: '52px',
  boxSizing: 'border-box',
  padding: '0 16px',
  borderRadius: '18px',
  background: 'var(--surface)',
  color: 'var(--text)',
  boxShadow: 'var(--shadow)',
  fontSize: '16px',
};

function Field({ label, ...input }) {
  return (
    <label style={LABEL}>
      <span style={CAPTION}>{label}</span>
      <input aria-label={label} style={BOX} {...input} />
    </label>
  );
}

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
            Sign in first to take part.
          </p>
        )}
        {v.ac.isEntry && (
          <>
            <Field
              label="Phone number"
              type="tel"
              inputMode="tel"
              autoComplete="username"
              placeholder="07XX XXX XXX"
              value={v.ac.phone}
              onChange={v.ac.onPhone}
            />
            {/* Shown while creating an account, so a typing mistake is easy to spot. */}
            <Field
              label={v.ac.isNew ? 'Choose a PIN' : 'PIN'}
              type={v.ac.isNew ? 'text' : 'password'}
              inputMode="numeric"
              autoComplete={v.ac.isNew ? 'new-password' : 'current-password'}
              maxLength={12}
              placeholder={v.ac.isNew ? 'At least 6 digits' : 'Your PIN'}
              value={v.ac.pin}
              onChange={v.ac.onPin}
            />
          </>
        )}
        {v.ac.isDetails && (
          <>
            <Field
              label="Full name"
              type="text"
              autoComplete="name"
              maxLength={80}
              placeholder="As it appears on your ID"
              value={v.ac.name}
              onChange={v.ac.onName}
            />
            {v.ac.home.map((p) => (
              <label key={p.label} style={LABEL}>
                <span style={CAPTION}>Home {p.label.toLowerCase()}</span>
                <select
                  aria-label={`Home ${p.label.toLowerCase()}`}
                  value={p.value}
                  onChange={p.pick}
                  style={BOX}
                >
                  {p.opts.map((o) => (
                    <option key={o.name} style={{ color: '#0c0c0c', background: '#ffffff' }}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </>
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
