const STEPS = [
  {
    title: 'Get your card',
    body: 'A cashier scans a new VeraPay card and registers it to you. The card ID on its own is never enough to move money.',
  },
  {
    title: 'Load your wallet',
    body: 'Scan the QR code on the back of the card, enter an amount and pay with Selcom. The wallet is credited once, after the payment is confirmed.',
  },
  {
    title: 'Tap to pay',
    body: 'The cashier enters the amount, you tap the card. VeraPay checks the card, the device, the merchant and your balance — then announces the result.',
  },
  {
    title: 'Businesses get paid',
    body: 'Sales appear in the merchant dashboard. Commission and fees are calculated, then settlement is paid out through Selcom on a daily, weekly or monthly cycle.',
  },
];

export default function HowItWorks() {
  return (
    <section className="section" id="how-it-works">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">How it works</p>
          <h2>Four steps from a new card to money in the till.</h2>
          <p>
            The account and the wallet belong to VeraPay, not to any single shop, so one
            card works at every participating merchant.
          </p>
        </div>

        <div className="steps">
          {STEPS.map((step, index) => (
            <article className="step" key={step.title}>
              <span className="step__num">{String(index + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
