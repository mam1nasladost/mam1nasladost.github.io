import React from 'react';
import { useSortable } from '@dnd-kit/react/sortable';
import styled from 'styled-components';

export function SortableTask({ id, index, containerId, children, blockTaskAccept}) {
    const { ref, isDragging } = useSortable({
        id,             // Number
        index,          // позиция внутри контейнера
        type: 'task',   // тип сущности
        accept: 'task', // таск можно кидать только в такие же области
        group: containerId, // id контейнера (column или row), откуда таск тащим
        disabled: blockTaskAccept,
    });

    return (
        <TaskButton ref={ref} data-dragging={isDragging}>
            {children}
        </TaskButton>
    );
}

export function Task({ id, index, containerId, name, blockTaskAccept}) {
    return (
        <SortableTask id={id} index={index} containerId={containerId} blockTaskAccept={blockTaskAccept}>
            <TaskName>{name ?? String(id)}</TaskName>
        </SortableTask>
    );
}

const TaskButton = styled.button`
    padding: 6px 10px;
    border-radius: 6px;
    border: 1px solid rgba(0,0,0,0.15);
    background: white;
    cursor: grab;
    font-family: Helvetica, Arial, sans-serif;
    font-size: 14px;

    &[data-dragging='true'] {
        opacity: 0.6;
        cursor: grabbing;
    }
`;

const TaskName = styled.span`
  font-weight: 400;
`;