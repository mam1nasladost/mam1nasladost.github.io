import React from 'react';
import {useSortable} from '@dnd-kit/react/sortable';
import styled from "styled-components";

export function Item({ id, index, container, name }) {
    const { ref, isDragging } = useSortable({
        id,
        index,
        type: 'item',
        accept: 'item',
        group: container,
    });

    return (
        <button ref={ref} data-dragging={isDragging}>
            <Name>{name ?? id}</Name>
        </button>
    );
}


const Name = styled.span`
    font-weight: lighter;
    font-family: Helvetica;
`;