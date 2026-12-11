import React from 'react';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import EditingTable from './EditingTable';

let log;
const cell = id => screen.getByRole('textbox', { name: `Ячейка ${id}`, exact: true });
const change = (element, value) => fireEvent.change(element, { target: { value } });
const advance = ms => act(() => jest.advanceTimersByTime(ms));
function submit() {
  advance(5000);
  for (let second = 0; second < 10; second += 1) advance(1000);
}
beforeEach(() => {
  jest.useFakeTimers();
  log = jest.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  jest.clearAllTimers();
  jest.useRealTimers();
  log.mockRestore();
});

test('same-length changes in numbers, text and headers do not recurse or crash', () => {
  render(<EditingTable />);
  change(cell(10), '25');
  change(screen.getByRole('textbox', { name: 'Заголовок 2' }), 'Смена 3');
  change(cell(9), 'Работает!');
  expect(cell(10)).toHaveValue('25');
  expect(screen.getByRole('textbox', { name: 'Заголовок 2' })).toHaveValue('Смена 3');
  submit();
  expect(log).toHaveBeenCalledTimes(1);
  expect(log).toHaveBeenLastCalledWith('Вывод данных:', { 2: 'Смена 3', 9: 'Работает!', 10: '25' });
});

test('numbers retain decimal separators, normalize commas and reject invalid input', () => {
  render(<EditingTable />);
  for (const [input, expected] of [['', ''], ['0.', '0.'], ['0.5', '0.5'], ['12,25', '12.25']]) {
    change(cell(10), input);
    expect(cell(10)).toHaveValue(expected);
  }
  for (const value of ['abc', '1.2.3', '1e5', '-2', 'Infinity']) {
    change(cell(10), value);
    expect(cell(10)).toHaveValue('12.25');
  }
});

test('percentage input can be cleared, edited and pasted without losing its last digit', () => {
  render(<EditingTable />);
  change(cell(12), '');
  expect(cell(12)).toHaveValue('');
  change(cell(12), '99');
  expect(cell(12)).toHaveValue('99');
  change(cell(12), ' 98,25% ');
  expect(cell(12)).toHaveValue('98.25');
  submit();
  expect(log).toHaveBeenCalledWith('Вывод данных:', { 12: '98.25' });
});

test('rapid updates preserve all edited cells and multiline comments', () => {
  render(<EditingTable />);
  act(() => {
    change(cell(10), '25');
    change(cell(12), '99.9');
    change(screen.getByRole('textbox', { name: 'Комментарий' }), 'Первая строка\nВторая строка');
  });
  expect(cell(10)).toHaveValue('25');
  expect(cell(12)).toHaveValue('99.9');
  submit();
  expect(log).toHaveBeenCalledWith('Вывод данных:', { 7: 'Первая строка\nВторая строка', 10: '25', 12: '99.9' });
});

test('waits five idle seconds, counts down ten seconds and emits only once', () => {
  render(<React.StrictMode><EditingTable /></React.StrictMode>);
  change(cell(10), '25');
  advance(4999);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  advance(1);
  expect(screen.getByRole('status')).toHaveTextContent('через 10 секунд');
  for (let second = 0; second < 9; second += 1) advance(1000);
  expect(log).not.toHaveBeenCalled();
  expect(screen.getByRole('status')).toHaveTextContent('через 1 секунду');
  advance(1000);
  expect(log).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  advance(60000);
  expect(log).toHaveBeenCalledTimes(1);
});

test('an edit during countdown cancels the old countdown and restarts the delay', () => {
  render(<EditingTable />);
  change(cell(10), '25');
  advance(5000);
  advance(1000);
  change(cell(10), '26');
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  advance(4999);
  expect(log).not.toHaveBeenCalled();
  advance(1);
  for (let second = 0; second < 10; second += 1) advance(1000);
  expect(log).toHaveBeenCalledTimes(1);
  expect(log).toHaveBeenCalledWith('Вывод данных:', { 10: '26' });
});

test('restoring all original values cancels idle and countdown timers', () => {
  render(<EditingTable />);
  change(cell(10), '25');
  advance(5000);
  change(cell(10), '24');
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  advance(60000);
  expect(log).not.toHaveBeenCalled();
});

test('a reverted field is excluded from the payload while other edits remain', () => {
  render(<EditingTable />);
  change(cell(10), '25');
  change(cell(12), '99.9');
  change(cell(10), '24');
  submit();
  expect(log).toHaveBeenCalledWith('Вывод данных:', { 12: '99.9' });
});

test('later submissions contain only new edits; restoring a submitted value is sent too', () => {
  render(<EditingTable />);
  change(cell(10), '25');
  submit();
  change(cell(12), '99.9');
  submit();
  expect(log.mock.calls[1]).toEqual(['Вывод данных:', { 12: '99.9' }]);
  change(cell(10), '24');
  submit();
  expect(log.mock.calls[2]).toEqual(['Вывод данных:', { 10: '24' }]);
});

test('surname filtering supports Cyrillic and hyphens; rejected input does not interrupt countdown', () => {
  render(<EditingTable />);
  const surname = screen.getByRole('textbox', { name: 'Заголовок 3' });
  change(surname, 'Мастер: Иванов-Петров И. И.');
  expect(surname).toHaveValue('Мастер: Иванов-Петров И. И.');
  advance(5000);
  change(surname, 'Мастер: Иванов-Петров И. И.123');
  expect(surname).toHaveValue('Мастер: Иванов-Петров И. И.');
  expect(screen.getByRole('status')).toHaveTextContent('через 10 секунд');
  for (let second = 0; second < 10; second += 1) advance(1000);
  expect(log).toHaveBeenCalledTimes(1);
});

test.each([1000, 6000])('unmounting at %i ms clears all outstanding timers', ms => {
  const view = render(<EditingTable />);
  change(cell(10), '25');
  advance(ms);
  view.unmount();
  expect(jest.getTimerCount()).toBe(0);
  advance(60000);
  expect(log).not.toHaveBeenCalled();
});
