// 404 Not Found Page
import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="page-container mx-auto max-680:[width:min(100%_-_36px,_520px)] max-768:[width:min(100%_-_28px,_1320px)] pt-25 pb-25 text-center max-w-150 ms-auto me-auto" >
      <p className="eyebrow m-0 font-bold uppercase text-accent text-lg font-extrabold" >404</p>
      <h1 className="text-4xl text-navy mt-4 mr-0 mb-5 ml-0 font-extrabold">
        الصفحة غير موجودة · Page Not Found
      </h1>
      <p className="text-ink-soft text-base [line-height:1.8] mb-8">
        عذراً، لم نتمكن من العثور على الصفحة التي تبحث عنها. ربما تم نقلها أو حذفها.
        <br />
        We could not find the page you are looking for. It may have been moved or removed.
      </p>
      <Link href="/ar" className="btn-primary items-center gap-scale-6px-d6eb23 py-scale-9px-22be94 px-scale-18px-6d27d5 text-13 font-semibold cursor-pointer transition-[background_0.15s] no-underline disabled:opacity-[0.65] disabled:cursor-wait py-3 px-6 text-15" >
        العودة للرئيسية · Return to Homepage
      </Link>
    </div>
  )
}
