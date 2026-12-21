export function LoadingSpinner({
  label = 'جاري التحميل',
  compact = false,
}: {
  label?: string
  compact?: boolean
}) {
  return (
    <div className={compact ? 'loading-spinner-row loading-spinner-row-compact flex items-center justify-center gap-scale-10px-933cc7 text-ink-soft text-13' : 'loading-spinner-row flex items-center justify-center gap-scale-10px-933cc7 text-ink-soft text-13'} role="status" aria-live="polite">
      <span className="loading-spinner inline-block shrink-0 border border-2 border-tone-rgba-178-15-58-0-18-cbbcee rounded-full" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function PublicPageSkeleton() {
  return (
    <div className="public-page-skeleton min-h-screen bg-paper" aria-label="جاري تحميل الصفحة" aria-busy="true">
      <div className="skeleton masthead-skeleton h-30 flex items-center justify-between border-b border-line max-768:h-24 max-768:p-4">
        <div className="skeleton-block skeleton-logo w-45 h-18 rounded-radius-8px max-768:[width:130px] max-768:h-13" />
        <div className="skeleton-block skeleton-search w-65 h-scale-42px-21a814 rounded-radius-30px max-768:w-11 max-768:h-11 max-768:rounded-full" />
      </div>
      <div className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)]">
        <div className="skeleton-nav [height:54px] flex items-center gap-6 border-b border-line max-768:overflow-hidden max-768:gap-scale-14px-d65225">
          {Array.from({ length: 7 }).map((_, index) => (
            <div className="skeleton-block skeleton-nav-item [width:90px] h-scale-14px-d65225 rounded-radius-10px" key={`nav-${index}`} />
          ))}
        </div>
        <div className="public-skeleton-grid grid grid-cols-[minmax(0,_2fr)_minmax(260px,_0.8fr)] gap-6 pt-7 pr-0 pb-12 pl-0 max-768:grid-cols-1">
          <div className="public-skeleton-main">
            <div className="skeleton-block skeleton-hero h-90 rounded-radius-8px max-768:h-65" />
            <div className="public-skeleton-cards grid grid-cols-columns-repeat-3-1fr-64b768 gap-4 mt-5 max-768:grid-cols-columns-repeat-2-1fr-f073a5 max-480:grid-cols-1">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="public-skeleton-card min-w-0" key={`card-${index}`}>
                  <div className="skeleton-block skeleton-card-image h-45 rounded-radius-6px mb-3" />
                  <div className="skeleton-block skeleton-line skeleton-line-long h-3 rounded-radius-8px my-2 mx-0 [width:92%]" />
                  <div className="skeleton-block skeleton-line h-3 rounded-radius-8px my-2 mx-0" />
                  <div className="skeleton-block skeleton-line skeleton-line-short h-3 rounded-radius-8px my-2 mx-0 [width:48%]" />
                </div>
              ))}
            </div>
          </div>
          <aside className="public-skeleton-side grid gap-scale-14px-d65225 content-start max-768:hidden">
            {Array.from({ length: 4 }).map((_, index) => (
              <div className="public-skeleton-side-card grid grid-cols-[88px_1fr] gap-3 border-b border-line pb-scale-14px-d65225" key={`side-${index}`}>
                <div className="skeleton-block skeleton-side-image w-22 h-18 rounded-radius-5px" />
                <div className="skeleton-block skeleton-line skeleton-line-long h-3 rounded-radius-8px my-2 mx-0 [width:92%]" />
              </div>
            ))}
          </aside>
        </div>
      </div>
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="dashboard-loading-page w-full" aria-label="جاري تحميل لوحة التحكم" aria-busy="true">
      <div className="dashboard-loading-heading flex items-center justify-between mb-6">
        <div>
          <div className="skeleton-block skeleton-line skeleton-line-medium h-3 rounded-radius-8px my-2 mx-0 w-40" />
          <div className="skeleton-block skeleton-line skeleton-line-short h-3 rounded-radius-8px my-2 mx-0 [width:48%]" />
        </div>
        <div className="skeleton-block skeleton-button w-35 h-scale-38px-0d8931 rounded-radius-6px" />
      </div>
      <div className="dashboard-loading-stats grid grid-cols-columns-repeat-4-1fr-50678a gap-4 mb-7 max-768:grid-cols-columns-repeat-2-1fr-f073a5">
        {Array.from({ length: 4 }).map((_, index) => (
          <div className="skeleton-block dashboard-loading-stat h-28 rounded-radius-8px" key={`stat-${index}`} />
        ))}
      </div>
      <div className="dashboard-loading-table bg-white border border-tone-e2e0d8 rounded-radius-8px overflow-hidden">
        <div className="dashboard-loading-table-head grid grid-cols-[repeat(5,_1fr)] gap-5 py-scale-14px-d65225 px-4 border-b border-tone-eeeae2 items-center bg-tone-f9f8f5 max-768:grid-cols-columns-repeat-3-1fr-64b768">
          {Array.from({ length: 5 }).map((_, index) => (
            <div className="skeleton-block skeleton-line h-3 rounded-radius-8px my-2 mx-0" key={`head-${index}`} />
          ))}
        </div>
        {Array.from({ length: 7 }).map((_, row) => (
          <div className="dashboard-loading-table-row grid grid-cols-[repeat(5,_1fr)] gap-5 py-scale-14px-d65225 px-4 border-b border-tone-eeeae2 items-center min-h-scale-58px-fd04a3 max-768:grid-cols-columns-repeat-3-1fr-64b768" key={`row-${row}`}>
            {Array.from({ length: 5 }).map((_, column) => (
              <div className="skeleton-block skeleton-line h-3 rounded-radius-8px my-2 mx-0" key={`cell-${row}-${column}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
