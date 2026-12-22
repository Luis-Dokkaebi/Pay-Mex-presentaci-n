import { MARK_PATH, MARK_VIEWBOX, WORDMARK_PATH, WORDMARK_VIEWBOX } from '../assets/logoPaths'

export const LogoMark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox={MARK_VIEWBOX} role="img" aria-label="Pay Mex">
    <path d={MARK_PATH} fill="currentColor" fillRule="evenodd" />
  </svg>
)

export const LogoWordmark = ({ className }: { className?: string }) => (
  <svg className={className} viewBox={WORDMARK_VIEWBOX} role="img" aria-label="PAYMEX BTC">
    <path d={WORDMARK_PATH} fill="currentColor" fillRule="evenodd" />
  </svg>
)
