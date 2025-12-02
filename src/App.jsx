import { useState } from 'react'
import './index.css'
import {Column} from "./assets/Column.jsx";
import {Item} from "./Item.jsx";
import {DragDropProvider} from "@dnd-kit/react";
import {move} from "@dnd-kit/helpers"
import {Row} from "./Row.jsx";

function App() {
    const [columnItems, setColumnItems] = useState({
        A: ['A0', 'A1', 'A2'],
        B: ['B0', 'B1'],
        C: ['C2', 'C3'],

    });

    const [rowItems, setRowItems] = useState({
        a: ["a1", "a2"],
        b: ["b2"],
    });

    // строки, которые ещё НЕ лежат внутри колонок (торчат внизу)
    const [rowsOrder, setRowsOrder] = useState(Object.keys(rowItems));

    const [columnOrder, setColumnOrder] = useState(Object.keys(columnItems));

    async function handleDragEnd (event) {
        const {source, target} = event.operation;

        if (event.canceled || !source) return;

        // 1) сортировка колонок на верхнем уровне
        if (source.type === 'column') {
            if (!target) return;
            setColumnOrder((columns) => move(columns, event));
            return;
        }

        // 2) перенос/сортировка строк
        if (source.type === 'row') {
            const rowId = source.id;

            // откуда была строка
            const wasInRoot = rowsOrder.includes(rowId);
            let fromColumn = null;

            if (!wasInRoot) {
                fromColumn = Object.keys(columnItems).find(
                    (colId) => columnItems[colId].includes(rowId)
                ) ?? null;
            }

            // куда бросили
            if (!target) {
                // бросил "в никуда" — ничего не меняем
                return;
            }

            // если бросаем в колонку — вкладываем row в column
            if (target.type === 'column') {
                const targetColumnId = target.id;

                // убрать из rowsOrder (если висела внизу)
                setRowsOrder((prev) => prev.filter((id) => id !== rowId));

                // убрать из старой колонки (если уже была вложена куда-то)
                setColumnItems((prev) => {
                    const next = {...prev};

                    if (fromColumn) {
                        next[fromColumn] = next[fromColumn].filter((id) => id !== rowId);
                    }

                    // добавить в конец target колонки
                    next[targetColumnId] = [...(next[targetColumnId] ?? []), rowId];

                    return next;
                });

                return;
            }

            // базовый кейс: строка над строкой в "нижней" зоне – просто сортируем rowsOrder
            if (target.type === 'row') {
                setRowsOrder((rows) => move(rows, event));
            }
        }

        // 3) всё остальное (item'ы) обрабатываем как раньше
        //   — сортировку/перенос item'ов лучше делать в onDragOver, как у тебя.
    }

    async function handleDragOver (event) {
        const {source, target} = event.operation;

        // если таскаем колонку или строку — здесь ничего не делаем
        if (source?.type === 'column' || source?.type === 'row') return;

        // таскаем item'ы
        if (!target) return;

        if (target.type === 'column') {
            setColumnItems((columnItems) => move(columnItems, event));
        } else {
            // считаем, что это row
            setRowItems((rowItems) => move(rowItems, event));
        }
    }

    return (
        <DragDropProvider
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
        >
            <div className="Root">
                {/* ВЕРХНИЙ УРОВЕНЬ – КОЛОНКИ */}
                {columnOrder.map((column, columnIndex) => (
                    <Column key={column} id={column} index={columnIndex} title={column}>
                        {/* Содержимое колонки: сначала вложенные row, потом item'ы */}
                        {columnItems[column]?.map((id, index) => {
                            const isRow = rowItems[id] !== undefined;

                            if (isRow) {
                                return (
                                    <Row key={id} id={id} index={index} title={id}>
                                        {rowItems[id].map((itemId, itemIndex) => (
                                            <Item
                                                key={itemId}
                                                id={itemId}
                                                index={itemIndex}
                                                container={id} // контейнер – row
                                            />
                                        ))}
                                    </Row>
                                );
                            }

                            // обычный item в колонке
                            return (
                                <Item
                                    key={id}
                                    id={id}
                                    index={index}
                                    container={column}
                                />
                            );
                        })}
                    </Column>
                ))}

                {/* НИЖНЯЯ ЗОНА – ROW, КОТОРЫЕ НЕ ВЛОЖЕНЫ В КОЛОНКИ */}
                {rowsOrder.map((row, rowIndex) => (
                    <Row key={row} id={row} index={rowIndex} title={row}>
                        {rowItems[row].map((id, index) => (
                            <Item
                                key={id}
                                id={id}
                                index={index}
                                container={row} // контейнер – row
                            />
                        ))}
                    </Row>
                ))}
            </div>
        </DragDropProvider>
    );
}

export default App;