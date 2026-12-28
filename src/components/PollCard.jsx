import Icon from './Icon.jsx';

export default function PollCard({ pc }) {
  return (
    <div
      style={{
        borderRadius: '22px',
        background: 'var(--surface)',
        color: 'var(--text)',
        boxShadow: 'var(--shadow)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', lineHeight: '1.2' }}>{pc.title}</h3>
          <span style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>{pc.where}</span>
        </div>
        <span
          style={{
            flex: 'none',
            padding: '4px 9px',
            borderRadius: '999px',
            fontSize: '11px',
            fontWeight: '600',
            whiteSpace: 'nowrap',
            background: pc.stBg,
            color: pc.stFg,
          }}
        >
          {pc.status}
        </span>
      </div>
      {pc.rows.map((pw, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              fontSize: '13px',
            }}
          >
            <span
              style={{
                minWidth: '0',
                fontWeight: '600',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {pw.name}
            </span>
            <span style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontWeight: '700' }}>{pw.pct}</span>
            </span>
          </div>
          <span
            style={{
              display: 'block',
              height: '8px',
              borderRadius: '4px',
              background: 'var(--surface2)',
              overflow: 'hidden',
            }}
          >
            <span
              className="bar"
              style={{
                display: 'block',
                height: '100%',
                width: pw.w,
                borderRadius: '4px',
                background: pw.color,
              }}
            />
          </span>
        </div>
      ))}
      <span style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>{pc.stats}</span>
      {pc.voting && (
        <div
          role="group"
          aria-label="Your vote"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px' }}
        >
          {pc.opts.map((po, i) => (
            <button
              key={i}
              className="tap"
              onClick={po.pick}
              style={{
                height: '44px',
                padding: '0 10px',
                borderRadius: '22px',
                background: po.sure ? 'var(--green)' : 'rgba(0,0,0,0)',
                color: po.sure ? '#ffffff' : 'var(--text)',
                boxShadow: 'inset 0 0 0 1px var(--line)',
                fontSize: '13px',
                fontWeight: '700',
                textAlign: 'center',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {po.label}
            </button>
          ))}
        </div>
      )}
      {pc.voting && pc.sure && (
        <span role="status" style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>
          Tap Confirm to cast your vote. It cannot be changed.
        </span>
      )}
      {pc.voted && (
        <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--pos-text)' }}>{pc.mine}</span>
      )}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          className="tap"
          aria-pressed={pc.following}
          onClick={pc.follow}
          style={{
            flex: '1',
            minWidth: '0',
            height: '44px',
            borderRadius: '22px',
            background: pc.fBg,
            color: pc.fFg,
            boxShadow: 'inset 0 0 0 1px var(--line)',
            fontSize: '13px',
            fontWeight: '700',
            textAlign: 'center',
          }}
        >
          {pc.fLabel}
        </button>
        {pc.canRegister && (
          <button
            className="tap"
            aria-pressed={pc.registered}
            onClick={pc.register}
            style={{
              flex: '1',
              minWidth: '0',
              height: '44px',
              borderRadius: '22px',
              background: pc.rBg,
              color: pc.rFg,
              boxShadow: 'inset 0 0 0 1px var(--line)',
              fontSize: '13px',
              fontWeight: '700',
              textAlign: 'center',
            }}
          >
            {pc.rLabel}
          </button>
        )}
        <button
          className="tap"
          aria-label={pc.openLabel}
          onClick={pc.open}
          style={{
            flex: 'none',
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            background: 'var(--pill-bg)',
            color: 'var(--pill-fg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon d="M9 6l6 6-6 6" size={16} weight={2.4} style={{ flex: 'none' }} />
        </button>
      </div>
    </div>
  );
}
