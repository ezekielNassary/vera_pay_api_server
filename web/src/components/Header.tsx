import { BrandMark } from './Icons';
import { CONTACT_MAILTO } from '../config';

type HeaderProps = {
  scrolled: boolean;
};

export default function Header({ scrolled }: HeaderProps) {
  return (
    <header className={`header${scrolled ? ' header--scrolled' : ''}`}>
      <div className="container header__inner">
        <a className="brand" href="#top" aria-label="VeraPay home">
          <BrandMark className="brand__mark" />
          <span>
            Vera<em>Pay</em>
          </span>
        </a>

        <nav className="nav" aria-label="Main">
          <a href="#how-it-works">How it works</a>
          <a href="#who-its-for">Who it is for</a>
          <a href="#security">Security</a>
        </nav>

        <div className="header__cta">
          <a className="btn btn--primary btn--sm" href={CONTACT_MAILTO}>
            Talk to us
          </a>
        </div>
      </div>
    </header>
  );
}
