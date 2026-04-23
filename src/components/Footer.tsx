export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'2rem', marginBottom:'2rem'}}>
          <div>
            <div className="nav-logo" style={{marginBottom:'0.75rem', display:'block'}}>💰 PriceCompare</div>
            <p style={{fontSize:'0.875rem', lineHeight:'1.7'}}>Compare prices from top stores and save more on every purchase.</p>
          </div>
          <div>
            <h4 style={{color:'white', fontWeight:700, marginBottom:'1rem', fontSize:'0.875rem', textTransform:'uppercase', letterSpacing:'0.05em'}}>Quick Links</h4>
            <div style={{display:'flex', flexDirection:'column', gap:'0.5rem'}}>
              {['Home', 'Search', 'Categories', 'Best Deals', 'Compare'].map(l => (
                <a key={l} href={l === 'Home' ? '/' : `/${l.toLowerCase()}`} className="footer-link">{l}</a>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{color:'white', fontWeight:700, marginBottom:'1rem', fontSize:'0.875rem', textTransform:'uppercase', letterSpacing:'0.05em'}}>Categories</h4>
            <div style={{display:'flex', flexDirection:'column', gap:'0.5rem'}}>
              {['Mobiles', 'Laptops', 'TVs', 'Home Appliances', 'Fashion'].map(c => (
                <a key={c} href={`/search?category=${c}`} className="footer-link">{c}</a>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{color:'white', fontWeight:700, marginBottom:'1rem', fontSize:'0.875rem', textTransform:'uppercase', letterSpacing:'0.05em'}}>Help</h4>
            <div style={{display:'flex', flexDirection:'column', gap:'0.5rem'}}>
              {['About Us', 'Contact', 'Privacy Policy', 'Terms of Service', 'FAQs'].map(h => (
                <a key={h} href="#" className="footer-link">{h}</a>
              ))}
            </div>
          </div>
        </div>
        <div style={{borderTop:'1px solid rgba(255,255,255,0.1)', paddingTop:'1.5rem', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'1rem'}}>
          <p style={{fontSize:'0.8rem'}}>© 2026 PriceCompare. All rights reserved.</p>
          <p style={{fontSize:'0.8rem'}}>Made with ❤️ for smart shoppers</p>
        </div>
      </div>
    </footer>
  )
}
