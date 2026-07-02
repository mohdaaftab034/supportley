interface IndexOptions {
    sourceId: string;
    workspaceId: string;
    chatbotId: string;
    content: string;
    pageUrl?: string;
    pageTitle?: string;
}
export declare function indexContent(options: IndexOptions): Promise<void>;
export {};
//# sourceMappingURL=indexer.service.d.ts.map