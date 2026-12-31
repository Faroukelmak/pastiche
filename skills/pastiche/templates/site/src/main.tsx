import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Chat } from './Chat'
import { features, NAME } from './content/site'
import { Bookings, Overview, Reports } from './pages/app'
import { Door, Feature, Home, Missing } from './pages/public'
import { match, type Route, useAddress } from './router'
import './site.css'
const routes: Route[] = [
  { path: '/', title: 'Home', el: () => <Home /> },
  { path: '/features/:slug', title: 'Feature', el: p => <Feature slug={p.slug} /> },
  { path: '/sign-in', title: 'Sign in', el: () => <Door /> }, { path: '/sign-up', title: 'Create an account', el: () => <Door up /> },
  { path: '/app', title: 'Overview', el: () => <Overview /> }, { path: '/app/bookings', title: 'Bookings', el: () => <Bookings /> }, { path: '/app/reports', title: 'Reports', el: () => <Reports /> }]
function App() { const at = useAddress(), m = match(routes, at), title = m?.p.slug ? features.find(f => f.slug === m.p.slug)?.name : m?.r.title
  useEffect(() => { document.title = `${title ?? 'Not found'} | ${NAME}` }, [title])
  return <>{m ? m.r.el(m.p) : <Missing />}{!at.startsWith('/sign') && <Chat />}</> }
createRoot(document.getElementById('root')!).render(<App />)
