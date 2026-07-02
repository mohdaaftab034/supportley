interface CrawlSettings {
    maxDepth: number;
    includePaths: string[];
    excludePaths: string[];
}
export declare function crawlWebsite(sourceId: string, startUrl: string, settings: CrawlSettings): Promise<void>;
export {};
//# sourceMappingURL=crawler.service.d.ts.map