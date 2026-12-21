import { redirect } from 'next/navigation'

export default async function LocalizedDashboardRedirect({
  params,
}: {
  params: Promise<{ locale: string; path?: string[] }>
}) {
  const { path = [] } = await params
  redirect(`/dashboard${path.length ? `/${path.join('/')}` : ''}`)
}
