import { PageHeader, Panel } from '../components/Ui';

type PlaceholderProps = {
  title: string;
  subtitle: string;
  items: string[];
};

/**
 * Landing spot for sections that exist in the navigation but have no screens
 * yet. Keeps the nav honest instead of hiding unfinished features.
 */
export default function Placeholder({ title, subtitle, items }: PlaceholderProps) {
  return (
    <>
      <PageHeader title={title} subtitle={subtitle} />
      <Panel title="Planned for this section">
        <ul className="list list--plain">
          {items.map((item) => (
            <li key={item}>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="note">
          Wire this screen to the API with <code className="mono">apiRequest</code> from{' '}
          <code className="mono">src/lib/api.ts</code>, then replace the demo data in{' '}
          <code className="mono">src/lib/mock.ts</code>.
        </p>
      </Panel>
    </>
  );
}
