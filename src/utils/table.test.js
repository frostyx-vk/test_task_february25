import { initialTableData } from '../store/initialTableData';
import { changedCells, numericInput, updateCell } from './table';

test('updates are immutable and no-op edits retain identity', () => {
  expect(updateCell(initialTableData, 10, '24')).toBe(initialTableData);
  expect(updateCell(initialTableData, -1, 'anything')).toBe(initialTableData);
  const next = updateCell(initialTableData, 10, '25');
  expect(initialTableData.tbodyData[1].row[2].value).toBe('24');
  expect(changedCells(next, initialTableData)).toEqual({ 10: '25' });
  expect(changedCells(updateCell(next, 10, '24'), initialTableData)).toEqual({});
});

test.each([['', ''], ['24', '24'], ['0.', '0.'], ['12.5', '12.5'], ['12,5', '12.5'], ['1.2.3', null], ['abc', null]])('numericInput(%s)', (input, expected) => {
  expect(numericInput(input)).toBe(expected);
});
