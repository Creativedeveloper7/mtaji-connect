import Icon from '../components/Icon.jsx';

export default function ActionsSheet({ v }) {
  return (
    <>
      <button
        aria-label="Close actions"
        onClick={v.closeAct}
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
        aria-label="Actions"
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
            <span
              style={{
                fontSize: '11px',
                fontWeight: '600',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}
            >
              {v.act.kicker}
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: '700', lineHeight: '1.15', letterSpacing: '-0.01em' }}>
              {v.act.title}
            </h2>
            <p style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.act.room}</p>
          </div>
          <button
            className="tap"
            aria-label="Close"
            onClick={v.closeAct}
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
        {v.act.items.map((ai, i) => (
          <button
            key={i}
            className="lift"
            aria-pressed={ai.on}
            onClick={ai.go}
            style={{
              minHeight: '58px',
              boxSizing: 'border-box',
              padding: '8px 12px',
              borderRadius: '20px',
              background: 'var(--surface)',
              color: 'var(--text)',
              boxShadow: 'var(--shadow)',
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
                background: ai.bg,
                color: ai.fg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon d={ai.d} size={18} weight={2.2} />
            </span>
            <span style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '14px', fontWeight: '600' }}>{ai.label}</span>
              <span style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>{ai.sub}</span>
            </span>
          </button>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            data-compose="1"
            aria-label="Write a comment"
            placeholder={v.act.ph}
            value={v.draft}
            onChange={v.onDraft}
            style={{
              flex: '1',
              minWidth: '0',
              height: '48px',
              boxSizing: 'border-box',
              padding: '0 16px',
              borderRadius: '24px',
              background: 'var(--surface)',
              color: 'var(--text)',
              boxShadow: 'var(--shadow)',
              fontSize: '14px',
            }}
          />
          <button
            className="tap pos"
            aria-label="Post comment"
            onClick={v.post}
            style={{
              flex: 'none',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: 'var(--green)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon d="M4 12l16-8-6 16-3-7z" size={18} weight={2.2} style={{ flex: 'none' }} />
          </button>
        </div>
        <p style={{ fontSize: '11px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.act.bridge}</p>
      </div>
    </>
  );
}
