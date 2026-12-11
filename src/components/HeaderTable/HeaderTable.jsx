import s from './HeaderTable.module.css'
import React, { useCallback } from 'react';

function HeaderTable({ theadData, editCell }) {

    const handleChange = useCallback((id, currentValue) => (e) => {
        const value = id === 3
            ? e.target.value.replace(/[^А-Яа-яЁё.: -]/g, '')
            : e.target.value;
        if (value !== currentValue) editCell(id, value, true);
    }, [editCell]);

    return (
        <thead>
            <tr>
                {theadData.map(({ id, value, colspan, rowspan }) => (
                    <th
                        key={id}
                        className={s.headerCell}
                        colSpan={colspan}
                        rowSpan={rowspan}
                    >
                        <input
                            type="text"
                            aria-label={`Заголовок ${id}`}
                            className={s.headerInput}
                            value={value}
                            onChange={handleChange(id, value)}
                        />
                    </th>
                ))}
            </tr>
        </thead>
    )
}

export default HeaderTable
