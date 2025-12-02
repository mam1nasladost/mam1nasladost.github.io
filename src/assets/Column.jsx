import React from 'react';
import styled from "styled-components";
import {useSortable} from "@dnd-kit/react/sortable";

export function Column({children, id, index, title}) {
    return (
        <SortableColumn key={id} id={id} index={index}>
            <Container>
                {title}
                {children}
            </Container>
        </SortableColumn>
    );
}

const Container = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 20px;
    min-width: 175px;
    min-height: 200px;
    background-color: rgba(0, 0, 0, 0.1);
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 10px;
    font-family: Helvetica;
`

export const SortableColumn = ({children, id, index}) => {
    const {isDropTarget, ref} = useSortable({
        id,
        index,
        type: 'column',
        accept: ['item', 'column', 'row'],
    });

    return (
        <div ref={ref}>
            {children}
        </div>
    )
}