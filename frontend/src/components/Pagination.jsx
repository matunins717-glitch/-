import usePagination from "../hooks/usePagination";

export default function Pagination({ page, totalPages, onChange }) {
  const pages = usePagination(page, totalPages);
  if (totalPages <= 1) return null;

  return (
    <div className="pagination">
      {pages.map((p) => (
        <button
          key={p}
          className={p === page ? "btnPrimary" : "btnSecondary"}
          onClick={() => onChange(p)}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
