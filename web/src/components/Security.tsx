import { KeyIcon, LedgerIcon, LockIcon, RefreshIcon, ShieldIcon, SpeakerIcon } from './Icons';

const RULES = [
  {
    icon: <ShieldIcon />,
    title: 'Every payment is unique',
    body: 'Each successful payment carries its own reference and is processed exactly once. Retries cannot charge a wallet twice.',
  },
  {
    icon: <LedgerIcon />,
    title: 'Every debit is written down',
    body: 'Every wallet movement creates a ledger entry. Balances are reconciled against the books, not trusted from a running total.',
  },
  {
    icon: <KeyIcon />,
    title: 'A card ID is not a password',
    body: 'A payment is authorised only when the card, the device, the merchant and the balance all check out together.',
  },
  {
    icon: <LockIcon />,
    title: 'Cards can be stopped',
    body: 'Lost or stolen cards are blocked immediately and replaced or reassigned only after the customer is verified.',
  },
  {
    icon: <RefreshIcon />,
    title: 'Settlement is reconciled',
    body: 'Payouts are matched against confirmed Selcom transfers. Changing a payout account requires verification.',
  },
  {
    icon: <SpeakerIcon />,
    title: 'No false confirmations',
    body: 'A failed or uncertain payment is never announced as successful — not at the counter, not in the dashboard.',
  },
];

export default function Security() {
  return (
    <section className="section" id="security">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">Operational rules</p>
          <h2>Money handling you can audit.</h2>
          <p>
            These are not marketing claims — they are the rules the platform is built
            around, and the reason a merchant can hand a card reader to a cashier without
            losing sleep.
          </p>
        </div>

        <div className="security">
          {RULES.map((rule) => (
            <article className="sec" key={rule.title}>
              <span className="sec__icon">{rule.icon}</span>
              <h3>{rule.title}</h3>
              <p>{rule.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
