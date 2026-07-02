import { ParsedQs } from "qs";

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
  sort: Record<string, 1 | -1>;
}

export function parsePagination(query: ParsedQs, defaultSort = "-createdAt"): PaginationParams {
  const page = Math.max(1, parseInt(query.page as string, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit as string, 10) || 20));
  const skip = (page - 1) * limit;

  let sort: Record<string, 1 | -1> = { createdAt: -1 };
  if (query.sort) {
    const sortStr = query.sort as string;
    sort = {};
    sortStr.split(",").forEach((field) => {
      if (field.startsWith("-")) {
        sort[field.slice(1)] = -1;
      } else {
        sort[field] = 1;
      }
    });
  }

  return { page, limit, skip, sort };
}

export function paginationMeta(total: number, page: number, limit: number) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}
