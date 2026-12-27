import Icon from '../components/Icon.jsx';

export default function Feed({ v }) {
  return (
    <div
      data-scroll="1"
      style={{
        position: 'absolute',
        inset: '0',
        overflowX: 'hidden',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          flex: 'none',
          padding: '22px 16px 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <header
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}
        >
          <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: '600',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}
            >
              {v.pv.area}
            </span>
            <h1 style={{ fontSize: '30px', fontWeight: '600', lineHeight: '1.05', letterSpacing: '-0.02em' }}>
              Feed<span style={{ color: 'var(--red)' }}>.</span>
            </h1>
          </div>
          <button
            className="tap"
            aria-label={v.themeLabel}
            onClick={v.toggleTheme}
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
              color: 'var(--text)',
            }}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" style={{ width: '18px', height: '18px' }}>
              <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
            </svg>
          </button>
        </header>
        <section
          aria-label="Polls"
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '15px',
                fontWeight: '600',
              }}
            >
              <Icon d="M4 17l6-6 4 4 6-8M15 7h5v5" size={18} weight={2.2} style={{ flex: 'none' }} />
              Polls
            </span>
            <div
              role="tablist"
              aria-label="Poll order"
              style={{
                flex: 'none',
                display: 'flex',
                gap: '2px',
                padding: '3px',
                borderRadius: '23px',
                background: 'var(--surface2)',
              }}
            >
              {v.fv.ptabs.map((ft, i) => (
                <button
                  key={i}
                  className="tap"
                  role="tab"
                  aria-selected={ft.on}
                  onClick={ft.pick}
                  style={{
                    height: '40px',
                    padding: '0 14px',
                    borderRadius: '20px',
                    textAlign: 'center',
                    fontSize: '12px',
                    fontWeight: '700',
                    background: ft.bg,
                    color: ft.fg,
                  }}
                >
                  {ft.label}
                </button>
              ))}
            </div>
          </div>
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              lineHeight: '1.4',
              color: 'var(--muted)',
            }}
          >
            <span
              className="pulse"
              aria-hidden="true"
              style={{
                flex: 'none',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: 'var(--green)',
              }}
            />
            {v.fv.live}
          </span>
          {v.fv.polls.map((fp, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                paddingTop: '12px',
                borderTop: '1px solid var(--line)',
              }}
            >
              <button
                className="lift"
                aria-label={fp.openLabel}
                onClick={fp.open}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  textAlign: 'left',
                  color: 'var(--text)',
                }}
              >
                <span
                  style={{
                    flex: 'none',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'var(--pill-bg)',
                    color: 'var(--pill-fg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: '700',
                  }}
                >
                  {fp.rank}
                </span>
                <span
                  style={{ flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '3px' }}
                >
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <span style={{ minWidth: '0', fontSize: '14px', fontWeight: '700', lineHeight: '1.25' }}>
                      {fp.title}
                    </span>
                    <span style={{ flex: 'none', fontSize: '11px', color: 'var(--muted)' }}>{fp.where}</span>
                  </span>
                  <span style={{ fontSize: '13px', fontWeight: '600' }}>{fp.line}</span>
                  <span
                    style={{
                      display: 'block',
                      margin: '3px 0',
                      height: '6px',
                      borderRadius: '3px',
                      background: fp.barBg,
                      overflow: 'hidden',
                    }}
                  >
                    <span
                      className="bar"
                      style={{ display: 'block', height: '100%', width: fp.w, background: 'var(--bar)' }}
                    />
                  </span>
                  <span style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>
                    {fp.stat}
                  </span>
                </span>
              </button>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  margin: '-4px -6px -8px',
                }}
              >
                <button
                  className="lift"
                  aria-label="Comment"
                  onClick={fp.comment}
                  style={{
                    minWidth: '52px',
                    height: '44px',
                    padding: '0 6px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: 'var(--muted)',
                  }}
                >
                  <Icon
                    d="M21 12a8 8 0 0 1-11.8 7L4 20l1.2-4.4A8 8 0 1 1 21 12z"
                    size={18}
                    style={{ flex: 'none' }}
                  />
                  <span>{fp.cN}</span>
                </button>
                <button
                  className="lift"
                  aria-label="Share"
                  aria-pressed={fp.shared}
                  onClick={fp.share}
                  style={{
                    minWidth: '52px',
                    height: '44px',
                    padding: '0 6px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: fp.shareFg,
                  }}
                >
                  <Icon d="M12 15V4M8 8l4-4 4 4M5 14v5h14v-5" size={18} style={{ flex: 'none' }} />
                  <span>{fp.sN}</span>
                </button>
                <button
                  className="lift"
                  aria-label="Like"
                  aria-pressed={fp.liked}
                  onClick={fp.like}
                  style={{
                    minWidth: '52px',
                    height: '44px',
                    padding: '0 6px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: fp.likeFg,
                  }}
                >
                  <Icon
                    d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
                    size={18}
                    style={{ flex: 'none', fill: fp.likeFill }}
                  />
                  <span>{fp.lN}</span>
                </button>
                <button
                  className="lift"
                  aria-label={fp.saveLabel}
                  aria-pressed={fp.saved}
                  onClick={fp.save}
                  style={{
                    minWidth: '52px',
                    height: '44px',
                    padding: '0 6px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: '600',
                    justifyContent: 'flex-end',
                    color: fp.saveFg,
                  }}
                >
                  <Icon d="M7 4h10v16l-5-4-5 4z" size={18} style={{ flex: 'none', fill: fp.saveFill }} />
                </button>
              </div>
            </div>
          ))}
        </section>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            padding: '6px 2px 0',
          }}
        >
          <h2 style={{ fontSize: '17px', fontWeight: '700', letterSpacing: '-0.01em' }}>
            Latest In Your Area
          </h2>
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
            Sample
          </span>
        </div>
        <div
          className="noscroll"
          role="tablist"
          aria-label="Feed filter"
          style={{
            display: 'flex',
            gap: '6px',
            overflowX: 'auto',
            margin: '0 -16px',
            padding: '2px 16px 4px',
          }}
        >
          {v.fv.chips.map((fc, i) => (
            <button
              key={i}
              className="tap"
              role="tab"
              aria-selected={fc.on}
              onClick={fc.pick}
              style={{
                flex: 'none',
                height: '44px',
                padding: '0 16px',
                borderRadius: '22px',
                background: fc.bg,
                color: fc.fg,
                boxShadow: 'var(--shadow)',
                fontSize: '13px',
                fontWeight: '600',
              }}
            >
              {fc.label}
            </button>
          ))}
        </div>
        {v.fv.empty && (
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
              padding: '28px 18px',
              gap: '6px',
            }}
          >
            <p style={{ fontSize: '15px', fontWeight: '600' }}>{v.fv.emptyTitle}</p>
            <p style={{ fontSize: '13px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.fv.emptySub}</p>
          </div>
        )}
        {v.fv.posts.map((fo, i) => (
          <article
            key={i}
            style={{
              borderRadius: '22px',
              background: 'var(--surface)',
              color: 'var(--text)',
              boxShadow: 'var(--shadow)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <span
                aria-hidden="true"
                style={{
                  flex: 'none',
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  background: fo.avBg,
                  color: fo.avFg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: '700',
                }}
              >
                {fo.ini}
              </span>
              <div style={{ flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <span
                    style={{
                      minWidth: '0',
                      fontSize: '14px',
                      fontWeight: '700',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {fo.who}
                  </span>
                  <span
                    style={{
                      flex: 'none',
                      padding: '4px 9px',
                      borderRadius: '999px',
                      fontSize: '11px',
                      fontWeight: '600',
                      whiteSpace: 'nowrap',
                      background: 'var(--surface2)',
                      color: 'var(--muted)',
                    }}
                  >
                    {fo.tag}
                  </span>
                </div>
                <span style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>{fo.meta}</span>
              </div>
            </div>
            <p style={{ fontSize: '14px', fontWeight: '600', lineHeight: '1.4' }}>{fo.text}</p>
            <p style={{ fontSize: '13px', lineHeight: '1.45', color: 'var(--muted)' }}>{fo.more}</p>
            <button
              className="lift"
              onClick={fo.open}
              style={{
                alignSelf: 'flex-start',
                maxWidth: '100%',
                minHeight: '40px',
                padding: '0 10px 0 14px',
                borderRadius: '20px',
                background: 'var(--surface2)',
                color: 'var(--text)',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '12px',
                fontWeight: '600',
                textAlign: 'left',
              }}
            >
              <span
                style={{ minWidth: '0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              >
                {fo.ctx}
              </span>
              <Icon d="M9 6l6 6-6 6" size={14} weight={2.4} style={{ flex: 'none' }} />
            </button>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                margin: '-4px -6px -8px',
              }}
            >
              <button
                className="lift"
                aria-label="Comment"
                onClick={fo.comment}
                style={{
                  minWidth: '52px',
                  height: '44px',
                  padding: '0 6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--muted)',
                }}
              >
                <Icon
                  d="M21 12a8 8 0 0 1-11.8 7L4 20l1.2-4.4A8 8 0 1 1 21 12z"
                  size={18}
                  style={{ flex: 'none' }}
                />
                <span>{fo.cN}</span>
              </button>
              <button
                className="lift"
                aria-label="Share"
                aria-pressed={fo.shared}
                onClick={fo.share}
                style={{
                  minWidth: '52px',
                  height: '44px',
                  padding: '0 6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: fo.shareFg,
                }}
              >
                <Icon d="M12 15V4M8 8l4-4 4 4M5 14v5h14v-5" size={18} style={{ flex: 'none' }} />
                <span>{fo.sN}</span>
              </button>
              <button
                className="lift"
                aria-label="Like"
                aria-pressed={fo.liked}
                onClick={fo.like}
                style={{
                  minWidth: '52px',
                  height: '44px',
                  padding: '0 6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: fo.likeFg,
                }}
              >
                <Icon
                  d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
                  size={18}
                  style={{ flex: 'none', fill: fo.likeFill }}
                />
                <span>{fo.lN}</span>
              </button>
              <button
                className="lift"
                aria-label={fo.saveLabel}
                aria-pressed={fo.saved}
                onClick={fo.save}
                style={{
                  minWidth: '52px',
                  height: '44px',
                  padding: '0 6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  fontWeight: '600',
                  justifyContent: 'flex-end',
                  color: fo.saveFg,
                }}
              >
                <Icon d="M7 4h10v16l-5-4-5 4z" size={18} style={{ flex: 'none', fill: fo.saveFill }} />
              </button>
            </div>
          </article>
        ))}
        <div aria-hidden="true" style={{ flex: 'none', height: '110px' }} />
      </div>
    </div>
  );
}
