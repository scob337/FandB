// Dashboard overview page
import type { Metadata } from 'next'
import { Suspense } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowDown, ArrowUp, Eye } from 'lucide-react'
import { getSessionUser } from '@/lib/auth'
import { isPublicDashboardPreviewVisitor } from '@/lib/dashboard-access'
import { getCachedDashboardStats, getDashboardVisitorStats } from '@/lib/server/dashboard'
import { Card, Pill, Section, type PillTone } from '@/components/dashboard/card'
import { RangeFilter } from '@/components/dashboard/range-filter'
import { formatNumber } from '@/lib/utils'

export const metadata: Metadata = { title: 'Overview' }

/* ── Chart geometry ──────────────────────────────────────────────────────── */
const PLOT_W = 1000
const PLOT_TOP = 8
const PLOT_BASE = 258
const CHART_PRIMARY = '#B20F3A'
const CHART_SECOND = '#C9CBD3'
const CHART_AREA = 'rgba(178, 15, 58, 0.06)'
const GAUGE_RADIUS = 78
const GAUGE_ARC = Math.PI * GAUGE_RADIUS

const STATUS: Record<string, { tone: PillTone; label: string }> = {
  PUBLISHED: { tone: 'success', label: 'منشور' },
  DRAFT: { tone: 'neutral', label: 'مسودة' },
  PENDING_REVIEW: { tone: 'neutral', label: 'بانتظار المراجعة' },
  SCHEDULED: { tone: 'neutral', label: 'مجدول' },
  REJECTED: { tone: 'danger', label: 'مرفوض' },
}

/** Catmull-Rom → cubic bezier, so both series read as smooth curves. */
function smoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return ''
  if (points.length < 3) {
    return points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
  }
  let path = `M ${points[0].x} ${points[0].y}`
  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[index - 1] ?? points[index]
    const current = points[index]
    const next = points[index + 1]
    const after = points[index + 2] ?? next
    path += ` C ${current.x + (next.x - previous.x) / 6} ${current.y + (next.y - previous.y) / 6} ${next.x - (after.x - current.x) / 6} ${next.y - (after.y - current.y) / 6} ${next.x} ${next.y}`
  }
  return path
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'ض'
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
}

const DAY_MS = 24 * 60 * 60 * 1000

