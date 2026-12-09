const CAPABILITIES = [
  'NFC card payments',
  'Customer wallets',
  'SoundBox terminals',
  'Merchant portal',
  'Selcom settlement',
];

export default function CapabilityStrip() {
  return (
    <div className="strip">
      <div className="container strip__inner">
        {CAPABILITIES.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </div>
  );
}
