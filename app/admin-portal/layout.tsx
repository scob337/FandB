import { ReduxProvider } from '@/lib/redux-provider'

export const dynamic = 'force-dynamic'

export default function AdminPortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <ReduxProvider>{children}</ReduxProvider>
}
