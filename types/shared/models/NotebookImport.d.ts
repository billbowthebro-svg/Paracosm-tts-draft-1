// Generated from Paracosm public models. Do not edit by hand.
import type { PageModel } from './PageModel';
import type { Calendar, Timeline } from './Timeline';
export interface NotebookTimelineCatalog {
    calendars: Calendar[];
    /** Timeline definitions whose Event List and view references use import-local IDs. */
    timelines: Pick<Timeline, 'id' | 'name' | 'calendarId' | 'eventListId'>[];
}
/** File payload carried alongside pages in a notebook import. */
export interface NotebookAttachmentMetadata {
    /** Import-local identifier, replaced with a permanent attachment ID. */
    id: string;
    /** Import-local ID of the page that owns the attachment. */
    pageId: number;
    /** Original file name to preserve when importing. */
    filename: string;
    /** MIME type of the file. */
    mediaType: string;
}
export interface NotebookAttachment extends NotebookAttachmentMetadata {
    /** Base64 attachment bytes supplied by JSON importers. */
    data: string;
}
export interface NotebookFileAttachment extends NotebookAttachmentMetadata {
    data: Blob;
}
export interface NotebookUploadAttachment extends NotebookAttachmentMetadata {
    size: number;
}
/** Pages and supporting resources to import as a notebook. */
export interface NotebookImport<Attachment = NotebookAttachment> {
    /** Proximity maps whose page IDs are remapped during import. */
    proximityMaps?: import('./ProximityModel').ProximityMap[];
    timelineCatalog?: NotebookTimelineCatalog;
    /** Imported pages before the host computes their indexes. */
    pages: Omit<PageModel, '_computed'>[];
    /** File payloads referenced by the imported pages. */
    attachments: Attachment[];
}
export declare const maxNotebookImportBytes: number;
export declare const maxOfficeImportBytes: number;
export declare const notebookImportSizeLabel = "8 GiB";
export declare const maxNotebookJsonBytes: number;
export declare const maxNotebookMetadataBytes: number;
export declare const notebookUploadContentType = "application/vnd.paracosm.notebook";
export declare const notebookUploadHeaderBytes = 4;
