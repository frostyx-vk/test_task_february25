import s from './EditingTable.module.css';
import HeaderTable from '../HeaderTable/HeaderTable';
import BodyTable from '../BodyTable/BodyTable';
import ProgressBar from '../ProgressBar/ProgressBar';
import { initialTableData } from '../../store/initialTableData';
import { changedCells, updateCell } from '../../utils/table';
import React, { useState, useCallback, useEffect, useMemo } from 'react';

function EditingTable() {
  const [dataTable, setTableData] = useState(initialTableData);
  const [submittedTable, setSubmittedTable] = useState(initialTableData);
  const [count, setCount] = useState(null);
  const changes = useMemo(() => changedCells(dataTable, submittedTable), [dataTable, submittedTable]);

  const editCell = useCallback((id, value, isHeader = false) => {
    // Functional updates preserve other cells even when edits arrive in one batch.
    setCount(null);
    setTableData((previous) => updateCell(previous, id, value, isHeader));
  }, []);

  useEffect(() => {
    setCount(null);
    if (Object.keys(changes).length === 0) return undefined;
    const timer = setTimeout(() => setCount(10), 5000);
    return () => clearTimeout(timer);
  }, [changes]);

  useEffect(() => {
    if (count === null) return undefined;
    if (count > 0) {
      const timer = setTimeout(() => setCount((previous) => previous === null ? null : previous - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (Object.keys(changes).length > 0) {
      // The assignment has no server: "submission" is the console output.
      console.log('Вывод данных:', changes);
      setSubmittedTable(dataTable);
    }
    setCount(null);
    return undefined;
  }, [count, changes, dataTable]);

  return (
    <div className={s.tableContainer}>
      <div className={s.tableViewport}>
      <table className={s.editingTable} aria-label="Редактируемый сменный отчёт">
        <HeaderTable theadData={dataTable.theadData} editCell={editCell} />
        <BodyTable tbodyData={dataTable.tbodyData} editCell={editCell} />
      </table>
      </div>
      <ProgressBar count={count} />
    </div>
  );
}

export default EditingTable;
