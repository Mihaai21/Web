export function Grafic({ grupuri, formatSuma }) {
  const maxim = Math.max(...grupuri.map((grup) => grup.suma));

  return (
    <ul className="grafic">
      {grupuri.map(({ grup, numar, suma }) => (
        <li key={grup} title={`${grup}: ${numar} vanzari, ${formatSuma(suma)}`}>
          <span>{grup}</span>
          <div className="bara" style={{ width: `${(suma / maxim) * 100}%` }} />
          <span className="numar">{formatSuma(suma)}</span>
        </li>
      ))}
    </ul>
  );
}