import { MapPin } from 'lucide-react'

/**
 * Read-only vintage "photo back" shown when a card is hovered.
 * Styled like handwritten notes on aged notebook paper.
 */
export function CardBack({ photo }) {
  return (
    <div className="card-back">

      {/* Title — bold handwriting */}
      {photo.title && (
        <p
          className="mb-1 leading-tight line-clamp-2"
          style={{
            fontFamily: "'Caveat', cursive",
            fontSize: '18px',
            fontWeight: 700,
            color: '#2c1a0e',
            letterSpacing: '0.01em',
          }}
        >
          {photo.title}
        </p>
      )}

      {/* Divider — like an underline drawn in ink */}
      {photo.title && (
        <div
          style={{
            height: '1px',
            background: 'rgba(100, 60, 20, 0.25)',
            marginBottom: '8px',
            marginTop: '2px',
          }}
        />
      )}

      {/* Notes — natural handwriting body */}
      {photo.notes ? (
        <p
          className="flex-1 leading-relaxed"
          style={{
            fontFamily: "'Caveat', cursive",
            fontSize: '15px',
            fontWeight: 400,
            color: '#3d2408',
            lineHeight: '26px',      /* aligns with the ruled lines (27px rule) */
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 5,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {photo.notes}
        </p>
      ) : (
        <p
          className="flex-1 italic"
          style={{
            fontFamily: "'Caveat', cursive",
            fontSize: '14px',
            color: 'rgba(100, 60, 20, 0.35)',
            lineHeight: '26px',
          }}
        >
          No notes yet…
        </p>
      )}

      {/* Bottom section */}
      <div className="mt-auto pt-2">

        {/* Tags — like rubber-stamp labels */}
        {photo.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {photo.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                style={{
                  fontFamily: "'Caveat', cursive",
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#7a3b1e',
                  background: 'transparent',
                  border: '1.5px solid rgba(160, 80, 30, 0.35)',
                  borderRadius: '3px',
                  padding: '1px 6px',
                  letterSpacing: '0.04em',
                  textTransform: 'lowercase',
                }}
              >
                #{tag}
              </span>
            ))}
            {photo.tags.length > 4 && (
              <span
                style={{
                  fontFamily: "'Caveat', cursive",
                  fontSize: '12px',
                  color: 'rgba(100, 60, 20, 0.45)',
                }}
              >
                +{photo.tags.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Location + hint */}
        <div className="flex items-center justify-between">
          {photo.location ? (
            <span
              className="flex items-center gap-1"
              style={{
                fontFamily: "'Caveat', cursive",
                fontSize: '13px',
                color: 'rgba(80, 40, 10, 0.55)',
              }}
            >
              <MapPin
                style={{ width: 11, height: 11, color: '#b06040', flexShrink: 0 }}
              />
              {photo.location}
            </span>
          ) : (
            <span />
          )}

          <span
            style={{
              fontFamily: "'Caveat', cursive",
              fontSize: '11px',
              color: 'rgba(80, 40, 10, 0.3)',
            }}
          >
            click to open ↗
          </span>
        </div>
      </div>
    </div>
  )
}
