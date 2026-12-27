import Icon from '../components/Icon.jsx';
import banner2 from '../assets/banner-2.png';
import sifunaPhoto from '../assets/candidate-sifuna.jpg';
import rutoPhoto from '../assets/candidate-ruto.jpg';
import banner3 from '../assets/banner-3.png';
import bannerPower from '../assets/banner-power.jpg';

export default function Candidates({ v }) {
  return (
    <div
      data-scroll="1"
      onPointerDown={v.hold}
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
        className="hero"
        style={{
          flex: 'none',
          position: 'relative',
          overflow: 'hidden',
          background: '#ba281b',
          color: '#ffffff',
          padding: '18px 16px 100px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <img
          src={bannerPower}
          alt=""
          style={{
            position: 'absolute',
            left: '-385px',
            top: '0',
            width: '1160px',
            maxWidth: 'none',
            height: 'auto',
          }}
        />
        <img
          className="hs hs1"
          src={bannerPower}
          alt="The power of the people is greater than the people in power."
          style={{
            position: 'absolute',
            right: '-7px',
            top: '9px',
            width: '195px',
            maxWidth: 'none',
            height: 'auto',
            WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000000 84%, rgba(0,0,0,0) 100%)',
            maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000000 84%, rgba(0,0,0,0) 100%)',
          }}
        />
        <img
          className="hs hs2"
          src={banner2}
          alt=""
          style={{
            position: 'absolute',
            right: '10px',
            top: '64px',
            width: '190px',
            maxWidth: 'none',
            height: 'auto',
          }}
        />
        <img
          className="hs hs3"
          src={banner3}
          alt=""
          style={{
            position: 'absolute',
            right: '16px',
            top: '58px',
            width: '128px',
            maxWidth: 'none',
            height: 'auto',
          }}
        />
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '0',
            pointerEvents: 'none',
            background:
              'linear-gradient(180deg, rgba(12,12,12,0) 0%, rgba(12,12,12,0) 48%, rgba(12,12,12,0.8) 100%), linear-gradient(90deg, rgba(12,12,12,0.5) 0%, rgba(12,12,12,0) 56%)',
          }}
        />
        <header
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}
        >
          <button
            className="tap"
            aria-label={v.backLabel}
            onClick={v.back}
            style={{
              flex: 'none',
              minWidth: '44px',
              height: '44px',
              boxSizing: 'border-box',
              padding: v.backPad,
              borderRadius: '22px',
              background: v.backBg,
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.16)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              fontSize: '14px',
              fontWeight: '700',
            }}
          >
            <Icon d="M19 12H5M11 6l-6 6 6 6" size={18} weight={2.2} style={{ flex: 'none' }} />
            {v.backHas && <span>{v.backText}</span>}
          </button>
          <div
            role="group"
            aria-label="Jump to candidate"
            style={{
              display: 'flex',
              gap: '2px',
              padding: '3px',
              borderRadius: '25px',
              background: '#ffffff',
            }}
          >
            <button
              className="tap"
              aria-pressed={v.sa.on}
              onClick={v.jumpA}
              style={{
                height: '44px',
                padding: '0 18px',
                borderRadius: '22px',
                textAlign: 'center',
                fontSize: '14px',
                fontWeight: '700',
                background: v.sa.bgW,
                color: v.sa.fgW,
              }}
            >
              {v.a.first}
            </button>
            <button
              className="tap"
              aria-pressed={v.sb.on}
              onClick={v.jumpB}
              style={{
                height: '44px',
                padding: '0 18px',
                borderRadius: '22px',
                textAlign: 'center',
                fontSize: '14px',
                fontWeight: '700',
                background: v.sb.bgW,
                color: v.sb.fgW,
              }}
            >
              {v.b.first}
            </button>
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
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '10px',
            minHeight: '96px',
          }}
        >
          <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: '600',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#d6d6d6',
              }}
            >
              {v.seatLabel} · {v.region}
            </span>
            <h2 style={{ fontSize: '26px', fontWeight: '700', lineHeight: '1.1', letterSpacing: '-0.02em' }}>
              {v.sg.name}
            </h2>
            <span style={{ fontSize: '15px', color: '#e8e8e8' }}>{v.sg.party}</span>
          </div>
          <span
            style={{
              flex: 'none',
              padding: '7px 12px',
              borderRadius: '999px',
              background: '#ffffff',
              color: '#0c0c0c',
              fontSize: '12px',
              fontWeight: '700',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            {v.sg.pollTag}
          </span>
        </div>
      </div>
      <div
        className="rail"
        data-rail="1"
        onScroll={v.onRail}
        style={{
          flex: 'none',
          position: 'relative',
          marginTop: '-84px',
          display: 'flex',
          gap: '12px',
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          padding: '0 16px 8px',
        }}
      >
        <div
          style={{
            flex: 'none',
            width: '100%',
            scrollSnapAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
            <div
              style={{
                minWidth: '0',
                borderRadius: '20px',
                background: 'var(--surface)',
                color: 'var(--text)',
                boxShadow: '0 12px 30px rgba(0,0,0,0.16)',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  color: 'var(--muted)',
                }}
              >
                <Icon d={v.a.t1.d} size={16} weight={2.2} style={{ flex: 'none', color: 'var(--text)' }} />
                {v.a.t1.meta}
              </div>
              <span style={{ fontSize: '15px', fontWeight: '700', lineHeight: '1.25' }}>{v.a.t1.text}</span>
              {v.a.t1.hasG && (
                <span
                  style={{
                    alignSelf: 'flex-start',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: 'var(--surface2)',
                    color: 'var(--pos-text)',
                    fontSize: '11px',
                    fontWeight: '700',
                  }}
                >
                  <Icon d="M12 19V6M6 12l6-6 6 6" size={11} weight={3} style={{ flex: 'none' }} />
                  {v.a.t1.g}
                </span>
              )}
            </div>
            <div
              style={{
                minWidth: '0',
                borderRadius: '20px',
                background: 'var(--surface)',
                color: 'var(--text)',
                boxShadow: '0 12px 30px rgba(0,0,0,0.16)',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  color: 'var(--muted)',
                }}
              >
                <Icon d={v.a.t2.d} size={16} weight={2.2} style={{ flex: 'none', color: 'var(--text)' }} />
                {v.a.t2.meta}
              </div>
              <span style={{ fontSize: '15px', fontWeight: '700', lineHeight: '1.25' }}>{v.a.t2.text}</span>
              {v.a.t2.hasG && (
                <span
                  style={{
                    alignSelf: 'flex-start',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: 'var(--surface2)',
                    color: 'var(--pos-text)',
                    fontSize: '11px',
                    fontWeight: '700',
                  }}
                >
                  <Icon d="M12 19V6M6 12l6-6 6 6" size={11} weight={3} style={{ flex: 'none' }} />
                  {v.a.t2.g}
                </span>
              )}
            </div>
          </div>
          <div
            style={{
              position: 'relative',
              height: '236px',
              borderRadius: '24px',
              overflow: 'hidden',
              background: 'linear-gradient(135deg, #202020 0%, #141414 55%, #0f2a1b 100%)',
              color: '#ffffff',
              boxShadow: 'var(--shadow)',
            }}
          >
            {v.a.noPhoto && (
              <svg
                aria-hidden="true"
                viewBox="0 0 120 150"
                style={{ position: 'absolute', left: '32%', bottom: '0', width: '42%' }}
              >
                <ellipse cx="60" cy="50" rx="24" ry="28" fill="#ffffff" fillOpacity="0.16" />
                <path
                  d="M48 72h24v14c18 4 34 14 40 34v30H8v-30c6-20 22-30 40-34z"
                  fill="#ffffff"
                  fillOpacity="0.16"
                />
              </svg>
            )}
            <div
              data-picture-slot=""
              style={{
                position: 'absolute',
                inset: '0',
                boxSizing: 'border-box',
                padding: '22px 62px 0 14px',
                textAlign: 'right',
                background: 'rgba(255,255,255,0.02)',
                color: '#ffffff',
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
                  top: '0',
                  right: '0',
                  width: '66%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: '50% 8%',
                  WebkitMaskImage: 'linear-gradient(90deg, rgba(0,0,0,0) 0%, #000000 30%)',
                  maskImage: 'linear-gradient(90deg, rgba(0,0,0,0) 0%, #000000 30%)',
                }}
              />
            )}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: '0',
                pointerEvents: 'none',
                background:
                  'linear-gradient(90deg, rgba(12,12,12,0.9) 0%, rgba(12,12,12,0.5) 36%, rgba(12,12,12,0) 60%)',
              }}
            />
            <button
              className="tap"
              aria-label={v.a.actLabel}
              onClick={v.actA}
              style={{
                position: 'absolute',
                right: '12px',
                top: '12px',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: '#ffffff',
                color: '#0c0c0c',
                boxShadow: '0 6px 16px rgba(0,0,0,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon d="M12 5v14M5 12h14" size={18} weight={2.4} style={{ flex: 'none' }} />
            </button>
            <div
              style={{
                position: 'absolute',
                left: '18px',
                bottom: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
              }}
            >
              <span style={{ fontSize: '13px', color: '#e8e8e8' }}>Score index</span>
              <span
                style={{ fontSize: '54px', fontWeight: '700', lineHeight: '1', letterSpacing: '-0.03em' }}
              >
                {v.a.rating}
              </span>
              <span style={{ fontSize: '13px', color: '#d6d6d6' }}>{v.a.ratingSub}</span>
              {v.a.hasGs && (
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    paddingTop: '4px',
                    fontSize: '13px',
                    fontWeight: '700',
                    color: '#4fd58a',
                  }}
                >
                  <Icon d="M12 19V6M6 12l6-6 6 6" size={12} weight={3} style={{ flex: 'none' }} />
                  {v.a.gs}
                </span>
              )}
            </div>
            <div
              style={{
                position: 'absolute',
                right: '12px',
                bottom: '12px',
                width: '150px',
                boxSizing: 'border-box',
                padding: '12px',
                borderRadius: '18px',
                background: 'rgba(12,12,12,0.72)',
                backdropFilter: 'blur(10px)',
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.14)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  color: '#d6d6d6',
                }}
              >
                <Icon d={v.a.t3.d} size={14} weight={2.2} style={{ flex: 'none', color: '#4fd58a' }} />
                {v.a.t3.meta}
              </div>
              <span style={{ fontSize: '14px', fontWeight: '600', lineHeight: '1.25' }}>{v.a.t3.text}</span>
            </div>
          </div>
        </div>
        <div
          style={{
            flex: 'none',
            width: '100%',
            scrollSnapAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}>
            <div
              style={{
                minWidth: '0',
                borderRadius: '20px',
                background: 'var(--surface)',
                color: 'var(--text)',
                boxShadow: '0 12px 30px rgba(0,0,0,0.16)',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  color: 'var(--muted)',
                }}
              >
                <Icon d={v.b.t1.d} size={16} weight={2.2} style={{ flex: 'none', color: 'var(--text)' }} />
                {v.b.t1.meta}
              </div>
              <span style={{ fontSize: '15px', fontWeight: '700', lineHeight: '1.25' }}>{v.b.t1.text}</span>
              {v.b.t1.hasG && (
                <span
                  style={{
                    alignSelf: 'flex-start',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: 'var(--surface2)',
                    color: 'var(--pos-text)',
                    fontSize: '11px',
                    fontWeight: '700',
                  }}
                >
                  <Icon d="M12 19V6M6 12l6-6 6 6" size={11} weight={3} style={{ flex: 'none' }} />
                  {v.b.t1.g}
                </span>
              )}
            </div>
            <div
              style={{
                minWidth: '0',
                borderRadius: '20px',
                background: 'var(--surface)',
                color: 'var(--text)',
                boxShadow: '0 12px 30px rgba(0,0,0,0.16)',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  color: 'var(--muted)',
                }}
              >
                <Icon d={v.b.t2.d} size={16} weight={2.2} style={{ flex: 'none', color: 'var(--text)' }} />
                {v.b.t2.meta}
              </div>
              <span style={{ fontSize: '15px', fontWeight: '700', lineHeight: '1.25' }}>{v.b.t2.text}</span>
              {v.b.t2.hasG && (
                <span
                  style={{
                    alignSelf: 'flex-start',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: 'var(--surface2)',
                    color: 'var(--pos-text)',
                    fontSize: '11px',
                    fontWeight: '700',
                  }}
                >
                  <Icon d="M12 19V6M6 12l6-6 6 6" size={11} weight={3} style={{ flex: 'none' }} />
                  {v.b.t2.g}
                </span>
              )}
            </div>
          </div>
          <div
            style={{
              position: 'relative',
              height: '236px',
              borderRadius: '24px',
              overflow: 'hidden',
              background: 'linear-gradient(135deg, #202020 0%, #141414 55%, #0f2a1b 100%)',
              color: '#ffffff',
              boxShadow: 'var(--shadow)',
            }}
          >
            {v.b.noPhoto && (
              <svg
                aria-hidden="true"
                viewBox="0 0 120 150"
                style={{ position: 'absolute', left: '32%', bottom: '0', width: '42%' }}
              >
                <ellipse cx="60" cy="50" rx="24" ry="28" fill="#ffffff" fillOpacity="0.16" />
                <path
                  d="M48 72h24v14c18 4 34 14 40 34v30H8v-30c6-20 22-30 40-34z"
                  fill="#ffffff"
                  fillOpacity="0.16"
                />
              </svg>
            )}
            <div
              data-picture-slot=""
              style={{
                position: 'absolute',
                inset: '0',
                boxSizing: 'border-box',
                padding: '22px 62px 0 14px',
                textAlign: 'right',
                background: 'rgba(255,255,255,0.02)',
                color: '#ffffff',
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
                  top: '0',
                  right: '0',
                  width: '66%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: '50% 8%',
                  WebkitMaskImage: 'linear-gradient(90deg, rgba(0,0,0,0) 0%, #000000 30%)',
                  maskImage: 'linear-gradient(90deg, rgba(0,0,0,0) 0%, #000000 30%)',
                }}
              />
            )}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: '0',
                pointerEvents: 'none',
                background:
                  'linear-gradient(90deg, rgba(12,12,12,0.9) 0%, rgba(12,12,12,0.5) 36%, rgba(12,12,12,0) 60%)',
              }}
            />
            <button
              className="tap"
              aria-label={v.b.actLabel}
              onClick={v.actB}
              style={{
                position: 'absolute',
                right: '12px',
                top: '12px',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: '#ffffff',
                color: '#0c0c0c',
                boxShadow: '0 6px 16px rgba(0,0,0,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon d="M12 5v14M5 12h14" size={18} weight={2.4} style={{ flex: 'none' }} />
            </button>
            <div
              style={{
                position: 'absolute',
                left: '18px',
                bottom: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
              }}
            >
              <span style={{ fontSize: '13px', color: '#e8e8e8' }}>Score index</span>
              <span
                style={{ fontSize: '54px', fontWeight: '700', lineHeight: '1', letterSpacing: '-0.03em' }}
              >
                {v.b.rating}
              </span>
              <span style={{ fontSize: '13px', color: '#d6d6d6' }}>{v.b.ratingSub}</span>
              {v.b.hasGs && (
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    paddingTop: '4px',
                    fontSize: '13px',
                    fontWeight: '700',
                    color: '#4fd58a',
                  }}
                >
                  <Icon d="M12 19V6M6 12l6-6 6 6" size={12} weight={3} style={{ flex: 'none' }} />
                  {v.b.gs}
                </span>
              )}
            </div>
            <div
              style={{
                position: 'absolute',
                right: '12px',
                bottom: '12px',
                width: '150px',
                boxSizing: 'border-box',
                padding: '12px',
                borderRadius: '18px',
                background: 'rgba(12,12,12,0.72)',
                backdropFilter: 'blur(10px)',
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.14)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11px',
                  color: '#d6d6d6',
                }}
              >
                <Icon d={v.b.t3.d} size={14} weight={2.2} style={{ flex: 'none', color: '#4fd58a' }} />
                {v.b.t3.meta}
              </div>
              <span style={{ fontSize: '14px', fontWeight: '600', lineHeight: '1.25' }}>{v.b.t3.text}</span>
            </div>
          </div>
        </div>
      </div>
      <div
        style={{ flex: 'none', padding: '6px 16px 0', display: 'flex', flexDirection: 'column', gap: '12px' }}
      >
        {v.cmp.show && (
          <div
            style={{
              minHeight: '52px',
              boxSizing: 'border-box',
              padding: '4px 4px 4px 16px',
              borderRadius: '26px',
              background: 'var(--surface)',
              color: 'var(--text)',
              boxShadow: 'var(--shadow)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
            }}
          >
            <span style={{ minWidth: '0', fontSize: '13px', fontWeight: '600' }}>{v.cmp.line}</span>
            <button
              className="tap"
              onClick={v.cmp.open}
              style={{
                flex: 'none',
                height: '44px',
                padding: '0 18px',
                borderRadius: '22px',
                background: 'var(--pill-bg)',
                color: 'var(--pill-fg)',
                fontSize: '13px',
                fontWeight: '700',
                textAlign: 'center',
              }}
            >
              Change
            </button>
          </div>
        )}
        <div
          data-poll="1"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}
        >
          <button
            className="lift"
            aria-expanded={v.openFields}
            onClick={v.tFields}
            style={{
              minWidth: '0',
              borderRadius: '20px',
              background: 'var(--surface)',
              color: 'var(--text)',
              boxShadow: v.rShadow,
              padding: '12px 10px 12px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span
              style={{
                flex: 'none',
                width: '34px',
                height: '34px',
                borderRadius: '11px',
                background: 'var(--surface2)',
                color: 'var(--text)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon d="M6 20v-7M12 20V5M18 20v-10" size={18} weight={2.4} style={{ flex: 'none' }} />
            </span>
            <span style={{ flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Ratings</span>
              <span style={{ fontSize: '13px', fontWeight: '600', lineHeight: '1.25' }}>{v.fieldsHint}</span>
            </span>
            <Icon
              d="M6 9l6 6 6-6"
              size={16}
              weight={2.4}
              style={{ flex: 'none', color: 'var(--muted)', transform: v.rotF }}
            />
          </button>
          <button
            className="lift"
            aria-expanded={v.openPoll}
            onClick={v.tPoll}
            style={{
              minWidth: '0',
              borderRadius: '20px',
              background: 'var(--surface)',
              color: 'var(--text)',
              boxShadow: v.pShadow,
              padding: '12px 10px 12px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span
              style={{
                flex: 'none',
                width: '34px',
                height: '34px',
                borderRadius: '11px',
                background: 'var(--surface2)',
                color: 'var(--text)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon
                d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c.6-3.400 3-5 6-5s5.400 1.600 6 5M16 4.500a3 3 0 0 1 0 5.500M17.500 14.500c1.800.6 3 2 3.500 4.500"
                size={18}
                weight={2.4}
                style={{ flex: 'none' }}
              />
            </span>
            <span style={{ flex: '1', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>Poll</span>
              <span style={{ fontSize: '13px', fontWeight: '600', lineHeight: '1.25' }}>{v.pollHint}</span>
            </span>
            <Icon
              d="M6 9l6 6 6-6"
              size={16}
              weight={2.4}
              style={{ flex: 'none', color: 'var(--muted)', transform: v.rotP }}
            />
          </button>
        </div>
        {v.openFields && (
          <div
            style={{
              borderRadius: '20px',
              background: 'var(--surface)',
              boxShadow: 'var(--shadow)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '11px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '12px',
                fontWeight: '700',
              }}
            >
              <span style={{ color: 'var(--pos-text)' }}>{v.a.first}</span>
              <span>{v.b.first}</span>
            </div>
            {v.fields.map((f, i) => (
              <div
                key={i}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '20px minmax(0, 1fr) 52px minmax(0, 1fr) 20px',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                }}
              >
                <span style={{ fontWeight: '700' }}>{f.a}</span>
                <div
                  style={{
                    height: '6px',
                    borderRadius: '3px',
                    background: 'var(--line)',
                    display: 'flex',
                    justifyContent: 'flex-end',
                  }}
                >
                  <div
                    className="bar"
                    style={{ width: f.aW, borderRadius: '3px', background: 'var(--bar)' }}
                  />
                </div>
                <span style={{ textAlign: 'center', fontSize: '11px', color: 'var(--muted)' }}>{f.name}</span>
                <div
                  style={{ height: '6px', borderRadius: '3px', background: 'var(--line)', display: 'flex' }}
                >
                  <div
                    className="bar"
                    style={{ width: f.bW, borderRadius: '3px', background: 'var(--charbar)' }}
                  />
                </div>
                <span style={{ fontWeight: '700', textAlign: 'right' }}>{f.b}</span>
              </div>
            ))}
          </div>
        )}
        {v.openPoll && (
          <div
            style={{
              borderRadius: '20px',
              background: 'var(--surface)',
              boxShadow: 'var(--shadow)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '11px',
            }}
          >
            {v.pollRows.map((pr, i) => (
              <div
                key={i}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '112px minmax(0, 1fr) 32px',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                }}
              >
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {pr.name}
                </span>
                <div style={{ height: '6px', borderRadius: '3px', background: 'var(--line)' }}>
                  <div
                    className="bar"
                    style={{ height: '6px', width: pr.w, borderRadius: '3px', background: pr.color }}
                  />
                </div>
                <span style={{ fontWeight: '700', textAlign: 'right' }}>{pr.pollText}</span>
              </div>
            ))}
          </div>
        )}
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
          <button
            className="lift"
            aria-expanded={v.openScore}
            onClick={v.tScore}
            style={{
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              textAlign: 'left',
              color: 'var(--text)',
            }}
          >
            <span style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '15px',
                  fontWeight: '600',
                }}
              >
                <Icon d="M5 20V10M12 20V4M19 20v-7" size={18} weight={2.2} style={{ flex: 'none' }} />
                Scorecard
              </span>
              <span style={{ fontSize: '12px', fontWeight: '400', lineHeight: '1.4', color: 'var(--muted)' }}>
                {v.sc.hint}
              </span>
            </span>
            <span style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                {v.sc.scope}
              </span>
              <span
                style={{
                  flex: 'none',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--surface2)',
                  color: 'var(--text)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon d="M6 9l6 6 6-6" size={14} weight={2.4} style={{ flex: 'none', transform: v.rotS }} />
              </span>
            </span>
          </button>
          {v.openScore && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    aria-hidden="true"
                    style={{
                      flex: 'none',
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: 'var(--bar)',
                    }}
                  />
                  {v.a.first}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    aria-hidden="true"
                    style={{
                      flex: 'none',
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: 'var(--charbar)',
                    }}
                  />
                  {v.b.first}
                </span>
                <span style={{ marginLeft: 'auto', fontWeight: '500', color: 'var(--muted)' }}>
                  {v.sc.note}
                </span>
              </div>
              {v.sc.rows.map((sr, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <button
                    className="lift"
                    aria-expanded={sr.open}
                    onClick={sr.tog}
                    style={{
                      minHeight: '40px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      textAlign: 'left',
                      color: 'var(--text)',
                    }}
                  >
                    <span style={{ fontSize: '13px', fontWeight: '600', lineHeight: '1.25' }}>{sr.name}</span>
                    <span
                      style={{
                        flex: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '12px',
                        fontWeight: '600',
                        color: 'var(--muted)',
                      }}
                    >
                      {sr.vals}
                      <Icon
                        d="M6 9l6 6 6-6"
                        size={14}
                        weight={2.4}
                        style={{ flex: 'none', transform: sr.rot }}
                      />
                    </span>
                  </button>
                  <span
                    role="img"
                    aria-label={sr.label}
                    style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}
                  >
                    <span
                      style={{
                        display: 'block',
                        height: '6px',
                        borderRadius: '3px',
                        background: 'var(--surface2)',
                        overflow: 'hidden',
                      }}
                    >
                      <span
                        className="bar"
                        style={{
                          display: 'block',
                          height: '100%',
                          width: sr.aW,
                          borderRadius: '3px',
                          background: 'var(--bar)',
                        }}
                      />
                    </span>
                    <span
                      style={{
                        display: 'block',
                        height: '6px',
                        borderRadius: '3px',
                        background: 'var(--surface2)',
                        overflow: 'hidden',
                      }}
                    >
                      <span
                        className="bar"
                        style={{
                          display: 'block',
                          height: '100%',
                          width: sr.bW,
                          borderRadius: '3px',
                          background: 'var(--charbar)',
                        }}
                      />
                    </span>
                  </span>
                  {sr.open && (
                    <p
                      style={{
                        paddingTop: '4px',
                        fontSize: '12px',
                        lineHeight: '1.4',
                        color: 'var(--muted)',
                      }}
                    >
                      {sr.how}
                    </p>
                  )}
                </div>
              ))}
              <p style={{ fontSize: '11px', lineHeight: '1.4', color: 'var(--muted)' }}>{v.sc.foot}</p>
            </div>
          )}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            padding: '6px 2px 0 4px',
          }}
        >
          <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11px',
                fontWeight: '600',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}
            >
              In sight
              <span
                aria-hidden="true"
                style={{ width: '14px', height: '2px', borderRadius: '1px', background: 'var(--red)' }}
              />
            </span>
            <h3 style={{ fontSize: '20px', fontWeight: '700', lineHeight: '1.15', letterSpacing: '-0.01em' }}>
              {v.sg.name}
            </h3>
          </div>
          <div
            role="group"
            aria-label="Candidate in sight"
            style={{
              flex: 'none',
              display: 'flex',
              gap: '2px',
              padding: '3px',
              borderRadius: '25px',
              background: 'var(--surface)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <button
              className="tap"
              aria-pressed={v.sa.on}
              onClick={v.pickA}
              style={{
                height: '44px',
                padding: '0 16px',
                borderRadius: '22px',
                textAlign: 'center',
                fontSize: '13px',
                fontWeight: '700',
                background: v.sa.bg,
                color: v.sa.fg,
              }}
            >
              {v.a.first}
            </button>
            <button
              className="tap"
              aria-pressed={v.sb.on}
              onClick={v.pickB}
              style={{
                height: '44px',
                padding: '0 16px',
                borderRadius: '22px',
                textAlign: 'center',
                fontSize: '13px',
                fontWeight: '700',
                background: v.sb.bg,
                color: v.sb.fg,
              }}
            >
              {v.b.first}
            </button>
          </div>
        </div>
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
              <Icon
                d="M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M12 12l8-8M16 4h4v4"
                size={18}
                weight={2.2}
                style={{ flex: 'none', color: 'var(--text)' }}
              />
              Campaign milestones
            </span>
            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{v.sg.msText}</span>
          </div>
          <div role="img" aria-label={v.sg.msLabel} style={{ display: 'flex', gap: '6px' }}>
            {v.sg.segs.map((sgm, i) => (
              <span
                key={i}
                className={sgm.cls}
                style={{ flex: '1', height: '8px', borderRadius: '4px', background: sgm.bg }}
              />
            ))}
          </div>
          <span style={{ fontSize: '13px', color: 'var(--muted)' }}>{v.sg.next}</span>
        </div>
        <div
          data-track="1"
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
          <button
            className="lift"
            aria-expanded={v.openTrack}
            onClick={v.tTrack}
            style={{
              minHeight: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              textAlign: 'left',
              color: 'var(--text)',
            }}
          >
            <span style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '3px' }}>
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '15px',
                  fontWeight: '600',
                }}
              >
                <Icon
                  d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"
                  size={18}
                  weight={2.2}
                  style={{ flex: 'none' }}
                />
                Track record
              </span>
              <span style={{ fontSize: '12px', fontWeight: '400', lineHeight: '1.4', color: 'var(--muted)' }}>
                {v.tr.sub}
              </span>
            </span>
            <span style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                {v.tr.count}
              </span>
              <span
                style={{
                  flex: 'none',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--surface2)',
                  color: 'var(--text)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon d="M6 9l6 6 6-6" size={14} weight={2.4} style={{ flex: 'none', transform: v.rotT }} />
              </span>
            </span>
          </button>
          {v.openTrack && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {v.tr.empty && (
                <p style={{ fontSize: '13px', lineHeight: '1.4', color: 'var(--muted)' }}>
                  No independently verified records yet. Nothing appears here until it has a source.
                </p>
              )}
              {v.tr.rows.map((tp, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--line)',
                  }}
                >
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
                        padding: '4px 9px',
                        borderRadius: '999px',
                        fontSize: '11px',
                        fontWeight: '600',
                        whiteSpace: 'nowrap',
                        background: tp.stBg,
                        color: tp.stFg,
                      }}
                    >
                      {tp.status}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{tp.meta}</span>
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: '600', lineHeight: '1.3' }}>{tp.text}</span>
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
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1px',
                        fontSize: '11px',
                        color: 'var(--muted)',
                      }}
                    >
                      <span style={{ fontWeight: '600', color: tp.verFg }}>{tp.ver}</span>
                      <span>{tp.src}</span>
                    </span>
                    <button
                      className="tap"
                      aria-pressed={tp.flagged}
                      onClick={tp.flag}
                      style={{
                        flex: 'none',
                        height: '40px',
                        padding: '0 14px',
                        borderRadius: '20px',
                        background: 'var(--surface2)',
                        color: 'var(--text)',
                        fontSize: '12px',
                        fontWeight: '600',
                      }}
                    >
                      {tp.flagLabel}
                    </button>
                  </div>
                </div>
              ))}
              <button
                className="tap"
                aria-pressed={v.tr.sent}
                onClick={v.tr.submit}
                style={{
                  height: '46px',
                  borderRadius: '23px',
                  background: 'var(--pill-bg)',
                  color: 'var(--pill-fg)',
                  fontSize: '14px',
                  fontWeight: '600',
                  textAlign: 'center',
                }}
              >
                {v.tr.submitLabel}
              </button>
              {v.tr.sent && (
                <p style={{ fontSize: '12px', lineHeight: '1.4', color: 'var(--muted)' }}>
                  Your evidence is with reviewers. Only you can see it here until it has been checked.
                </p>
              )}
            </div>
          )}
        </div>
        <div
          data-feed="1"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px' }}
        >
          <div
            style={{
              position: 'relative',
              minWidth: '0',
              borderRadius: '22px',
              background: 'var(--surface)',
              boxShadow: 'var(--shadow)',
              padding: '14px 12px 58px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <h3
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: '700',
                whiteSpace: 'nowrap',
              }}
            >
              <span
                style={{
                  flex: 'none',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  background: 'var(--pill-bg)',
                  color: 'var(--pill-fg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon d="M5 6h14M5 12h14M5 18h9" size={13} weight={2.6} style={{ flex: 'none' }} />
              </span>
              Recent updates
            </h3>
            {v.sg.noUps && (
              <span style={{ fontSize: '12px', lineHeight: '1.35', color: 'var(--muted)' }}>
                {v.sg.upsEmpty}
              </span>
            )}
            {v.sg.ups.map((up, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <span
                  aria-hidden="true"
                  style={{
                    flex: 'none',
                    width: '8px',
                    height: '8px',
                    marginTop: '4px',
                    borderRadius: '50%',
                    background: 'var(--green)',
                  }}
                />
                <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '500', lineHeight: '1.3' }}>{up.text}</span>
                  <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{up.meta}</span>
                  <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--muted)' }}>{up.src}</span>
                </div>
              </div>
            ))}
            <button
              className="tap"
              aria-label="Actions for recent updates"
              onClick={v.actUps}
              style={{
                position: 'absolute',
                right: '10px',
                bottom: '10px',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'var(--pill-bg)',
                color: 'var(--pill-fg)',
                boxShadow: '0 6px 14px rgba(0,0,0,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon d="M12 5v14M5 12h14" size={18} weight={2.4} style={{ flex: 'none' }} />
            </button>
          </div>
          <div
            style={{
              position: 'relative',
              minWidth: '0',
              borderRadius: '22px',
              background: 'var(--surface)',
              boxShadow: 'var(--shadow)',
              padding: '14px 12px 58px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <h3
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: '700',
                whiteSpace: 'nowrap',
              }}
            >
              <span
                style={{
                  flex: 'none',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  background: 'var(--pill-bg)',
                  color: 'var(--pill-fg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon d="M5 5h14v10h-9l-5 4z" size={13} weight={2.4} style={{ flex: 'none' }} />
              </span>
              Citizen comments
            </h3>
            <span style={{ marginTop: '-8px', fontSize: '11px', color: 'var(--muted)' }}>{v.sg.room}</span>
            {v.sg.noCms && (
              <span style={{ fontSize: '12px', lineHeight: '1.35', color: 'var(--muted)' }}>
                {v.sg.cmsEmpty}
              </span>
            )}
            {v.sg.cms.map((cm, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <span
                  aria-hidden="true"
                  style={{
                    flex: 'none',
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: 'var(--surface2)',
                    color: 'var(--text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: '700',
                  }}
                >
                  {cm.ini}
                </span>
                <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '500', lineHeight: '1.3' }}>{cm.text}</span>
                  <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{cm.meta}</span>
                </div>
              </div>
            ))}
            <button
              className="tap"
              aria-label="Actions for citizen comments"
              onClick={v.actCms}
              style={{
                position: 'absolute',
                right: '10px',
                bottom: '10px',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'var(--pill-bg)',
                color: 'var(--pill-fg)',
                boxShadow: '0 6px 14px rgba(0,0,0,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon d="M12 5v14M5 12h14" size={18} weight={2.4} style={{ flex: 'none' }} />
            </button>
          </div>
        </div>
        <button
          className="lift"
          onClick={v.openPred}
          style={{
            minHeight: '64px',
            boxSizing: 'border-box',
            padding: '10px 12px 10px 14px',
            borderRadius: '22px',
            background: 'var(--surface)',
            color: 'var(--text)',
            boxShadow: 'var(--shadow)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            textAlign: 'left',
          }}
        >
          <span style={{ minWidth: '0', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span
              style={{
                flex: 'none',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: '#f5c400',
                color: '#0c0c0c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon d="M4 17l6-6 4 4 6-8M15 7h5v5" size={18} weight={2.2} style={{ flex: 'none' }} />
            </span>
            <span style={{ minWidth: '0', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '15px', fontWeight: '700' }}>Predictions</span>
              <span style={{ fontSize: '12px', color: 'var(--muted)' }}>{v.predHint}</span>
            </span>
          </span>
          <span
            style={{
              flex: 'none',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'var(--pill-bg)',
              color: 'var(--pill-fg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon d="M9 6l6 6-6 6" size={16} weight={2.4} style={{ flex: 'none' }} />
          </span>
        </button>
        <button
          className="lift"
          aria-pressed={v.sg.valid}
          onClick={v.validate}
          style={{
            height: '64px',
            boxSizing: 'border-box',
            padding: '0 8px 0 56px',
            borderRadius: '32px',
            background: v.sg.valBg,
            color: '#ffffff',
            boxShadow: '0 14px 30px rgba(0,138,57,0.26)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: '17px',
            fontWeight: '700',
          }}
        >
          <span style={{ flex: '1', textAlign: 'center' }}>{v.sg.valLabel}</span>
          <span
            style={{
              flex: 'none',
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: v.sg.valCircle,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              style={{ width: '22px', height: '22px' }}
              fill="none"
              stroke={v.sg.valTick}
              strokeWidth="2.800"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12.500l4.500 4.500L19 7.500" />
            </svg>
          </span>
        </button>
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '13px',
            fontWeight: '500',
          }}
        >
          <Icon
            d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c.6-3.400 3-5 6-5s5.400 1.600 6 5M16 4.500a3 3 0 0 1 0 5.500M17.500 14.500c1.800.6 3 2 3.500 4.500"
            size={15}
            weight={2.2}
            style={{ flex: 'none' }}
          />
          <span>
            <strong style={{ fontWeight: '700' }}>{v.sg.valCount}</strong> {v.sg.valRest}
          </span>
        </span>
        <div aria-hidden="true" style={{ flex: 'none', height: '148px' }} />
      </div>
    </div>
  );
}
