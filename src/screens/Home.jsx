import Icon from '../components/Icon.jsx';
import sifunaPhoto from '../assets/candidate-sifuna.jpg';
import homeCrowd from '../assets/home-crowd.jpg';
import rutoPhoto from '../assets/candidate-ruto.jpg';

export default function Home({ v }) {
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: '0',
          overflow: 'hidden auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          className="hero"
          style={{
            flex: 'none',
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(160deg, #222222 0%, #0c0c0c 62%)',
            color: '#ffffff',
            borderRadius: '0 0 28px 28px',
            padding: '18px 16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <img
            src={homeCrowd}
            alt=""
            style={{
              position: 'absolute',
              inset: '0',
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: '50% 30%',
            }}
          />
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '0',
              pointerEvents: 'none',
              background:
                'radial-gradient(150px 80px at 70px 44px, rgba(12,12,12,0.6) 0%, rgba(12,12,12,0) 100%), linear-gradient(180deg, rgba(12,12,12,0.66) 0%, rgba(12,12,12,0.22) 34%, rgba(12,12,12,0.5) 58%, rgba(12,12,12,0.94) 100%)',
            }}
          />
          <header
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '44px' }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <svg
                aria-hidden="true"
                viewBox="0 0 32 28"
                style={{ width: '32px', height: '28px' }}
                fill="none"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 24V5l12 13" stroke="#ffffff" />
                <path d="M16 18L28 5v19" stroke="#e02626" />
              </svg>
              <span style={{ display: 'flex', flexDirection: 'column', gap: '3px', lineHeight: '1' }}>
                <span
                  style={{
                    fontFamily: "'Unbounded Variable', 'DM Sans Variable', sans-serif",
                    fontWeight: '700',
                    fontSize: '17px',
                    letterSpacing: '-0.02em',
                  }}
                >
                  Mtaji
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '500',
                    letterSpacing: '0.22em',
                    textTransform: 'uppercase',
                    color: '#d6d6d6',
                  }}
                >
                  Connect
                </span>
              </span>
            </span>
            <button
              className="tap"
              aria-label={v.themeLabel}
              onClick={v.toggleTheme}
              style={{
                flex: 'none',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.16)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" style={{ width: '18px', height: '18px' }}>
                <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
              </svg>
            </button>
          </header>
          <div aria-hidden="true" style={{ height: '62px' }} />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              height: '56px',
              padding: '0 6px 0 16px',
              borderRadius: '28px',
              background: '#ffffff',
              color: '#0c0c0c',
            }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              style={{ flex: 'none', width: '18px', height: '18px' }}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M16.500 16.500L21 21" />
            </svg>
            <input
              aria-label="Search by name, region or seat"
              placeholder="Name, Region Or Seat"
              value={v.q}
              onChange={v.onQ}
              style={{
                flex: '1',
                minWidth: '0',
                height: '44px',
                background: 'transparent',
                fontSize: '15px',
              }}
            />
            <span
              style={{
                flex: 'none',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                height: '44px',
                padding: '0 10px 0 12px',
                borderRadius: '22px',
                background: '#f5c400',
                color: '#161614',
              }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                style={{ width: '15px', height: '15px' }}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              >
                <path d="M12 21s-7-6.200-7-11a7 7 0 0 1 14 0c0 4.800-7 11-7 11z" />
                <circle cx="12" cy="10" r="2.500" />
              </svg>
              <button
                aria-label={v.placeAria}
                onClick={v.openLoc}
                style={{
                  height: '44px',
                  maxWidth: '150px',
                  padding: '0 20px 0 6px',
                  background: 'transparent',
                  color: '#161614',
                  fontSize: '14px',
                  fontWeight: '600',
                  textAlign: 'left',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {v.placeLabel}
              </button>
              <Icon
                d="M6 9l6 6 6-6"
                size={14}
                weight={2.5}
                style={{ flex: 'none', position: 'absolute', right: '10px', pointerEvents: 'none' }}
              />
            </span>
          </div>
          <div role="group" aria-label="Seat" className="seats noscroll">
            {v.seats.map((st, i) => (
              <button
                key={i}
                className="tap"
                aria-pressed={st.on}
                onClick={(e) => {
                  st.pick();
                  e.currentTarget.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
                }}
                style={{
                  flex: '1 0 auto',
                  height: '44px',
                  padding: '0 9px',
                  borderRadius: '22px',
                  textAlign: 'center',
                  fontSize: '12px',
                  fontWeight: '600',
                  background: st.bg,
                  color: st.fg,
                }}
              >
                {st.label}
              </button>
            ))}
          </div>
          {v.noMatch && (
            <p style={{ textAlign: 'center', fontSize: '13px', color: '#e8e8e8' }}>
              No Match Yet. Showing {v.region} · {v.seatLabel}.
            </p>
          )}
        </div>
        <div
          style={{
            flex: '1 0 auto',
            boxSizing: 'border-box',
            padding: '8px 16px 22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ flex: '1 0 auto', display: 'flex', alignItems: 'center' }}>
            <div className="pair">
              <div
                style={{
                  position: 'absolute',
                  left: '10px',
                  top: '0',
                  width: '168px',
                  height: '214px',
                  borderRadius: '24px',
                  overflow: 'hidden',
                  background: '#cdeedd',
                  boxShadow: 'var(--shadow)',
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 150"
                  style={{ position: 'absolute', left: '14%', bottom: '0', width: '72%' }}
                >
                  <ellipse cx="60" cy="50" rx="24" ry="28" fill="#0c0c0c" fillOpacity="0.3" />
                  <path
                    d="M48 72h24v14c18 4 34 14 40 34v30H8v-30c6-20 22-30 40-34z"
                    fill="#0c0c0c"
                    fillOpacity="0.3"
                  />
                </svg>
                <div
                  data-picture-slot=""
                  style={{
                    position: 'absolute',
                    inset: '0',
                    boxSizing: 'border-box',
                    padding: '14px 14px 0',
                    background: 'rgba(255,255,255,0.02)',
                    color: '#0c0c0c',
                    fontSize: '11px',
                    fontWeight: '500',
                  }}
                >
                  Add photo
                </div>
                {v.a.hasPhoto && (
                  <img
                    src={rutoPhoto}
                    alt=""
                    style={{
                      position: 'absolute',
                      inset: '0',
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: '50% 0',
                    }}
                  />
                )}
                <span
                  style={{
                    position: 'absolute',
                    left: '8px',
                    right: '8px',
                    bottom: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '6px',
                  }}
                >
                  <span
                    style={{
                      padding: '5px 9px',
                      borderRadius: '999px',
                      background: '#0c0c0c',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: '600',
                      letterSpacing: '0.03em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {v.a.pollTag}
                  </span>
                  <span
                    style={{
                      alignSelf: 'stretch',
                      boxSizing: 'border-box',
                      padding: '10px 12px',
                      borderRadius: '18px',
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                    }}
                  >
                    <span
                      style={{ fontSize: '14px', fontWeight: '600', lineHeight: '1.15', color: '#0c0c0c' }}
                    >
                      {v.a.name}
                    </span>
                    <span style={{ fontSize: '11px', color: '#6f6f6f' }}>{v.a.party}</span>
                  </span>
                </span>
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: '182px',
                  top: '44px',
                  width: '168px',
                  height: '214px',
                  borderRadius: '24px',
                  overflow: 'hidden',
                  transform: 'rotate(5deg)',
                  background: '#e2e2e2',
                  boxShadow: 'var(--shadow)',
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 150"
                  style={{ position: 'absolute', left: '14%', bottom: '0', width: '72%' }}
                >
                  <ellipse cx="60" cy="50" rx="24" ry="28" fill="#0c0c0c" fillOpacity="0.3" />
                  <path
                    d="M48 72h24v14c18 4 34 14 40 34v30H8v-30c6-20 22-30 40-34z"
                    fill="#0c0c0c"
                    fillOpacity="0.3"
                  />
                </svg>
                <div
                  data-picture-slot=""
                  style={{
                    position: 'absolute',
                    inset: '0',
                    boxSizing: 'border-box',
                    padding: '14px 14px 0',
                    background: 'rgba(255,255,255,0.02)',
                    color: '#0c0c0c',
                    fontSize: '11px',
                    fontWeight: '500',
                  }}
                >
                  Add photo
                </div>
                {v.b.hasPhoto && (
                  <img
                    src={sifunaPhoto}
                    alt=""
                    style={{
                      position: 'absolute',
                      inset: '0',
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: '50% 0',
                    }}
                  />
                )}
                <span
                  style={{
                    position: 'absolute',
                    left: '8px',
                    right: '8px',
                    bottom: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '6px',
                  }}
                >
                  <span
                    style={{
                      padding: '5px 9px',
                      borderRadius: '999px',
                      background: '#0c0c0c',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: '600',
                      letterSpacing: '0.03em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {v.b.pollTag}
                  </span>
                  <span
                    style={{
                      alignSelf: 'stretch',
                      boxSizing: 'border-box',
                      padding: '10px 12px',
                      borderRadius: '18px',
                      background: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '2px',
                    }}
                  >
                    <span
                      style={{ fontSize: '14px', fontWeight: '600', lineHeight: '1.15', color: '#0c0c0c' }}
                    >
                      {v.b.name}
                    </span>
                    <span style={{ fontSize: '11px', color: '#6f6f6f' }}>{v.b.party}</span>
                  </span>
                </span>
              </div>
              <button
                className="tap"
                aria-label="Choose which two candidates to compare"
                onClick={v.toggleMore}
                style={{
                  position: 'absolute',
                  left: '156px',
                  top: '96px',
                  width: '48px',
                  height: '48px',
                  boxSizing: 'border-box',
                  borderRadius: '50%',
                  background: 'var(--pill-bg)',
                  color: 'var(--pill-fg)',
                  border: '3px solid var(--bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon d="M12 5v14M5 12h14" size={18} weight={2.2} join="miter" />
              </button>
              {v.hasMore && (
                <button
                  className="tap"
                  aria-expanded={v.moreOpen}
                  onClick={v.toggleMore}
                  style={{
                    position: 'absolute',
                    left: '10px',
                    top: '228px',
                    height: '44px',
                    padding: '0 16px',
                    borderRadius: '22px',
                    background: '#0c0c0c',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: '700',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  +{v.moreCount} More In Poll
                </button>
              )}
              {v.moreOpen && (
                <div
                  style={{
                    position: 'absolute',
                    left: '10px',
                    top: '170px',
                    width: '220px',
                    boxSizing: 'border-box',
                    padding: '14px 16px',
                    borderRadius: '20px',
                    background: '#ffffff',
                    color: '#0c0c0c',
                    boxShadow: '0 18px 40px rgba(0,0,0,0.18)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: '700',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      color: '#6f6f6f',
                    }}
                  >
                    Also In The Poll
                  </span>
                  {v.extras.map((ex, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '10px',
                        fontSize: '14px',
                      }}
                    >
                      <span>{ex.name}</span>
                      <span style={{ fontWeight: '600' }}>{ex.poll}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div
            style={{
              flex: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              textAlign: 'center',
            }}
          >
            <h1 style={{ fontSize: '34px', lineHeight: '1.1', fontWeight: '600', letterSpacing: '-0.02em' }}>
              Track Your
              <br />
              Perfect {v.seatLabel}
              <span style={{ color: 'var(--red)' }}>.</span>
            </h1>
            <p style={{ fontSize: '14px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.blurb}</p>
          </div>
          <button
            className="tap pos"
            onClick={v.go}
            style={{
              flex: 'none',
              height: '60px',
              borderRadius: '30px',
              background: 'var(--cta)',
              color: 'var(--cta-fg)',
              textAlign: 'center',
              fontSize: '16px',
              fontWeight: '600',
              boxShadow: '0 12px 26px rgba(0,138,57,0.26)',
            }}
          >
            Get Started
          </button>
        </div>
      </div>
      {v.hasSugs && (
        <div
          role="listbox"
          aria-label="Matching places"
          style={{
            position: 'absolute',
            left: '16px',
            right: '16px',
            top: '204px',
            zIndex: '5',
            boxSizing: 'border-box',
            padding: '6px',
            borderRadius: '22px',
            background: 'var(--surface)',
            color: 'var(--text)',
            boxShadow: '0 18px 44px rgba(0,0,0,0.28), 0 0 0 1px var(--line)',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          {v.sugs.map((sg2, i) => (
            <button
              key={i}
              className="tap"
              role="option"
              aria-selected="false"
              onClick={sg2.pick}
              style={{
                minHeight: '52px',
                boxSizing: 'border-box',
                padding: '6px 12px 6px 8px',
                borderRadius: '16px',
                background: 'rgba(0,0,0,0)',
                color: 'var(--text)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                textAlign: 'left',
              }}
            >
              <span
                style={{
                  flex: 'none',
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: '#f5c400',
                  color: '#161614',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  style={{ width: '16px', height: '16px' }}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                >
                  <path d="M12 21s-7-6.200-7-11a7 7 0 0 1 14 0c0 4.800-7 11-7 11z" />
                  <circle cx="12" cy="10" r="2.500" />
                </svg>
              </span>
              <span style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '1px' }}>
                <span
                  style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {sg2.name}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{sg2.sub}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
