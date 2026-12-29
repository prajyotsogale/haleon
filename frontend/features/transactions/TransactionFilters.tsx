import { TextField } from '@/components/ui/Fields';
import { FilterBar } from '@/components/ui/FilterBar';
import { FilterSelect } from '@/components/ui/FilterSelect';
import { SearchField } from '@/components/ui/SearchField';
import { categories, directionLabels, transactionStatusLabels, transactionTypeLabels } from '@/data';
import type { TransactionCategory, TransactionFilter } from '@/types/transaction';

const categoryOptions = Object.fromEntries(
  Object.entries(categories).map(([category, { label }]) => [category, label]),
) as Record<TransactionCategory, string>;

interface TransactionFiltersProps {
  filter: TransactionFilter;
  staff?: boolean;
  onChange: (changes: Partial<TransactionFilter>) => void;
}

export function TransactionFilters({ filter, staff = false, onChange }: TransactionFiltersProps) {
  return (
    <FilterBar>
      <SearchField
        label="Search"
        placeholder="Name, note or reference"
        initialValue={filter.search}
        onSearch={(search) => onChange({ search })}
      />
      {staff ? (
        <FilterSelect label="Type" allLabel="All types" options={transactionTypeLabels} value={filter.type} onChange={(type) => onChange({ type })} />
      ) : (
        <FilterSelect label="Direction" allLabel="In and out" options={directionLabels} value={filter.direction} onChange={(direction) => onChange({ direction })} />
      )}
      <FilterSelect label="Category" allLabel="All categories" options={categoryOptions} value={filter.category} onChange={(category) => onChange({ category })} />
      <FilterSelect label="Status" allLabel="Any status" options={transactionStatusLabels} value={filter.status} onChange={(status) => onChange({ status })} />
      <TextField label="From" type="date" max={filter.to} value={filter.from ?? ''} onChange={(event) => onChange({ from: event.target.value || undefined })} />
      <TextField label="To" type="date" min={filter.from} value={filter.to ?? ''} onChange={(event) => onChange({ to: event.target.value || undefined })} />
    </FilterBar>
  );
}
