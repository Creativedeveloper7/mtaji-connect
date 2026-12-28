import Icon from '../components/Icon.jsx';

export default function PredictionsSheet({ v }) {
  return (
    <>
      <button
        aria-label="Close predictions"
        onClick={v.closePred}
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
        aria-label="Predictions"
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.01em' }}>Predictions</h2>
            <p style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.predSub}</p>
          </div>
          <button
            className="tap"
            aria-label="Close"
            onClick={v.closePred}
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
        {v.predEmpty && (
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
              padding: '30px 18px',
              gap: '8px',
            }}
          >
            <span
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: 'var(--surface2)',
                color: 'var(--muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon d="M4 17l6-6 4 4 6-8M15 7h5v5" size={22} weight={2.2} style={{ flex: 'none' }} />
            </span>
            <p style={{ fontSize: '15px', fontWeight: '600', lineHeight: '1.3' }}>
              No active predictions for this region yet.
            </p>
            <p style={{ fontSize: '13px', lineHeight: '1.4', color: 'var(--muted)' }}>
              Check back for upcoming predictions.
            </p>
          </div>
        )}
        {v.preds.map((pd, i) => (
          <div
            key={i}
            style={{
              borderRadius: '22px',
              background: 'var(--surface)',
              color: 'var(--text)',
              boxShadow: 'var(--shadow)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}
            >
              <span
                style={{
                  padding: '4px 9px',
                  borderRadius: '999px',
                  fontSize: '11px',
                  fontWeight: '600',
                  whiteSpace: 'nowrap',
                  background: pd.stBg,
                  color: pd.stFg,
                }}
              >
                {pd.status}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{pd.where}</span>
            </div>
            <h3 style={{ fontSize: '15px', fontWeight: '700', lineHeight: '1.25' }}>{pd.title}</h3>
            <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>{pd.subject}</span>
            <p style={{ fontSize: '13px', lineHeight: '1.4' }}>{pd.desc}</p>
            <span style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>{pd.part}</span>
            <a
              className="tap pos"
              href="https://mtajiri.com/"
              target="_blank"
              rel="noopener"
              style={{
                height: '46px',
                borderRadius: '23px',
                background: 'var(--green)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '14px',
                fontWeight: '700',
                textDecoration: 'none',
              }}
            >
              View Prediction on Mtajiri
              <Icon d="M14 5h5v5M19 5l-8 8M11 7H6v11h11v-5" size={15} weight={2.2} style={{ flex: 'none' }} />
            </a>
          </div>
        ))}
        <p style={{ fontSize: '11px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.predFoot}</p>
      </div>
    </>
  );
}
