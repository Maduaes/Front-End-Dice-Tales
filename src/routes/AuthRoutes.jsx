import Login from '../auth/pages/Login'
import { Register } from '../auth/pages/Register'
import ResetPassword from '../auth/pages/ResetPassword'

const authRoutes = [
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/register',
    element: <Register />
  },
  {
    path: '/reset-password',
    element: <ResetPassword />
  }
]

export default authRoutes
