import {useSortable} from "@dnd-kit/react/sortable";
import React from "react";
import styled from "styled-components";
import {SortableColumn} from "./assets/Column.jsx";

export const SortableRow = ({children, id, index}) => {
    const {isDropTarget, ref} = useSortable({
        id,
        index,
        type: 'row',
        accept: ['item', 'row'],
    });

    return (
        <div ref={ref}>
            {children}
        </div>
    )
}

export function Row({children, id, index}) {
    return(
        <SortableRow key={id} id={id} index={index}>
            <Container>
                {children}
            </Container>
        </SortableRow>
    )
}

const Container = styled.div`
    display: flex;
    flex-direction: row;
    gap: 10px;
    padding: 10px;
    min-width: 150px;
    min-height: 80px;
    background-color: rgba(0, 0, 0, 0.1);
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 10px;
    font-family: Helvetica;
`