import { BrandMark } from './Icons';
import ApiStatus from './ApiStatus';
import { CONTACT_EMAIL, CONTACT_MAILTO } from '../config';

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <a className="brand" href="#top" aria-label="VeraPay home">
              <BrandMark className="brand__mark" />
              <span>
                Vera<em>Pay</em>
              </span>
            </a>
            <p>
              One payments network connecting customers and businesses: NFC wallet cards,
              SoundBox terminals and merchant settlement through Selcom.
            </p>
          </div>

          <div>
            <h4>Product</h4>
            <ul>
              <li>
                <a href="#how-it-works">How it works</a>
              </li>
              <li>
                <a href="#who-its-for">Who it is for</a>
              </li>
              <li>
                <a href="#security">Operational rules</a>
              </li>
            </ul>
          </div>

          <div>
            <h4>Merchants</h4>
            <ul>
              <li>
                <a href="#contact">Onboarding</a>
              </li>
              <li>
                <a href="#contact">Commission &amp; settlement</a>
              </li>
              <li>
                <a href={CONTACT_MAILTO}>Talk to the team</a>
              </li>
            </ul>
          </div>

          <div>
            <h4>Contact</h4>
            <ul>
              <li>
                <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>
              </li>
              <li>Dar es Salaam, Tanzania</li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {YEAR} VeraPay. All rights reserved.</span>
          <ApiStatus />
        </div>
      </div>
    </footer>
  );
}
