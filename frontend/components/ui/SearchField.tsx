import { useEffect, useRef, useState } from 'react';
import { TextField } from './Fields';

const DELAY_MS = 300;

interface SearchFieldProps {
  label: string;
  placeholder?: string;
  initialValue?: string;
  onSearch: (text: string | undefined) => void;
}

export function SearchField({ label, placeholder, initialValue = '', onSearch }: SearchFieldProps) {
  const [text, setText] = useState(initialValue);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <TextField
      label={label}
      type="search"
      placeholder={placeholder}
      value={text}
      onChange={(event) => {
        const next = event.target.value;
        setText(next);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => onSearch(next.trim() || undefined), DELAY_MS);
      }}
    />
  );
}
