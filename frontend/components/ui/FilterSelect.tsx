import { SelectField } from './Fields';

interface FilterSelectProps<T extends string> {
  label: string;
  allLabel: string;
  options: Partial<Record<T, string>>;
  value: T | undefined;
  onChange: (value: T | undefined) => void;
}

export function FilterSelect<T extends string>({ label, allLabel, options, value, onChange }: FilterSelectProps<T>) {
  return (
    <SelectField
      label={label}
      value={value ?? ''}
      onChange={(event) => onChange((event.target.value || undefined) as T | undefined)}
    >
      <option value="">{allLabel}</option>
      {Object.entries<string | undefined>(options).map(([key, text]) => (
        <option key={key} value={key}>
          {text}
        </option>
      ))}
    </SelectField>
  );
}
