import { useMemo } from "react";

export default function usePagination(page, totalPages) {
  return useMemo(() => {
    const pages = [];
    for (let i = 1; i <= totalPages; i += 1) {
      pages.push(i);
    }
    return pages;
  }, [page, totalPages]);
}
