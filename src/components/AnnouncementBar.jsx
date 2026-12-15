import PropTypes from 'prop-types'

export function AnnouncementBar({ text }) {
  return (
    <div className="bg-skylark-navy text-white text-xs font-bold py-2 px-4 border-b border-white/10">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 truncate"><span className="inline-block w-2 h-2 rounded-full bg-skylark-volt animate-pulse" /><span className="truncate">{text}</span></div>
        <a href="#products" className="hidden sm:inline-flex items-center gap-1 text-skylark-amber hover:underline shrink-0">Explore drop <span>↗</span></a>
      </div>
    </div>
  )
}
AnnouncementBar.propTypes = { text: PropTypes.string.isRequired }
