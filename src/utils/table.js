// Values in the editable table are strings, including partially entered numbers.
export function changedCells(table, baseline) {
  const previous = new Map([
    ...baseline.theadData,
    ...baseline.tbodyData.flatMap(({ row }) => row),
  ].map(({ id, value }) => [id, value]));

  return Object.fromEntries([
    ...table.theadData,
    ...table.tbodyData.flatMap(({ row }) => row),
  ].filter(({ id, value }) => value !== previous.get(id))
    .map(({ id, value }) => [id, value]));
}

export function updateCell(table, id, value, isHeader = false) {
  const cells = isHeader ? table.theadData : table.tbodyData.flatMap(({ row }) => row);
  const cell = cells.find((item) => item.id === id);
  if (!cell || cell.value === value) return table;
  if (isHeader) {
    return { ...table, theadData: table.theadData.map((item) => item.id === id ? { ...item, value } : item) };
  }
  return {
    ...table,
    tbodyData: table.tbodyData.map((item) => ({
      ...item,
      row: item.row.map((cell) => cell.id === id ? { ...cell, value } : cell),
    })),
  };
}

export function numericInput(value, isPercent = false) {
  const normalized = (isPercent ? value.replace(/%\s*$/, '') : value).trim().replace(/,/g, '.');
  // Empty input and a trailing decimal separator are valid intermediate edits.
  return /^\d*(?:\.\d*)?$/.test(normalized) ? normalized : null;
}
