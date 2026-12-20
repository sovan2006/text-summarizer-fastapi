import { useEffect } from 'react'
import { createBrowserRouter, Link, Outlet, RouterProvider, useLocation } from 'react-router'
import Landing from './Landing'
import { Button } from './ui'

function Root() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])
  return <Outlet />
}

const router = createBrowserRouter([{
  Component: Root,
  HydrateFallback: () => <p role="status" className="p-6 text-sm text-muted">Opening SummarIQ AI…</p>,
  children: [
    { index: true, Component: Landing },
    { path: 'workspace', lazy: async () => ({ Component: (await import('./Workspace')).default }), children: [
      { index: true, lazy: async () => ({ Component: (await import('./Pages')).Overview }) },
      { path: 'summarizer', lazy: async () => ({ Component: (await import('./Summarizer')).default }) },
      { path: 'history', lazy: async () => ({ Component: (await import('./Pages')).HistoryPage }) },
      { path: 'analytics', lazy: async () => ({ Component: (await import('./Analytics')).default }) },
      { path: 'model', lazy: async () => ({ Component: (await import('./Pages')).Model }) },
      { path: 'api', lazy: async () => ({ Component: (await import('./Pages')).ApiDocs }) },
      { path: 'settings', lazy: async () => ({ Component: (await import('./Pages')).SettingsPage }) },
    ] },
    { path: '*', Component: () => <div className="mx-auto max-w-lg p-8"><h1 className="mb-4 font-display text-3xl font-bold">Page not found</h1><Button asChild><Link to="/">Return home</Link></Button></div> },
  ],
}])

export default function App() {
  return <RouterProvider router={router} />
}
