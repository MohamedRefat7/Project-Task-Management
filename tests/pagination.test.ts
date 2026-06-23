import { buildPaginationMeta, parsePagination } from "../src/types/pagination";

describe("pagination utilities", () => {
  it("parses page, limit, and sorting", () => {
    const result = parsePagination(
      { page: "2", limit: "5", sortBy: "title", sortOrder: "asc" },
      ["title", "createdAt"]
    );

    expect(result).toEqual({
      page: 2,
      limit: 5,
      skip: 5,
      sort: { title: 1 }
    });
  });

  it("caps limit and falls back to default sorting", () => {
    const result = parsePagination({ page: "-1", limit: "500", sortBy: "unknown" }, ["createdAt"]);

    expect(result).toEqual({
      page: 1,
      limit: 100,
      skip: 0,
      sort: { createdAt: -1 }
    });
  });

  it("builds response metadata", () => {
    expect(buildPaginationMeta(21, 2, 10)).toEqual({
      total: 21,
      page: 2,
      limit: 10,
      pages: 3
    });
  });
});
