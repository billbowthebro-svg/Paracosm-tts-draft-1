// Generated from Paracosm public models. Do not edit by hand.
import type { ParacosmTable } from './ParacosmSlate';
export type TableCellSpan = {
    row: number;
    column: number;
    rowSpan: number;
    colSpan: number;
};
export type TableAxis = 'row' | 'column';
export declare const tablePinKey: (axis: TableAxis) => "pinnedRows" | "pinnedColumns";
export declare const tablePinIndexes: (table: ParacosmTable, axis: TableAxis) => number[];
/** A merged cell stays together when any of its rows or columns is pinned. */
export declare const tablePinGroup: (spans: TableCellSpan[], axis: TableAxis, index: number) => number[];
export declare const tableCellSpanAt: (table: ParacosmTable, row: number, column: number) => TableCellSpan | undefined;
export declare const isSpanAnchor: (span: TableCellSpan, row: number, column: number) => boolean;
export declare const spansIntersect: (a: TableCellSpan, b: TableCellSpan) => boolean;
export declare const validTableCellSpans: (value: unknown, rows: number, columns: number) => TableCellSpan[];
/** Presentation metadata for a CSV preview; never serialized into CSV bytes. */
export type TablePreviewLayout = {
    /** Saved column widths as percentages. */
    widths?: number[];
    /** Row heights in CSS pixels, with null for default height. */
    rowHeights?: (number | null)[];
};
export declare const tablePreviewLayout: (table: ParacosmTable) => TablePreviewLayout | undefined;
/** Percentage widths; older tables default to equal columns. */
export declare const tableWidths: (table: ParacosmTable) => number[];
