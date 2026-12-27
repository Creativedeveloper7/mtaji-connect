import Icon from '../components/Icon.jsx';

export default function CompareSheet({ v }) {
  return (
    <>
      <button
        aria-label="Close compare"
        onClick={v.cmp.close}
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
        aria-label="Compare candidates"
        style={{
          position: 'absolute',
          left: '0',
          right: '0',
          bottom: '0',
          zIndex: '7',
          maxHeight: 'calc(100% - 44px)',
          overflowY: 'auto',
          boxSizing: 'border-box',
          padding: '8px 16px 26px',
          borderRadius: '30px 30px 0 0',
          background: 'var(--bg)',
          color: 'var(--text)',
          boxShadow: '0 -12px 40px rgba(0,0,0,0.18)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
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
              Compare Candidates
            </h2>
            <p style={{ fontSize: '13px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.cmp.sub}</p>
          </div>
          <button
            className="tap"
            aria-label="Close"
            onClick={v.cmp.close}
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
        {v.cmp.rows.map((cr, i) => (
          <button
            key={i}
            className="lift"
            role="checkbox"
            aria-checked={cr.on}
            onClick={cr.pick}
            style={{
              flex: 'none',
              minHeight: '64px',
              boxSizing: 'border-box',
              padding: '8px 14px 8px 10px',
              borderRadius: '22px',
              background: 'var(--surface)',
              color: 'var(--text)',
              boxShadow: cr.ring,
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              textAlign: 'left',
            }}
          >
            <span
              style={{
                flex: 'none',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: cr.rkBg,
                color: cr.rkFg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                fontWeight: '700',
              }}
            >
              {cr.rank}
            </span>
            <span style={{ flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span
                style={{
                  fontSize: '15px',
                  fontWeight: '700',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {cr.name}
              </span>
              <span
                style={{
                  fontSize: '12px',
                  color: 'var(--muted)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {cr.party}
              </span>
            </span>
            <span
              style={{
                flex: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '2px',
              }}
            >
              <span style={{ fontSize: '15px', fontWeight: '700' }}>{cr.poll}</span>
              <span style={{ fontSize: '11px', fontWeight: '700', color: cr.tagFg }}>{cr.tag}</span>
            </span>
          </button>
        ))}
        <p style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.cmp.hint}</p>
        <button
          className="tap pos"
          onClick={v.cmp.go}
          style={{
            flex: 'none',
            height: '56px',
            borderRadius: '28px',
            background: v.cmp.goBg,
            color: v.cmp.goFg,
            fontSize: '16px',
            fontWeight: '700',
            textAlign: 'center',
          }}
        >
          {v.cmp.cta}
        </button>
      </div>
    </>
  );
}
