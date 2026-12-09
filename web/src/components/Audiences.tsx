import { CheckIcon } from './Icons';

const CUSTOMER_POINTS = [
  'One wallet for every participating merchant, instead of one card per shop',
  'Recharge with mobile money through Selcom, credited once the payment clears',
  'Instant confirmation at the counter, announced by the SoundBox',
  'Block or replace a lost card, then reassign it after verification',
  'Every transaction visible in your wallet history',
];

const BUSINESS_POINTS = [
  'Accept tap payments in seconds — no cash handling at the counter',
  'SoundBox announces each result: success, insufficient balance, blocked card',
  'Settlement daily, weekly, monthly or on request',
  'Dashboard with sales, commission, fees, pending and paid settlements',
  'Commission agreed up front, deducted before payout',
];

export default function Audiences() {
  return (
    <section className="section section--soft" id="who-its-for">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">Who it is for</p>
          <h2>One network, two sides of the counter.</h2>
          <p>
            Customers carry a card and a wallet. Businesses get a terminal, a dashboard
            and predictable settlement. VeraPay runs the accounts in between.
          </p>
        </div>

        <div className="audience">
          <article className="audience__card">
            <h3>For customers</h3>
            <p>A card you can top up and spend anywhere VeraPay is accepted.</p>
            <ul className="checks">
              {CUSTOMER_POINTS.map((point) => (
                <li key={point}>
                  <CheckIcon />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="audience__card audience__card--accent">
            <h3>For businesses</h3>
            <p>From a fuel station forecourt to a café counter — the same flow.</p>
            <ul className="checks">
              {BUSINESS_POINTS.map((point) => (
                <li key={point}>
                  <CheckIcon />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