export default async function DashboardOverview({
  searchParams,
}: {
  searchParams: Promise<{ range?: string | string[] }>
}) {
  const params = await searchParams
  const rangeParam = Array.isArray(params.range) ? params.range[0] : params.range
  const rangeDays = rangeParam === '7' ? 7 : rangeParam === '90' ? 90 : 30
  const publicPreview = await isPublicDashboardPreviewVisitor()
  const [stats, user, visitorStats] = await Promise.all([
    getCachedDashboardStats(publicPreview),
    getSessionUser().catch(() => null),
    publicPreview
      ? Promise.resolve({ totalVisitors: 0, recentVisitors: 0, visitorBuckets: Array(6).fill(0) })
      : getDashboardVisitorStats(),
  ])

  const header = (
    <header className="flex items-center gap-4">
      <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-ui-pill ring-2 ring-brand">
        {user?.avatarUrl ? (
          <Image
            src={user.avatarUrl}
            alt={user.name}
            width={44}
            height={44}
            className="size-11 object-cover"
          />
        ) : (
          <span className="text-13 font-semibold text-ui-secondary">{initials(user?.name ?? '')}</span>
        )}
      </span>
      <div className="min-w-0">
        <h1 className="m-0 truncate text-20 font-semibold text-ui-ink">نظرة عامة على المحتوى</h1>
        <p className="mt-1 mb-0 text-13 text-ui-muted">
          تابع إنتاج المحتوى وحالة النشر من نقطة واحدة.
        </p>
      </div>
    </header>
  )

  /* ── Public preview: read-only, so only published material is shown. ───── */
  if (publicPreview) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <Card className="grid grid-cols-1 gap-0 p-0">
          <div className="p-5">
            <p className="m-0 text-12-5 text-ui-muted">المقالات المنشورة</p>
            <p className="mt-2 mb-0 text-30 font-semibold leading-none tabular-nums text-ui-ink">
              {formatNumber(stats.publishedCount)}
            </p>
            <p className="mt-2 mb-0 text-11-5 text-ui-muted">المحتوى المتاح للجمهور</p>
          </div>
        </Card>
        <Section title="أحدث المقالات المنشورة" bodyClassName="-mx-5 mt-0 overflow-x-auto">
          <table className="w-full min-w-140 border-collapse">
            <thead>
              <tr>
                <th className="h-9 border-b border-ui-border px-5 text-start text-12 font-medium uppercase tracking-label text-ui-muted">
                  العنوان
                </th>
                <th className="h-9 border-b border-ui-border px-5 text-start text-12 font-medium uppercase tracking-label text-ui-muted">
                  التاريخ
                </th>
              </tr>
            </thead>
            <tbody>
              {stats.recentArticles.length === 0 ? (
                <tr>
                  <td className="h-13 px-5 text-13 text-ui-muted" colSpan={2}>
                    لا توجد مقالات منشورة حتى الآن
                  </td>
                </tr>
              ) : (
                stats.recentArticles.map((article) => (
                  <tr className="hover:bg-ui-row-hover" key={article.id}>
                    <td className="h-13 border-b border-ui-border px-5 text-13 font-medium text-ui-ink">
                      {article.translations[0]?.title ?? 'مقال بلا عنوان عربي'}
                    </td>
                    <td className="h-13 border-b border-ui-border px-5 text-12-5 tabular-nums text-ui-muted">
                      {new Date(article.updatedAt).toLocaleDateString('ar-EG')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Section>
      </div>
    )
  }

  /* ── Derived figures ───────────────────────────────────────────────────── */
  const statusTotal = Math.max(stats.articleCount, 1)
  const publishedShare = stats.articleCount > 0 ? Math.round((stats.publishedCount / statusTotal) * 100) : 0

  const kpis = [
    { label: 'المقالات الكلية', value: stats.articleCount, delta: 100, caption: 'إجمالي المحتوى المسجّل' },
    {
      label: 'المنشور',
      value: stats.publishedCount,
      delta: Math.round((stats.publishedCount / statusTotal) * 100),
      caption: 'متاح للجمهور الآن',
    },
    {
      label: 'مسودات تنتظر',
      value: stats.draftCount,
      delta: Math.round((stats.draftCount / statusTotal) * 100),
      caption: 'تحتاج إلى مراجعة',
    },
    {
      label: 'الزوار الفريدون',
      value: visitorStats.totalVisitors,
      delta:
        visitorStats.totalVisitors > 0
          ? Math.round((visitorStats.recentVisitors / visitorStats.totalVisitors) * 100)
          : 0,
      caption: `${formatNumber(visitorStats.recentVisitors)} زائر خلال آخر 30 يوماً`,
    },
    {
      label: 'المستخدمون',
      value: stats.userCount,
      delta: Math.min(stats.userCount * 10, 100),
      caption: 'فريق التحرير والإدارة',
    },
  ]

  // Six buckets spanning the selected range (7 / 30 / 90 days).
  const bucketCount = 6
  const bucketMs = (rangeDays * DAY_MS) / bucketCount
  const rangeStart = Date.now() - rangeDays * DAY_MS
  const activityLabels = Array.from({ length: bucketCount }, (_, index) =>
    new Date(rangeStart + index * bucketMs).toLocaleDateString('ar-EG', {
      day: 'numeric',
      month: 'short',
    }),
  )
  const buckets = activityLabels.map((_, index) => {
    const start = new Date(rangeStart + index * bucketMs)
    const end = new Date(start.getTime() + bucketMs)
    const inWindow = stats.activityArticles.filter((article) => {
      const createdAt = new Date(article.createdAt)
      return createdAt >= start && createdAt < end
    })
    return {
      created: inWindow.length,
      published: inWindow.filter((article) => article.status === 'PUBLISHED').length,
    }
  })

  // Visitor chart always covers the last 30 days in five-day buckets.
  const visitorLabels = Array.from({ length: bucketCount }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (5 - index) * 5)
    return date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })
  })

  const chartMax = Math.max(
    4,
    ...buckets.map((bucket) => Math.max(bucket.created, bucket.published)),
  )
  const toPoints = (values: number[]) =>
    values.map((value, index) => ({
      x: (index / Math.max(values.length - 1, 1)) * PLOT_W,
      y: PLOT_BASE - (value / chartMax) * (PLOT_BASE - PLOT_TOP),
    }))

  const createdSeries = toPoints(buckets.map((bucket) => bucket.created))
  const publishedSeries = toPoints(buckets.map((bucket) => bucket.published))
  const createdPath = smoothPath(createdSeries)
  const publishedPath = smoothPath(publishedSeries)
  const lastPoint = createdSeries[createdSeries.length - 1]
  const lastBucket = buckets[buckets.length - 1]
  const gridLevels = [0, 0.25, 0.5, 0.75, 1]
  const yTicks = [...gridLevels].reverse()

  // Visitor activity sparkline.
  const miniBars = visitorStats.visitorBuckets
  const miniMax = Math.max(1, ...miniBars)

  // Most recently touched articles, biggest audience first, for the table.
  const recentViews = stats.recentArticles.reduce((sum, article) => sum + article.viewCount, 0)

  // Editorial workload, derived from who wrote the recent articles.
  const teamTotal = Math.max(stats.recentArticles.length, 1)
  const team = Object.entries(
    stats.recentArticles.reduce<Record<string, number>>((accumulator, article) => {
      const name = article.user?.name?.trim() || 'غير مُسنَد'
      accumulator[name] = (accumulator[name] ?? 0) + 1
      return accumulator
    }, {}),
  )
    .map(([name, count]) => ({ name, count, share: Math.round((count / teamTotal) * 100) }))
    .sort((a, b) => b.count - a.count)

  return (
    <div className="flex flex-col gap-4">
      {header}

      {/* KPI strip — one panel split by 1px dividers. */}
      <Card className="grid grid-cols-5 p-0 max-1200:grid-cols-3 max-768:grid-cols-1">
        {kpis.map((kpi) => (
          <div
            className="border-e border-ui-border p-5 last:border-e-0 max-768:border-e-0 max-768:border-b max-768:last:border-b-0"
            key={kpi.label}
          >
            <p className="m-0 text-12-5 text-ui-muted">{kpi.label}</p>
            <p className="mt-2 mb-0 text-30 font-semibold leading-none tabular-nums text-ui-ink">
              {formatNumber(kpi.value)}
            </p>
            <Pill className="mt-3" tone={kpi.delta >= 0 ? 'success' : 'danger'}>
              {kpi.delta >= 0 ? (
                <ArrowUp size={12} aria-hidden="true" />
              ) : (
                <ArrowDown size={12} aria-hidden="true" />
              )}
              {formatNumber(Math.abs(kpi.delta))}%
            </Pill>
            <p className="mt-2 mb-0 text-11-5 text-ui-muted">{kpi.caption}</p>
            {kpi.label === 'الزوار الفريدون' ? (
              <div className="mt-3 flex h-8 items-end gap-1" aria-hidden="true">
                {miniBars.map((value, barIndex) => (
                  <span
                    className="flex-1 rounded-[2px] bg-brand"
                    key={`bar-${barIndex}`}
                    style={{
                      height: `${Math.max((value / miniMax) * 100, 8)}%`,
                      opacity: 0.25 + (0.75 * value) / miniMax,
                    }}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </Card>

      <div className="grid grid-cols-[minmax(0,1.65fr)_minmax(300px,0.6fr)] gap-4 max-1200:grid-cols-1">
        {/* Line chart */}
        <Section
          title="إنتاج المحتوى"
          action={
            <div className="flex flex-wrap items-center gap-4">
              <ul className="m-0 flex list-none items-center gap-3 p-0">
                <li className="flex items-center gap-1.5 text-12-5 text-ui-secondary">
                  <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
                  أُنشئت
                </li>
                <li className="flex items-center gap-1.5 text-12-5 text-ui-secondary">
                  <span className="size-2 rounded-full bg-ui-series-2" aria-hidden="true" />
                  نُشرت
                </li>
              </ul>
              <Suspense fallback={null}>
                <RangeFilter value={rangeDays} />
              </Suspense>
            </div>
          }
        >
          <div className="flex gap-3" dir="ltr">
            <div className="relative h-65 w-7 shrink-0" aria-hidden="true">
              {yTicks.map((level, index) => (
                <span
                  className="absolute end-0 -translate-y-1/2 text-11 tabular-nums text-ui-muted"
                  key={level}
                  style={{ top: `${(index / (yTicks.length - 1)) * 100}%` }}
                >
                  {formatNumber(Math.round(chartMax * level))}
                </span>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <div className="group/plot relative h-65">
                <svg
                  className="h-full w-full"
                  viewBox={`0 0 ${PLOT_W} 260`}
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={`منحنى إنتاج المحتوى خلال آخر ${rangeDays} يوماً`}
                >
                  {gridLevels.map((level) => (
                    <line
                      key={level}
                      x1={0}
                      x2={PLOT_W}
                      y1={PLOT_BASE - level * (PLOT_BASE - PLOT_TOP)}
                      y2={PLOT_BASE - level * (PLOT_BASE - PLOT_TOP)}
                      stroke="#EDEEF2"
                      strokeWidth={1}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  <path d={`${createdPath} L ${PLOT_W} ${PLOT_BASE} L 0 ${PLOT_BASE} Z`} fill={CHART_AREA} />
                  <path
                    d={publishedPath}
                    fill="none"
                    stroke={CHART_SECOND}
                    strokeWidth={2}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={createdPath}
                    fill="none"
                    stroke={CHART_PRIMARY}
                    strokeWidth={2}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <div
                  className="pointer-events-none absolute rounded-tooltip bg-ui-ink px-3 py-2 opacity-0 transition-opacity group-hover/plot:opacity-100"
                  dir="rtl"
                  style={{
                    left: `${(lastPoint.x / PLOT_W) * 100}%`,
                    top: `${(lastPoint.y / 260) * 100}%`,
                    transform: 'translate(-100%, -130%)',
                  }}
                >
                  <p className="m-0 text-12 text-white/60">{activityLabels[activityLabels.length - 1]}</p>
                  <ul className="m-0 mt-1 list-none space-y-1 p-0">
                    <li className="flex items-center gap-2 text-12 text-white/70">
                      <span className="size-2 rounded-full" style={{ background: CHART_PRIMARY }} />
                      أُنشئت
                      <strong className="tabular-nums text-white">{formatNumber(lastBucket.created)}</strong>
                    </li>
                    <li className="flex items-center gap-2 text-12 text-white/70">
                      <span className="size-2 rounded-full" style={{ background: CHART_SECOND }} />
                      نُشرت
                      <strong className="tabular-nums text-white">{formatNumber(lastBucket.published)}</strong>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="mt-2 flex justify-between text-11 text-ui-muted">
                {activityLabels.map((label) => (
                  <span key={label}>{label}</span>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* Gauge */}
        <Section title="حالة النشر">
          <div className="mx-auto flex w-full max-w-[150px] flex-col items-center">
            <div className="relative w-full">
              <svg className="h-auto w-full" viewBox="0 0 180 102" role="img" aria-label={`نسبة المحتوى المنشور ${publishedShare}%`}>
                <path
                  d={`M 12 90 A ${GAUGE_RADIUS} ${GAUGE_RADIUS} 0 0 1 168 90`}
                  fill="none"
                  stroke="#EDEEF2"
                  strokeWidth={14}
                  strokeLinecap="round"
                />
                <path
                  d={`M 12 90 A ${GAUGE_RADIUS} ${GAUGE_RADIUS} 0 0 1 168 90`}
                  fill="none"
                  stroke={CHART_PRIMARY}
                  strokeWidth={14}
                  strokeLinecap="round"
                  strokeDasharray={GAUGE_ARC}
                  strokeDashoffset={GAUGE_ARC * (1 - publishedShare / 100)}
                />
              </svg>
              <div className="absolute inset-x-0 top-[30%] text-center">
                <p className="m-0 text-12 text-ui-muted">نسبة المحتوى المنشور</p>
                <p className="mt-1 mb-0 text-26 font-semibold leading-none tabular-nums text-ui-ink">
                  {formatNumber(publishedShare)}%
                </p>
              </div>
            </div>
            <p className="mt-2 mb-0 text-center text-12 text-ui-muted">
              {formatNumber(stats.publishedCount)} من {formatNumber(stats.articleCount)} مقالاً
            </p>
            <Link
              href="/dashboard/articles"
              className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-control bg-brand px-4 text-14 font-medium text-white transition-colors hover:bg-brand-hover"
            >
              مراجعة المحتوى
            </Link>
          </div>
        </Section>
      </div>

      <Section
        title="حركة زوار الموقع"
        action={
          <span className="text-12-5 text-ui-muted">
            زوار فريدون خلال آخر 30 يوماً
          </span>
        }
      >
        <div className="grid grid-cols-6 items-end gap-3 max-768:gap-1" aria-label="زوار الموقع خلال آخر 30 يوماً">
          {visitorStats.visitorBuckets.map((count, index) => (
            <div className="flex min-w-0 flex-col items-center gap-2" key={`visitor-${index}`}>
              <span className="text-11 tabular-nums text-ui-secondary">{formatNumber(count)}</span>
              <span className="flex h-24 w-full items-end rounded-t bg-ui-track">
                <span
                  className="w-full rounded-t bg-brand"
                  style={{ height: `${Math.max((count / Math.max(...visitorStats.visitorBuckets, 1)) * 100, 4)}%` }}
                />
              </span>
              <span className="text-center text-10 text-ui-muted">{visitorLabels[index]}</span>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid grid-cols-[minmax(0,1.65fr)_minmax(300px,0.6fr)] gap-4 max-1200:grid-cols-1">
        {/* Table */}
        <Section title="أحدث المقالات" bodyClassName="-mx-5 mt-0 overflow-x-auto">
          <table className="w-full min-w-160 border-collapse">
            <thead>
              <tr>
                {['المعرّف', 'الحالة', 'العنوان', 'القراء الفريدون', 'التاريخ'].map((heading) => (
                  <th
                    className="h-9 border-b border-ui-border px-5 text-start text-12 font-medium uppercase tracking-label text-ui-muted"
                    key={heading}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.recentArticles.length === 0 ? (
                <tr>
                  <td className="h-13 px-5 text-13 text-ui-muted" colSpan={5}>
                    لا توجد مقالات مسجّلة حتى الآن
                  </td>
                </tr>
              ) : (
                stats.recentArticles.map((article, index) => {
                  const status = STATUS[article.status.toUpperCase()] ?? {
                    tone: 'neutral' as PillTone,
                    label: article.status,
                  }
                  const share = recentViews > 0 ? Math.round((article.viewCount / recentViews) * 100) : 0
                  const rowBorder = index === stats.recentArticles.length - 1 ? 'border-b-0' : 'border-b'
                  return (
                    <tr className="hover:bg-ui-row-hover" key={article.id}>
                      <td className="h-13 border-b border-ui-border px-5 text-12-5 tabular-nums text-ui-muted">
                        #{article.id.slice(0, 8)}
                      </td>
                      <td className={`h-13 ${rowBorder} border-ui-border px-5`}>
                        <Pill tone={status.tone}>{status.label}</Pill>
                      </td>
                      <td className={`h-13 ${rowBorder} border-ui-border px-5 text-13 font-medium`}>
                        <Link
                          className="text-ui-ink transition-colors hover:text-brand"
                          href={`/dashboard/articles/${article.id}/edit`}
                        >
                          {article.translations[0]?.title ?? 'مقال بلا عنوان عربي'}
                        </Link>
                      </td>
                      <td className={`h-13 ${rowBorder} border-ui-border px-5`}>
                        <span className="flex items-center gap-2 text-13 tabular-nums text-ui-secondary">
                          <Eye size={14} className="text-ui-muted" aria-hidden="true" />
                          {formatNumber(article.viewCount)}
                          <Pill>{formatNumber(share)}%</Pill>
                        </span>
                      </td>
                      <td className={`h-13 ${rowBorder} border-ui-border px-5 text-12-5 tabular-nums text-ui-muted`}>
                        {new Date(article.updatedAt).toLocaleDateString('ar-EG')}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </Section>

        {/* Team */}
        <Section title="فريق التحرير">
          {team.length === 0 ? (
            <p className="m-0 text-13 text-ui-muted">لا يوجد نشاط تحريري بعد</p>
          ) : (
            <ul className="m-0 grid list-none gap-1 p-0">
              {team.map((member) => (
                <li className="flex h-16 items-center gap-3" key={member.name}>
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ui-pill text-10 font-semibold text-ui-secondary">
                    {initials(member.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate text-13 font-medium text-ui-ink">{member.name}</p>
                    <span className="mt-2 block h-1 rounded-[2px] bg-ui-track">
                      <span
                        className="block h-1 rounded-[2px] bg-brand"
                        style={{ width: `${member.share}%` }}
                      />
                    </span>
                  </div>
                  <span className="shrink-0 text-12 tabular-nums text-ui-muted">
                    {formatNumber(member.share)}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  )
}
