interface ParsedDocument {
    title: string;
    content: string;
    pages?: number;
}
export declare function parseTextFile(content: string, filename: string): ParsedDocument;
export declare function parsePdfFile(buffer: Buffer, filename: string): Promise<ParsedDocument>;
export declare function parseDocxFile(buffer: Buffer, filename: string): Promise<ParsedDocument>;
export declare function parseCsvFile(content: string, filename: string): ParsedDocument;
export declare function parseMarkdownFile(content: string, filename: string): ParsedDocument;
export declare function extractMetadata(content: string): {
    keywords: string[];
    tokenCount: number;
};
export {};
//# sourceMappingURL=parser.service.d.ts.map