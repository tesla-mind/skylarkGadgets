import PropTypes from 'prop-types'
import { FiSearch } from 'react-icons/fi'

export function EmptyResults({ query, onReset }) {
  return <div className="col-span-full rounded-3xl border p-10 text-center space-y-3" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}><FiSearch className="mx-auto text-3xl" /><p className="font-extrabold text-base">No gadgets match "{query}"</p><button type="button" onClick={onReset} className="px-5 py-2 rounded-full text-xs font-extrabold bg-skylark-blue text-white">Show All Gadgets</button></div>
}
EmptyResults.propTypes = { query: PropTypes.string.isRequired, onReset: PropTypes.func.isRequired }
