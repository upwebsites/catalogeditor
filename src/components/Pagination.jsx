export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  return (
    <div className="wp-tablenav">
      <div className="tablenav-pages">
        <button
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="wp-button"
        >
          <i className="dashicons dashicons-arrow-left-alt2 text-[14px]" />
        </button>
        <span className="text-[12px]">
          <strong>{currentPage}</strong> di <strong>{totalPages}</strong>
        </span>
        <button
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="wp-button"
        >
          <i className="dashicons dashicons-arrow-right-alt2 text-[14px]" />
        </button>
      </div>
    </div>
  )
}
