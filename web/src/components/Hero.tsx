import { ContactlessIcon } from './Icons';
import { CONTACT_MAILTO } from '../config';

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container hero__grid">
        <div>
          <p className="eyebrow">Payments network · Tanzania</p>

          <h1>
            One card.
            <span>Every business.</span>
          </h1>

          <p className="hero__lede">
            VeraPay puts a single wallet in your pocket and connects it to every
            participating merchant. Tap an NFC card to pay, load the wallet from your
            phone, and let businesses settle their takings through Selcom.
          </p>

          <div className="hero__actions">
            <a className="btn btn--primary" href={CONTACT_MAILTO}>
              Become a merchant
            </a>
            <a className="btn btn--ghost" href="#how-it-works">
              See how it works
            </a>
          </div>

          <div className="hero__meta">
            <span>NFC wallet cards</span>
            <span>SoundBox terminals</span>
            <span>Selcom settlement</span>
          </div>
        </div>

        <div className="card-stage">
          <div className="card-stage__glow" aria-hidden="true" />
          <div className="ping" aria-hidden="true" />
          <div className="ping ping--2" aria-hidden="true" />

          <div className="pay-card" role="img" aria-label="VeraPay NFC wallet card">
            <div className="pay-card__top">
              <span className="pay-card__brand">
                Vera<b>Pay</b>
              </span>
              <span style={{ color: 'rgba(47,224,138,0.75)' }}>
                <ContactlessIcon />
              </span>
            </div>

            <div className="pay-card__chip" aria-hidden="true" />

            <div className="pay-card__number">•••• •••• •••• 4021</div>

            <div className="pay-card__bottom">
              <span>Wallet card</span>
              <span>TZS</span>
            </div>
          </div>

          <div className="toast">
            <span className="toast__dot" aria-hidden="true" />
            <span>
              <span className="toast__title">Payment received</span>
              <br />
              <span className="toast__sub">TZS 40,000 · announced</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
