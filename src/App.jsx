import React, { useState } from 'react';
import {DragDropProvider, PointerSensor} from '@dnd-kit/react';

import { Column } from './Column.jsx';
import { Row } from './Row.jsx';
import { Task } from './item.jsx';

const initialState = {
    tasks: [
        { id: 1, name: 'уч. мат 1' },
        { id: 2, name: 'уч. мат 2' },
        { id: 3, name: 'уч. мат 3' },
        { id: 4, name: 'уч. мат 4' },
    ],
    rows: [
        { id: 101, name: 'топик 1', task_ids: [1, 2] },
        { id: 102, name: 'топик 2', task_ids: [3] },
    ],
    columns: [
        {
            id: 201,
            name: 'модуль 1',
            task_ids: [4],
            row_ids: [101],
        },
        {
            id: 202,
            name: 'модуль 2',
            task_ids: [],
            row_ids: [102],
        },
    ],
    columnOrder: [201, 202],
};

// ====== helpers ======

function findTask(state, taskId) {
    return state.tasks.find((t) => t.id === taskId) ?? null;
}

function findRow(state, rowId) {
    return state.rows.find((r) => r.id === rowId) ?? null;
}

function findColumn(state, columnId) {
    return state.columns.find((c) => c.id === columnId) ?? null;
}

function findRowContainer(state, rowId) {
    for (const column of state.columns) {
        const index = column.row_ids.indexOf(rowId);
        if (index !== -1) {
            return {
                columnId: column.id,
                index,
            };
        }
    }
    return null;
}

function findTaskContainer(state, taskId) {
    for (const column of state.columns) {
        const index = column.task_ids.indexOf(taskId);
        if (index !== -1) {
            return {
                containerType: 'column',
                containerId: column.id,
                index,
            };
        }
    }

    for (const row of state.rows) {
        const index = row.task_ids.indexOf(taskId);
        if (index !== -1) {
            return {
                containerType: 'row',
                containerId: row.id,
                index,
            };
        }
    }

    return null;
}

// перемещение task в указанный контейнер
function moveTaskToContainer(state, taskId, destType, destId, beforeTaskId = null) {
    const next = {
        ...state,
        columns: state.columns.map((c) => ({
            ...c,
            task_ids: [...c.task_ids],
            row_ids: [...c.row_ids],
        })),
        rows: state.rows.map((r) => ({
            ...r,
            task_ids: [...r.task_ids],
        })),
    };

    // 1. Удаляем task из всех колонок и строк
    for (const column of next.columns) {
        column.task_ids = column.task_ids.filter((id) => id !== taskId);
    }
    for (const row of next.rows) {
        row.task_ids = row.task_ids.filter((id) => id !== taskId);
    }

    // 2. Добавляем в нужный контейнер
    if (destType === 'column') {
        const column = next.columns.find((c) => c.id === destId);
        if (!column) return state;

        if (beforeTaskId != null) {
            const at = column.task_ids.indexOf(beforeTaskId);
            if (at === -1) {
                column.task_ids.push(taskId);
            } else {
                column.task_ids.splice(at, 0, taskId);
            }
        } else {
            column.task_ids.push(taskId);
        }
    } else if (destType === 'row') {
        const row = next.rows.find((r) => r.id === destId);
        if (!row) return state;

        if (beforeTaskId != null) {
            const at = row.task_ids.indexOf(beforeTaskId);
            if (at === -1) {
                row.task_ids.push(taskId);
            } else {
                row.task_ids.splice(at, 0, taskId);
            }
        } else {
            row.task_ids.push(taskId);
        }
    }

    return next;
}

function reorderArray(list, fromIndex, toIndex) {
    const result = [...list];
    if (fromIndex === toIndex) return result;
    const [removed] = result.splice(fromIndex, 1);
    result.splice(toIndex, 0, removed);
    return result;
}

function reorderTasks(state, containerType, containerId, fromIndex, toIndex) {
    const next = {
        ...state,
        columns: state.columns.map((c) => ({
            ...c,
            task_ids: [...c.task_ids],
            row_ids: [...c.row_ids],
        })),
        rows: state.rows.map((r) => ({
            ...r,
            task_ids: [...r.task_ids],
        })),
    };

    if (containerType === 'column') {
        const column = next.columns.find((c) => c.id === containerId);
        if (!column) return state;

        column.task_ids = reorderArray(column.task_ids, fromIndex, toIndex);
    } else if (containerType === 'row') {
        const row = next.rows.find((r) => r.id === containerId);
        if (!row) return state;

        row.task_ids = reorderArray(row.task_ids, fromIndex, toIndex);
    }

    return next;
}

function getNextId(state) {
    const allIds = [
        ...state.tasks.map((t) => t.id),
        ...state.rows.map((r) => r.id),
        ...state.columns.map((c) => c.id),
    ];
    if (allIds.length === 0) return 1;
    return Math.max(...allIds) + 1;
}

