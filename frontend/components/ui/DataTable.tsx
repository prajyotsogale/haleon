import type { ReactNode } from 'react';
import { classNames } from '@/lib/classNames';
import styles from './DataTable.module.scss';

export interface Column<T> {
  header: string;
  align?: 'end';
  hideHeader?: boolean;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
}

export function DataTable<T>({ caption, columns, rows, rowKey }: DataTableProps<T>) {
  return (
    <table className={styles.table}>
      <caption className="visuallyHidden">{caption}</caption>
      <thead>
        <tr>
          {columns.map(({ header, align, hideHeader }) => (
            <th key={header} scope="col" className={classNames(align && styles.end)}>
              {hideHeader ? <span className="visuallyHidden">{header}</span> : header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={rowKey(row)}>
            {columns.map(({ header, align, hideHeader, render }) => (
              <td key={header} data-label={hideHeader ? undefined : header} className={classNames(align && styles.end)}>
                {render(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
