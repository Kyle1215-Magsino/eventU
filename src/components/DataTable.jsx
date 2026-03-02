import { useState, cloneElement } from 'react';

const c = {
  txt:   '#0B3D2E',
  sub:   '#0B3D2E',
  soft:  '#F9F6EE',
  mid:   '#0B3D2E',
  light: '#F9F6EE',
  deep:  '#0B3D2E',
  body:  '#2B2B2B',
};

/** Resolve dot-notation keys like "student.name" from a row object */
function getVal(row, key) {
  if (!key) return '';
  return key.split('.').reduce((obj, k) => obj?.[k], row) ?? '';
}

/**
 * DataTable – sortable, paginated table with row-count selector.
 *
 * Props:
 *   columns         – [{ key?, label, sortable? }]  (sortable defaults to true when key is present)
 *   data            – array of row objects (already filtered by parent)
 *   renderRow       – (row) => <tr>…</tr>
 *   empty           – text shown when data is empty
 *   accent          – active page-button color (default: c.sub)
 *   defaultPageSize – rows per page on mount (default: 10)
 */
export default function DataTable({
  columns,
  data,
  renderRow,
  empty,
  accent = c.sub,
  defaultPageSize = 10,
}) {
  const [sort, setSort]     = useState({ key: null, asc: true });
  const [page, setPage]     = useState(1);
  const [perPage, setPerPage] = useState(defaultPageSize);

  /* ── Sort ── */
  const sorted = sort.key
    ? [...data].sort((a, b) => {
        const av = String(getVal(a, sort.key) ?? '').toLowerCase();
        const bv = String(getVal(b, sort.key) ?? '').toLowerCase();
        return sort.asc ? av.localeCompare(bv) : bv.localeCompare(av);
      })
    : data;

  /* ── Paginate ── */
  const total      = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage   = Math.min(page, totalPages);
  const slice      = sorted.slice((safePage - 1) * perPage, safePage * perPage);

  const toggleSort = (key) => {
    setSort(s => s.key === key ? { key, asc: !s.asc } : { key, asc: true });
    setPage(1);
  };

  const showFooter = total > 0;

  /* ── Page numbers with ellipsis ── */
  const pageNums = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter(pg => pg === 1 || pg === totalPages || Math.abs(pg - safePage) <= 1)
    .reduce((acc, pg, idx, arr) => {
      if (idx > 0 && pg - arr[idx - 1] > 1) acc.push('…');
      acc.push(pg);
      return acc;
    }, []);

  return (
    <div>
      {/* ── Table ── */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: `1.5px solid ${c.txt}` }}>
        <table style={{ width: '100%', minWidth: '100%', fontSize: '0.875rem', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: c.light, borderBottom: `2px solid ${c.txt}` }}>
              {columns.map((col, i) => (
                <th
                  key={col.key ?? col.label ?? i}
                  onClick={() => col.sortable !== false && col.key && toggleSort(col.key)}
                  style={{
                    textAlign: 'left',
                    padding: '10px 16px',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: c.sub,
                    cursor: col.sortable !== false && col.key ? 'pointer' : 'default',
                    userSelect: 'none',
                    whiteSpace: 'nowrap',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => { if (col.sortable !== false && col.key) e.currentTarget.style.background = 'rgba(11,61,46,0.07)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = ''; }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {col.label}
                    {col.sortable !== false && col.key && (
                      <span style={{
                        opacity: sort.key === col.key ? 1 : 0.32,
                        fontSize: '0.6rem',
                        lineHeight: 1,
                        color: sort.key === col.key ? accent : c.deep,
                        transition: 'opacity 0.15s',
                      }}>
                        {sort.key === col.key ? (sort.asc ? '▲' : '▼') : '⇅'}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody style={{ backgroundColor: '#fff', borderTop: 'none' }}>
            {slice.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{
                  padding: '40px 16px', textAlign: 'center',
                  fontSize: '0.875rem', color: c.body,
                }}>
                  {empty ?? 'No records found.'}
                </td>
              </tr>
            ) : slice.map((row, i) => {
              const rendered = renderRow(row);
              if (!rendered) return rendered;
              return cloneElement(rendered, {
                style: { ...rendered.props?.style, borderBottom: i < slice.length - 1 ? `1px solid rgba(11,61,46,0.14)` : 'none' }
              });
            })}
          </tbody>
        </table>
      </div>

      {/* ── Footer: info + per-page + pagination ── */}
      {showFooter && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginTop: 10, flexWrap: 'wrap', gap: 8,
        }}>
          {/* Entry info */}
          <span style={{ fontSize: '0.75rem', color: c.body }}>
            Showing {(safePage - 1) * perPage + 1}–{Math.min(safePage * perPage, total)} of {total} {total === 1 ? 'entry' : 'entries'}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {/* Rows-per-page */}
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: c.body }}>
              Rows:
              <select
                value={perPage}
                onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}
                style={{
                  fontSize: '0.75rem', border: `1px solid ${c.txt}`,
                  borderRadius: 6, padding: '2px 6px',
                  color: c.txt, background: '#fff', cursor: 'pointer',
                }}
              >
                {[5, 10, 25, 50].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>

            {totalPages > 1 && (<>
            {/* Prev */}
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={safePage === 1}
              style={{
                width: 28, height: 28, borderRadius: 6, fontSize: '0.85rem',
                border: `1px solid ${c.txt}`, background: '#fff',
                color: safePage === 1 ? 'rgba(11,61,46,0.3)' : c.txt,
                cursor: safePage === 1 ? 'default' : 'pointer',
              }}
            >‹</button>

            {/* Page buttons */}
            {pageNums.map((item, i) =>
              item === '…' ? (
                <span key={`e${i}`} style={{ fontSize: '0.75rem', color: c.deep, lineHeight: '28px', minWidth: 12, textAlign: 'center' }}>…</span>
              ) : (
                <button
                  key={item}
                  onClick={() => setPage(item)}
                  style={{
                    width: 28, height: 28, borderRadius: 6,
                    fontSize: '0.75rem', fontWeight: 600,
                    border: item === safePage ? 'none' : `1px solid ${c.txt}`,
                    background: item === safePage ? accent : '#fff',
                    color: item === safePage ? '#fff' : c.txt,
                    cursor: 'pointer',
                    transition: 'background 0.15s, color 0.15s',
                  }}
                >{item}</button>
              )
            )}

            {/* Next */}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              style={{
                width: 28, height: 28, borderRadius: 6, fontSize: '0.85rem',
                border: `1px solid ${c.txt}`, background: '#fff',
                color: safePage === totalPages ? 'rgba(11,61,46,0.3)' : c.txt,
                cursor: safePage === totalPages ? 'default' : 'pointer',
              }}
            >›</button>
            </>)}
          </div>
        </div>
      )}
    </div>
  );
}
