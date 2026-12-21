'use client'

export const dynamic = 'force-dynamic'

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#f7f4ee',
          color: '#182b2c',
          fontFamily: 'Tahoma, Arial, sans-serif',
        }}
      >
        <main style={{ maxWidth: 520, padding: 24, textAlign: 'center' }}>
          <h1>تعذر تحميل الصفحة</h1>
          <p>حدث خطأ غير متوقع. يمكنك المحاولة مرة أخرى.</p>
          <button
            type="button"
            onClick={retry}
            style={{
              border: 0,
              borderRadius: 8,
              padding: '10px 18px',
              background: '#182b2c',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            إعادة المحاولة
          </button>
        </main>
      </body>
    </html>
  )
}
