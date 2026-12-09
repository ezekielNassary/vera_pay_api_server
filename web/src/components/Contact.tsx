import { CONTACT_EMAIL, CONTACT_MAILTO } from '../config';

export default function Contact() {
  return (
    <section className="section" id="contact">
      <div className="container">
        <div className="cta">
          <h2>Put VeraPay on your counter.</h2>
          <p>
            Tell us about your business and we will walk you through onboarding: merchant
            verification, SoundBox setup, commission and settlement schedule.
          </p>

          <div className="cta__actions">
            <a className="btn btn--primary" href={CONTACT_MAILTO}>
              Start merchant onboarding
            </a>
            <a className="btn btn--ghost" href="#how-it-works">
              Read the flow again
            </a>
          </div>

          <p className="cta__note">Or write to {CONTACT_EMAIL}</p>
        </div>
      </div>
    </section>
  );
}
