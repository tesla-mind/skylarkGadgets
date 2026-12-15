import PropTypes from 'prop-types'
import { FiPhone } from 'react-icons/fi'

export function Footer({ content }) {
  return (
    <footer className="bg-skylark-navy text-white border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div><div className="font-display text-2xl tracking-wide uppercase">Skylark’s Place Gadgets</div><p className="text-sm text-blue-200/80 mt-2">Bringing the marketplace to you… Verified UK used &amp; brand-new tech delivered nationwide.</p></div>
        <div><h3 className="text-xs font-extrabold uppercase tracking-widest text-skylark-amber mb-3">Call or WhatsApp</h3><div className="space-y-1.5 text-sm font-bold">{content.phones.map((phone) => <a key={phone} href={`tel:${phone.replaceAll(' ', '')}`} className="block hover:text-skylark-amber transition"><FiPhone className="inline mr-1" /> {phone}</a>)}</div></div>
        <div><h3 className="text-xs font-extrabold uppercase tracking-widest text-skylark-amber mb-3">Follow Us</h3><div className="space-y-1.5 text-sm font-bold"><a href={content.socialLinks.instagram} target="_blank" rel="noopener" className="block hover:text-skylark-amber transition">Instagram @skylarksplace</a><a href={content.socialLinks.x} target="_blank" rel="noopener" className="block hover:text-skylark-amber transition">X @SkylarksPlace</a><a href={content.socialLinks.tiktok} target="_blank" rel="noopener" className="block hover:text-skylark-amber transition">TikTok @skylarksplace</a></div></div>
        <div><h3 className="text-xs font-extrabold uppercase tracking-widest text-skylark-amber mb-3">Store Guarantee</h3><p className="text-xs text-blue-200/75 leading-relaxed">Every device passes a 30-point diagnostic inspection before dispatch. Sample interactive storefront for Skylark’s Place Gadgets.</p></div>
      </div>
    </footer>
  )
}
Footer.propTypes = { content: PropTypes.shape({ phones: PropTypes.arrayOf(PropTypes.string).isRequired, socialLinks: PropTypes.object.isRequired }).isRequired }
