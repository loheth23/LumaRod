import type { ReactNode } from 'react';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  caption?: string;
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  selectedId?: string;
  onRowSelect?: (row: T) => void;
}

export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  selectedId,
  onRowSelect,
}: DataTableProps<T>) {
  return (
    <div className="lr-table-wrap">
      <div className="lr-table-scroll">
        <table className="lr-table">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  style={col.align === 'right' ? { textAlign: 'right' } : undefined}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const id = rowKey(row);
              const isSelected = selectedId === id;
              const rowClass = [
                onRowSelect ? 'is-clickable' : '',
                isSelected ? 'is-selected' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <tr
                  key={id}
                  className={rowClass || undefined}
                  onClick={onRowSelect ? () => onRowSelect(row) : undefined}
                  tabIndex={onRowSelect ? 0 : undefined}
                  onKeyDown={
                    onRowSelect
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onRowSelect(row);
                          }
                        }
                      : undefined
                  }
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={col.align === 'right' ? { textAlign: 'right' } : undefined}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
