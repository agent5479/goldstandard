import { Link, useLocation } from 'react-router-dom';
import { buildSocialLinks } from '../data/siteConfig';

export default function SiteFooter() {
  const socialLinks = buildSocialLinks();
  const { pathname } = useLocation();
  const hideMobileCta = pathname === '/book' || pathname === '/contact';

  return (
    <>
      {!hideMobileCta && (
        <div className="mobile-sticky-cta" role="region" aria-label="Quick booking and contact">
          <Link to="/book" className="mobile-sticky-cta-btn mobile-sticky-cta-btn--primary">
            Book session
          </Link>
          <a href="sms:+64278142222" className="mobile-sticky-cta-btn">
            Text 027 814 2222
          </a>
          <a href="tel:+64278142222" className="mobile-sticky-cta-btn">
            Call
          </a>
        </div>
      )}
      <footer className="site-footer">
      <nav className="footer-links" aria-label="Footer links">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/services">Services</Link>
        <Link to="/areas">Areas</Link>
        <Link to="/book">Book</Link>
        <Link to="/guide">Guide</Link>
        <Link to="/equipment">Equipment</Link>
        <Link to="/contact">Contact</Link>
        <span className="footer-links-divider" aria-hidden="true">·</span>
        <Link to="/problem-finder">Problem Finder</Link>
        <Link to="/exam">Exam</Link>
        <Link to="/intelligence">Breed Analysis</Link>
        <Link to="/dog-personality">Dog Personality</Link>
        <Link to="/breed-finder">Breed Finder</Link>
        <Link to="/dog-selector">Dog Selector</Link>
      </nav>
      {socialLinks.length > 0 ? (
        <nav className="footer-links footer-social" aria-label="Social profiles">
          {socialLinks.map((link) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          ))}
        </nav>
      ) : null}
      <p>© 2026 <span>Gold Standard Dog Training</span> · Warwick Marshall · Golden Bay, New Zealand</p>
    </footer>
    </>
  );
}
