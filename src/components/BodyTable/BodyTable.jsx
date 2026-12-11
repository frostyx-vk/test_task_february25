import s from './BodyTable.module.css';
import React, { useCallback } from 'react';
import { numericInput } from '../../utils/table';

function BodyTable({ tbodyData, editCell }) {
  const handleInputChange = useCallback((id, type, currentValue) => (event) => {
    const value = type === 'text' ? event.target.value : numericInput(event.target.value, type === 'percent');
    if (value !== null && value !== currentValue) editCell(id, value);
  }, [editCell]);

  return (
    <tbody>
      {tbodyData.map(({ row }, index) => (
        <tr key={index}>
          {row.map(({ id, value, rowspan, colspan, type }) => (
            <td key={id} className={s.bodyCell} colSpan={colspan} rowSpan={rowspan}>
              {id === 7 ? (
                <textarea className={s.bodyTextarea} value={value}
                  aria-label="Комментарий" onChange={handleInputChange(id, 'text', value)} />
              ) : (
                <div className={type === 'percent' ? s.percentField : undefined}>
                  <input
                    className={`${s.bodyInput} ${id === 13 ? s.changeColor : ''}`}
                    style={type === 'percent' ? { width: `${Math.max(value.length, 1)}ch`, maxWidth: 'calc(100% - 1em)' } : undefined}
                    value={value} inputMode={type === 'text' ? 'text' : 'decimal'}
                    aria-label={`Ячейка ${id}`} onChange={handleInputChange(id, type, value)}
                  />
                  {type === 'percent' && <span aria-hidden="true">%</span>}
                </div>
              )}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

export default BodyTable;
