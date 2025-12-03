import React from 'react';
import { useSortable } from '@dnd-kit/react/sortable';
import styled from 'styled-components';

export function SortableRow({ id, index, children, blockRowAccept}) {
    const { ref, isDragging, isDropTarget } = useSortable({
        id,            // Number, id строки
        index,         // индекс строки внутри column.row_ids
        type: 'row',   // тип сущности
        accept: ['task', 'row'], // внутрь row можно бросать только tasks
        disabled: blockRowAccept
    });

    return (
        <RowWrapper
            ref={ref}
            data-dragging={isDragging}
            data-droptarget={isDropTarget}
        >
            {children}
        </RowWrapper>
    );
}

export function Row({ id, index, columnId, title, children, blockRowAccept}) {
    return (
        <SortableRow id={id} index={index} columnId={columnId} blockRowAccept={blockRowAccept}>
            <RowContainer>
                <RowHeader>{title}</RowHeader>
                <RowTasks>{children}</RowTasks>
            </RowContainer>
        </SortableRow>
    );
}

const RowWrapper = styled.div`
  margin-top: 8px;

  //&[data-droptarget='true'] > div {
  //  outline: 2px solid rgba(0, 128, 255, 0.5);
  //}

  &[data-dragging='true'] {
    opacity: 0.7;
  }
`;

const RowContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 8px;
  background: rgba(0,0,0,0.04);
`;

const RowHeader = styled.div`
  font-size: 13px;
  font-weight: 600;
  font-family: Helvetica, Arial, sans-serif;
`;

const RowTasks = styled.div`
    display: flex;
    flex-direction: row;
    gap: 6px;
`;