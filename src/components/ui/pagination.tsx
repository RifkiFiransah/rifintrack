"use client";

import { Children, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export const DEFAULT_PAGE_SIZE = 8;

export function usePagination<T>(items: T[], pageSize = DEFAULT_PAGE_SIZE) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * pageSize;
  const visible = items.slice(start, start + pageSize);

  function goTo(next: number) {
    setPage(Math.min(Math.max(1, next), pageCount));
  }

  return {
    page: currentPage,
    pageCount,
    visible,
    start,
    total: items.length,
    goTo,
  };
}

export function Pagination({
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
  className = "",
}: {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}) {
  if (pageCount <= 1) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3 text-xs text-text-secondary ${className}`}
    >
      <span>
        Menampilkan {from}–{to} dari {total}
      </span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          className="h-8 w-8 px-0"
          aria-label="Halaman sebelumnya"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
        <span className="min-w-24 text-center font-medium text-text">
          Halaman {page} dari {pageCount}
        </span>
        <Button
          type="button"
          variant="secondary"
          className="h-8 w-8 px-0"
          aria-label="Halaman berikutnya"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export function PaginatedList({
  children,
  pageSize = DEFAULT_PAGE_SIZE,
  listClassName = "",
  wrapperClassName = "",
}: {
  children: ReactNode;
  pageSize?: number;
  listClassName?: string;
  wrapperClassName?: string;
}) {
  const items = Children.toArray(children);
  const pagination = usePagination(items, pageSize);

  if (items.length === 0) return null;

  return (
    <div className={wrapperClassName}>
      <ul className={listClassName}>{pagination.visible}</ul>
      <Pagination
        page={pagination.page}
        pageCount={pagination.pageCount}
        total={pagination.total}
        pageSize={pageSize}
        onPageChange={pagination.goTo}
      />
    </div>
  );
}
