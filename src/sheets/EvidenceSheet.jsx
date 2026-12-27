import Icon from '../components/Icon.jsx';

export default function EvidenceSheet({ v }) {
  return (
    <>
      <button
        aria-label="Close evidence form"
        onClick={v.evf.close}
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
        aria-label="Submit evidence"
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
              Track record
            </span>
            <h2 style={{ fontSize: '22px', fontWeight: '700', lineHeight: '1.15', letterSpacing: '-0.01em' }}>
              Submit Evidence
            </h2>
            <p style={{ fontSize: '13px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.evf.sub}</p>
          </div>
          <button
            className="tap"
            aria-label="Close"
            onClick={v.evf.close}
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>
            Which record is this about?
          </span>
          <div
            role="radiogroup"
            aria-label="Record"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}
          >
            {v.evf.recs.map((er, i) => (
              <button
                key={i}
                className="tap"
                role="radio"
                aria-checked={er.on}
                onClick={er.pick}
                style={{
                  minHeight: '44px',
                  padding: '6px 14px',
                  borderRadius: '22px',
                  background: er.bg,
                  color: er.fg,
                  boxShadow: 'inset 0 0 0 1px var(--line)',
                  fontSize: '13px',
                  fontWeight: '600',
                  textAlign: 'left',
                }}
              >
                {er.label}
              </button>
            ))}
          </div>
        </div>
        {v.evf.isNew && (
          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>
              Project or commitment
            </span>
            <input
              aria-label="Project or commitment"
              type="text"
              placeholder="For example: new footbridge at the market"
              value={v.evf.title}
              onChange={v.evf.onTitle}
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
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>Your proof</span>
          <div
            role="tablist"
            aria-label="Type of proof"
            style={{
              display: 'flex',
              gap: '2px',
              padding: '3px',
              borderRadius: '25px',
              background: 'var(--surface2)',
            }}
          >
            {v.evf.kinds.map((ek, i) => (
              <button
                key={i}
                className="tap"
                role="tab"
                aria-selected={ek.on}
                onClick={ek.pick}
                style={{
                  flex: '1',
                  height: '44px',
                  borderRadius: '22px',
                  background: ek.bg,
                  color: ek.fg,
                  fontSize: '13px',
                  fontWeight: '700',
                  textAlign: 'center',
                }}
              >
                {ek.label}
              </button>
            ))}
          </div>
          {v.evf.isFile && (
            <label
              className="tap"
              style={{
                position: 'relative',
                minHeight: '56px',
                boxSizing: 'border-box',
                padding: '8px 16px',
                borderRadius: '18px',
                background: 'var(--surface)',
                color: 'var(--text)',
                boxShadow: `inset 0 0 0 1.500px ${v.evf.fileRing}`,
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '14px',
                fontWeight: '600',
                overflow: 'hidden',
              }}
            >
              <input
                aria-label={v.evf.fileAria}
                type="file"
                accept={v.evf.accept}
                onChange={v.evf.onFile}
                style={{
                  position: 'absolute',
                  left: '0',
                  top: '0',
                  width: '100%',
                  height: '100%',
                  opacity: '0',
                }}
              />
              <Icon
                d="M20 11.500l-8 8a5 5 0 0 1-7-7l8.500-8.500a3.500 3.500 0 0 1 5 5L10 17.500a2 2 0 0 1-3-3l7.500-7.500"
                size={18}
                style={{ flex: 'none' }}
              />
              <span
                style={{ minWidth: '0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              >
                {v.evf.fileLabel}
              </span>
            </label>
          )}
          {v.evf.isLink && (
            <input
              aria-label="Link"
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder="https://"
              value={v.evf.link}
              onChange={v.evf.onLink}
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
          )}
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>
            What does it show?
          </span>
          <input
            aria-label="What does it show?"
            type="text"
            placeholder="One or two plain sentences"
            value={v.evf.note}
            onChange={v.evf.onNote}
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
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
          <label style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>
              Date seen (optional)
            </span>
            <input
              aria-label="Date seen"
              type="date"
              value={v.evf.date}
              onChange={v.evf.onDate}
              style={{
                height: '52px',
                boxSizing: 'border-box',
                borderRadius: '18px',
                background: 'var(--surface)',
                color: 'var(--text)',
                boxShadow: 'var(--shadow)',
                minWidth: '0',
                padding: '0 12px',
                fontSize: '14px',
              }}
            />
          </label>
          <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--muted)' }}>Place</span>
            <span
              style={{
                height: '52px',
                boxSizing: 'border-box',
                padding: '0 14px',
                borderRadius: '18px',
                background: 'var(--surface2)',
                color: 'var(--text)',
                display: 'flex',
                alignItems: 'center',
                fontSize: '13px',
                fontWeight: '600',
                lineHeight: '1.2',
              }}
            >
              {v.evf.where}
            </span>
          </div>
        </div>
        {v.evf.hasErr && (
          <p role="alert" style={{ fontSize: '13px', fontWeight: '600', color: v.evf.errFg }}>
            {v.evf.err}
          </p>
        )}
        <button
          className="tap pos"
          onClick={v.evf.go}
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
          Send For Review
        </button>
        <p style={{ fontSize: '11px', lineHeight: '1.4', color: 'var(--muted)', textAlign: 'center' }}>
          Reviewers check every submission before it shows publicly. Prototype: your file stays on your phone
          and nothing is sent.
        </p>
      </div>
    </>
  );
}
