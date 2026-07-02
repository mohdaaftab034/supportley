import { ParsedQs } from "qs";
export interface PaginationParams {
    page: number;
    limit: number;
    skip: number;
    sort: Record<string, 1 | -1>;
}
export declare function parsePagination(query: ParsedQs, defaultSort?: string): PaginationParams;
export declare function paginationMeta(total: number, page: number, limit: number): {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
};
//# sourceMappingURL=pagination.d.ts.map