'use client';

export function ArgPlate({
  value,
  onChange,
}: {
  value: string;
  onChange(value: string): void;
}) {
  return (
    <div className="arg-plate">
      <div className="arg-plate__header">
        <span className="arg-plate__mercosur">MERCOSUR</span>
        <span className="arg-plate__country">REPÚBLICA ARGENTINA</span>
        <span className="arg-plate__flag" aria-hidden="true" />
      </div>
      <div className="arg-plate__body">
        <div className="arg-plate__cells" aria-hidden="true">
          {Array.from({ length: 7 }, (_, index) => <span key={index} />)}
        </div>
        <input
          aria-label="Patente"
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7))}
          placeholder="AA123BB"
          required
          autoComplete="off"
          className="arg-plate__input"
        />
      </div>
    </div>
  );
}