export default function App() {
    const [state, setState] = useState(initialState);
    const [blockTaskAccept, setBlockTaskAccept] = useState(false);
    const [blockRowAccept, setBlockRowAccept] = useState(false); // если нужно и для row
    const { columnOrder } = state;

    function handleAddColumn() {
        setState((prev) => {
            const newId = getNextId(prev);
            const newColumnIndex = prev.columns.length + 1;
            const newColumn = {
                id: newId,
                name: `модуль ${newColumnIndex}`,
                task_ids: [],
                row_ids: [],
            };

            return {
                ...prev,
                columns: [...prev.columns, newColumn],
                columnOrder: [...prev.columnOrder, newId],
            };
        });
    }

    function handleAddRow(columnId) {
        setState((prev) => {
            const newId = getNextId(prev);
            const newRowIndex = prev.rows.length + 1;
            const newRow = {
                id: newId,
                name: `топик ${newRowIndex}`,
                task_ids: [],
            };

            const nextRows = [...prev.rows, newRow];
            const nextColumns = prev.columns.map((c) =>
                c.id === columnId ? { ...c, row_ids: [...c.row_ids, newId] } : c,
            );

            return {
                ...prev,
                rows: nextRows,
                columns: nextColumns,
            };
        });
    }

    function handleAddTaskToColumn(columnId) {
        setState((prev) => {
            const newId = getNextId(prev);
            const newTaskIndex = prev.tasks.length + 1;
            const newTask = {
                id: newId,
                name: `уч. мат ${newTaskIndex}`,
            };

            const nextTasks = [...prev.tasks, newTask];
            const nextColumns = prev.columns.map((c) =>
                c.id === columnId ? { ...c, task_ids: [...c.task_ids, newId] } : c,
            );

            return {
                ...prev,
                tasks: nextTasks,
                columns: nextColumns,
            };
        });
    }

    async function handleDragOver(event) {
        const { source, target } = event.operation;

        if (event.canceled || !source || !target) {
            setBlockTaskAccept(false);
            setBlockRowAccept(false);
            return;
        }

        const { type: sType, id: sId } = source;
        const { type: tType, id: tId } = target;

        // === ЛОГИКА ДЛЯ TASK ===
        if (sType === 'task') {
            const from = findTaskContainer(state, sId); // { containerType, containerId }
            let to = null;

            if (tType === 'task') {
                to = findTaskContainer(state, tId);
            } else if (tType === 'row') {
                to = { containerType: 'row', containerId: tId };
            } else if (tType === 'column') {
                to = { containerType: 'column', containerId: tId };
            }

            const isCrossContainer =
                !!from &&
                !!to &&
                (from.containerType !== to.containerType ||
                    from.containerId   !== to.containerId);

            if (isCrossContainer) {
                if (!blockTaskAccept) setBlockTaskAccept(true);
            } else {
                if (blockTaskAccept) setBlockTaskAccept(false);
            }
        }

        // === ЛОГИКА ДЛЯ ROW (по аналогии) ===
        if (sType === 'row') {
            const from = findRowContainer(state, sId); // допустим { columnId }
            const to   = { columnId: tId };            // tType === 'column'

            const isCrossColumn =
                !!from &&
                from.columnId !== to.columnId;

            if (isCrossColumn) {
                if (!blockRowAccept) setBlockRowAccept(true);
            } else {
                if (blockRowAccept) setBlockRowAccept(false);
            }
        }

        setState((prev) => {
            if (sType === 'column' && tType === 'column') {
                if (sId === tId) return prev;

                const fromIndex = prev.columnOrder.indexOf(sId);
                const toIndex = prev.columnOrder.indexOf(tId);

                if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
                    return prev;
                }

                const nextOrder = reorderArray(prev.columnOrder, fromIndex, toIndex);
                return {
                    ...prev,
                    columnOrder: nextOrder,
                };
            }

            // === превью реордера rows внутри одной колонки ===
            if (sType === 'row' && tType === 'row') {
                if (sId === tId) return prev;

                const from = findRowContainer(prev, sId);
                const to = findRowContainer(prev, tId);
                if (!from || !to) return prev;

                // только если оба ряда в одной и той же колонке
                if (from.columnId !== to.columnId) return prev;

                const columnId = from.columnId;
                const column = prev.columns.find((c) => c.id === columnId);
                if (!column) return prev;

                const newRowIds = reorderArray(column.row_ids, from.index, to.index);

                const nextColumns = prev.columns.map((c) =>
                    c.id === columnId ? { ...c, row_ids: newRowIds } : c,
                );

                return {
                    ...prev,
                    columns: nextColumns,
                };
            }

            // === превью реордера tasks внутри одного контейнера ===
            if (sType === 'task' && tType === 'task') {
                const activeTaskId = sId;
                const overTaskId = tId;

                if (activeTaskId === overTaskId) return prev;

                const from = findTaskContainer(prev, activeTaskId);
                const to = findTaskContainer(prev, overTaskId);

                if (!from || !to) return prev;

                // если разные контейнеры — даём dragEnd всё разрулить
                if (
                    from.containerType !== to.containerType ||
                    from.containerId !== to.containerId
                ) {
                    return prev;
                }

                return reorderTasks(
                    prev,
                    from.containerType,
                    from.containerId,
                    from.index,
                    to.index,
                );
            }

            return prev;
        });
    }

    async function handleDragEnd(event) {
        setBlockTaskAccept(false);
        setBlockRowAccept(false);
        const { source, target } = event.operation;

        if (event.canceled || !source || !target) return;

        // === 2. перенос row между колонками (row всегда лежит в column) ===
        if (source.type === 'row') {
            // row может дропаться только в колонку (по accept)
            if (target.type !== 'column') return;

            const rowId = source.id;
            const toColumnId = target.id;

            setState((prev) => {
                // 1. копируем колонки и их row_ids
                const nextColumns = prev.columns.map((c) => ({
                    ...c,
                    row_ids: [...c.row_ids],
                }));

                // 2. убираем row из ВСЕХ колонок
                for (const column of nextColumns) {
                    column.row_ids = column.row_ids.filter((id) => id !== rowId);
                }

                // 3. добавляем row в конец целевой колонки
                const toColumn = nextColumns.find((c) => c.id === toColumnId);
                if (toColumn && !toColumn.row_ids.includes(rowId)) {
                    toColumn.row_ids.push(rowId);
                }

                return {
                    ...prev,
                    columns: nextColumns,
                };
            });

            return;
        }

        // === 3. перенос task между колонками / строками ===
        if (source.type === 'task') {
            const taskId = source.id;

            // дропнули на саму же задачу — ничего не делаем
            if (target.type === 'task' && target.id === taskId) {
                return;
            }

            // 3.1 дропнули на колонку → кидаем task прямо в колонку
            if (target.type === 'column') {
                const destColumnId = target.id;

                setState((prev) =>
                    moveTaskToContainer(prev, taskId, 'column', destColumnId, null),
                );

                return;
            }

            // 3.2 дропнули на row → кидаем task в эту row
            if (target.type === 'row') {
                const destRowId = target.id;

                setState((prev) =>
                    moveTaskToContainer(prev, taskId, 'row', destRowId, null),
                );

            }
        }
    }

    PointerSensor.configure({
        activationConstraints : {
            distance: 5,
            delay: {
                open: 100,
                tolerance: 5,
            }
        }
    });

    return (
        <DragDropProvider onDragEnd={handleDragEnd} onDragOver={handleDragOver}>
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    padding: 16,
                    gap: 16,
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'row',
                        gap: 16,
                    }}
                >
                    {columnOrder.map((columnId, columnIndex) => {
                        const column = findColumn(state, columnId);
                        if (!column) return null;

                        return (
                            <Column
                                key={column.id}
                                id={column.id}
                                index={columnIndex}
                                title={column.name}
                            >
                                {/* кнопки внутри модуля */}
                                <div
                                    style={{
                                        marginBottom: 8,
                                        display: 'flex',
                                        gap: 8,
                                    }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => handleAddRow(column.id)}
                                    >
                                        + топик
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleAddTaskToColumn(column.id)}
                                    >
                                        + материал
                                    </button>
                                </div>

                                {/* таски, которые лежат прямо в колонке */}
                                {column.task_ids.map((taskId, taskIndex) => {
                                    const task = findTask(state, taskId);
                                    if (!task) return null;

                                    return (
                                        <Task
                                            key={task.id}
                                            id={task.id}
                                            index={taskIndex}
                                            containerId={column.id}
                                            name={task.name}
                                            blockTaskAccept={blockTaskAccept}
                                        />
                                    );
                                })}

                                {/* rows внутри колонки */}
                                {column.row_ids.map((rowId, rowIndex) => {
                                    const row = findRow(state, rowId);
                                    if (!row) return null;

                                    return (
                                        <Row
                                            key={row.id}
                                            id={row.id}
                                            index={rowIndex}
                                            columnId={column.id}
                                            title={row.name}
                                            blockRowAccept={blockRowAccept}
                                        >
                                            {row.task_ids.map((taskId, taskIndex) => {
                                                const task = findTask(state, taskId);
                                                if (!task) return null;

                                                return (
                                                    <Task
                                                        key={task.id}
                                                        id={task.id}
                                                        index={taskIndex}
                                                        containerId={row.id}
                                                        name={task.name}
                                                        blockTaskAccept={blockTaskAccept}
                                                    />
                                                );
                                            })}
                                        </Row>
                                    );
                                })}
                            </Column>
                        );
                    })}
                </div>
                <button type="button" onClick={handleAddColumn}>
                    + добавить модуль
                </button>
            </div>
        </DragDropProvider>
    );
}