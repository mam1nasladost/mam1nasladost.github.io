import React from 'react';
import { useSortable } from '@dnd-kit/react/sortable';
import styled from 'styled-components';

export function SortableColumn({ id, index, children }) {
    const { ref, isDragging, isDropTarget } = useSortable({
        id,               // Number, id колонки
        index,            // индекс в массиве columnOrder
        type: 'column',   // тип сущности
        accept: ['task', 'row', 'column'], // внутрь можно бросать tasks и rows
    });

    return (
        <ColumnWrapper
            ref={ref}
            data-dragging={isDragging}
            data-droptarget={isDropTarget}
        >
            {children}
        </ColumnWrapper>
    );
}

export function Column({ id, index, title, children }) {
    return (
        <SortableColumn id={id} index={index}>
            <ColumnContainer>
                <ColumnHeader>{title}</ColumnHeader>
                <ColumnBody>{children}</ColumnBody>
            </ColumnContainer>
        </SortableColumn>
    );
}

const ColumnWrapper = styled.div`
    &[data-dragging='true'] {
        opacity: 0.8;
    }

    //&[data-droptarget='true'] > div {
    //    outline: 2px solid rgba(0, 128, 255, 0.3);
    //}
`;

const ColumnContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  min-width: 220px;
  min-height: 180px;
  border-radius: 10px;
  background: rgba(0,0,0,0.03);
  border: 1px solid rgba(0,0,0,0.1);
  font-family: Helvetica, Arial, sans-serif;
`;

const ColumnHeader = styled.div`
  font-weight: 700;
  margin-bottom: 4px;
`;

const ColumnBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;