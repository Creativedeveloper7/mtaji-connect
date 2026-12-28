import Icon from '../components/Icon.jsx';

export default function ManifestosSheet({ v }) {
  return (
    <>
      <button
        aria-label="Close manifestos"
        onClick={v.closeSheet}
        style={{
          position: 'absolute',
          inset: '0',
          width: '100%',
          height: '100%',
          background: 'rgba(12,12,12,0.3)',
          backdropFilter: 'blur(3px)',
        }}
      />
      <div
        role="dialog"
        aria-label="Manifestos"
        style={{
          position: 'absolute',
          left: '0',
          right: '0',
          bottom: '0',
          height: '644px',
          boxSizing: 'border-box',
          borderRadius: '30px 30px 0 0',
          overflow: 'hidden',
          background: 'var(--bg)',
          boxShadow: '0 -12px 40px rgba(0,0,0,0.18)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            flex: 'none',
            padding: '8px 16px 12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              alignSelf: 'center',
              width: '40px',
              height: '4px',
              borderRadius: '2px',
              background: 'var(--line)',
            }}
          />
          <div
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '-0.01em' }}>Manifestos</h2>
              <p style={{ fontSize: '12px', color: 'var(--muted)' }}>
                Shows citizen support, not proof of delivery.
              </p>
            </div>
            <button
              className="tap"
              aria-label="Close"
              onClick={v.closeSheet}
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
            {v.pair.map((c, i) => (
              <div
                key={i}
                style={{
                  minWidth: '0',
                  borderRadius: '16px',
                  background: c.block,
                  color: '#ffffff',
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                }}
              >
                <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '1px' }}>
                  <span style={{ fontSize: '17px', fontWeight: '700', lineHeight: '1.15' }}>{c.first}</span>
                  <span style={{ fontSize: '11px', color: '#e8e8e8' }}>Strength index</span>
                </div>
                <span
                  style={{
                    flex: 'none',
                    fontSize: '26px',
                    fontWeight: '700',
                    lineHeight: '1',
                    letterSpacing: '-0.02em',
                  }}
                >
                  {c.mIndex}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            flex: '1',
            minHeight: '0',
            overflowY: 'auto',
            boxSizing: 'border-box',
            padding: '12px 16px 22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {v.mf.show && (
            <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span style={{ fontSize: '13px', fontWeight: '600', lineHeight: '1.3' }}>{v.mf.ask}</span>
              <div
                role="radiogroup"
                aria-label="Manifesto preference"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}
              >
                {v.mf.opts.map((mo, i) => (
                  <button
                    key={i}
                    className="tap"
                    role="radio"
                    aria-checked={mo.on}
                    onClick={mo.pick}
                    style={{
                      height: '44px',
                      padding: '0 10px',
                      borderRadius: '22px',
                      background: mo.bg,
                      color: mo.fg,
                      boxShadow: 'inset 0 0 0 1px var(--line)',
                      fontSize: '13px',
                      fontWeight: '700',
                      textAlign: 'center',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {mo.label}
                  </button>
                ))}
              </div>
              <p style={{ fontSize: '11px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.mf.how}</p>
              <div
                className="noscroll"
                role="group"
                aria-label="Pledge category"
                style={{
                  display: 'flex',
                  gap: '6px',
                  overflowX: 'auto',
                  margin: '0 -16px',
                  padding: '0 16px 2px',
                }}
              >
                {v.mf.cats.map((mc, i) => (
                  <button
                    key={i}
                    className="tap"
                    aria-pressed={mc.on}
                    onClick={mc.pick}
                    style={{
                      flex: 'none',
                      height: '40px',
                      padding: '0 14px',
                      borderRadius: '20px',
                      background: mc.bg,
                      color: mc.fg,
                      boxShadow: 'inset 0 0 0 1px var(--line)',
                      fontSize: '12px',
                      fontWeight: '600',
                    }}
                  >
                    {mc.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div
            style={{
              flex: 'none',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '10px',
            }}
          >
            {v.pair.map((c, i) => (
              <div key={i} style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {c.noPledges && (
                  <p
                    style={{
                      borderRadius: '18px',
                      background: 'var(--surface)',
                      boxShadow: 'var(--shadow)',
                      padding: '14px 12px',
                      fontSize: '12px',
                      lineHeight: '1.4',
                      color: 'var(--muted)',
                    }}
                  >
                    No pledges published here yet.
                  </p>
                )}
                {c.pledges.map((pl, i) => (
                  <div
                    key={i}
                    style={{
                      borderRadius: '18px',
                      background: pl.cardBg,
                      boxShadow: 'var(--shadow)',
                      padding: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <span
                      style={{
                        alignSelf: 'flex-start',
                        padding: '4px 9px',
                        borderRadius: '999px',
                        fontSize: '11px',
                        fontWeight: '600',
                        whiteSpace: 'nowrap',
                        background: 'var(--surface)',
                        color: 'var(--muted)',
                        boxShadow: 'inset 0 0 0 1px var(--line)',
                      }}
                    >
                      {pl.cat}
                    </span>
                    <p style={{ minHeight: '36px', fontSize: '13px', fontWeight: '600', lineHeight: '1.35' }}>
                      {pl.text}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                      <span
                        style={{
                          fontSize: '28px',
                          fontWeight: '700',
                          lineHeight: '1',
                          letterSpacing: '-0.02em',
                          color: pl.color,
                        }}
                      >
                        {pl.pct}%
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--muted)' }}>support</span>
                    </div>
                    <div style={{ height: '6px', borderRadius: '3px', background: 'var(--line)' }}>
                      <div
                        className="bar"
                        style={{ height: '6px', width: pl.w, borderRadius: '3px', background: pl.color }}
                      />
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                      {pl.yes} yes · {pl.no} no
                    </span>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        gap: '6px',
                        paddingTop: '4px',
                        fontSize: '11px',
                      }}
                    >
                      <span
                        style={{
                          fontWeight: '600',
                          letterSpacing: '0.05em',
                          textTransform: 'uppercase',
                          color: 'var(--muted)',
                        }}
                      >
                        Your vote
                      </span>
                      <span style={{ fontWeight: '600' }}>{pl.mine}</span>
                    </div>
                    <div
                      role="radiogroup"
                      aria-label="Your vote on this pledge"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                        height: '44px',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        background: 'var(--surface)',
                        boxShadow: 'inset 0 0 0 1px var(--line)',
                      }}
                    >
                      <button
                        className="seg"
                        role="radio"
                        aria-checked={pl.yesOn}
                        onClick={pl.voteYes}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          fontWeight: '700',
                          letterSpacing: '0.05em',
                          background: pl.backBg,
                          color: pl.backFg,
                        }}
                      >
                        {pl.yesOn && <Icon d="M5 12.5l4.5 4.5L19 7.5" size={12} weight={3.2} />} BACK{' '}
                      </button>
                      <button
                        className="seg"
                        role="radio"
                        aria-checked={pl.noOn}
                        onClick={pl.voteNo}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          fontWeight: '700',
                          letterSpacing: '0.05em',
                          boxShadow: 'inset 1px 0 0 var(--line)',
                          background: pl.oppBg,
                          color: pl.oppFg,
                        }}
                      >
                        {pl.noOn && <Icon d="M6 6l12 12M18 6L6 18" size={12} weight={3.2} join="miter" />}{' '}
                        OPPOSE{' '}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p style={{ flex: 'none', fontSize: '11px', lineHeight: '1.4', color: 'var(--muted)' }}>
            Prototype with placeholder candidates, polls and tallies.
          </p>
        </div>
      </div>
    </>
  );
}
