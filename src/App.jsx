import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useRoutes } from 'react-router-dom';
import { logout, refresh } from './auth/services/authService.js';
import appRoutes from './routes/AppRoutes.jsx';

const AUTH_ROUTES = ['/login', '/register']
const PASSWORD_RESET_ROUTE = '/reset-password'

const App = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(false)
  const [resetLogoutFailed, setResetLogoutFailed] = useState(false)

  const element = useRoutes(appRoutes)

  useEffect(() => {
    const initAuth = async () => {
      try {
        setLoading(true)

        if (location.pathname === PASSWORD_RESET_ROUTE) {
          setResetLogoutFailed(false)
          await logout()
          return
        }

        await refresh()

        if (AUTH_ROUTES.includes(location.pathname)) {
          navigate('/', { replace: true })
        }
      } catch {
        if (location.pathname === PASSWORD_RESET_ROUTE) {
          setResetLogoutFailed(true)
        } else if (!AUTH_ROUTES.includes(location.pathname)) {
          navigate('/login', {replace: true} )
        }
      } finally {
        setLoading(false)
      }
    }

    initAuth()
  }, [location.pathname, navigate])

  if (loading) {
    return <div>Carregando...</div>
  }

  if (location.pathname === PASSWORD_RESET_ROUTE && resetLogoutFailed) {
    return (
      <main role="alert" style={{ padding: "2rem", textAlign: "center" }}>
        <p>Could not end the current Dice Tales session. Reload this page to try again.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </main>
    )
  }

  return element
}

export default App
