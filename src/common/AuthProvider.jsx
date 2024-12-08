import React, { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { handleError } from './helpers'
import { getAuth, refreshTokenService } from './services'
import { useReadLocalStorage } from 'usehooks-ts'
import LoadingPage from './components/LoadingPage'
import { useDispatch } from 'react-redux'

const AuthContext = createContext(null)

const AuthProvider = () => {
  // localStorage
  // const localProfile = JSON.parse(localStorage.getItem('profile'))
  const [profile, setProfile] = useState(useReadLocalStorage('profile'))
  // state
  const [isGettingUser, setIsGettingUser] = useState(true)
  const [isRefreshPage, setIsRefreshPage] = useState(true)

  // hook
  const location = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const logout = () => {
    localStorage.clear('profile')
    localStorage.clear('authenticated')
    localStorage.clear('accessToken')
    localStorage.clear('refreshToken')

    setProfile()

    navigate('/login', {
      state: {
        returnUrl: location.pathname
      }
    })
  }

  const fetchUser = async () => {
    setIsGettingUser(true)

    try {
      const newProfile = await getAuth()

      setProfile(newProfile)

      localStorage.setItem('profile', JSON.stringify(newProfile))
    } catch (error) {
      if (handleError(error) === '"401"') {
        try {
          await handleRefreshToken()
          await fetchUser()

          return
        } catch (error) {
          logout()
        }
      } else {
        logout()
      }
    }

    setIsGettingUser(false)
    setIsRefreshPage(false)
  }

  const handleRefreshToken = async () => {
    try {
      console.log('handleRefreshToken')

      const refreshToken = localStorage.getItem('refreshToken')
      const accessToken = localStorage.getItem('accessToken')
      const newToken = await refreshTokenService(accessToken, refreshToken)

      localStorage.setItem('accessToken', newToken.accessToken)
      localStorage.setItem('refreshToken', newToken.refreshToken)

      return newToken
    } catch (error) {
      logout()
    }
  }

  useEffect(() => {
    fetchUser()
  }, [])

  if (isGettingUser && isRefreshPage) {
    return <LoadingPage open={true} />
  }

  if (profile && !isRefreshPage) {
    return (
      <AuthContext.Provider value={{ profile, logout, fetchUser }}>
        <Outlet />
      </AuthContext.Provider>
    )
  }

  if (!profile && !isGettingUser) {
    return <Navigate to="/login" state={{ returnUrl: location.pathname }} />
  }
}

export function useAuth() {
  const { profile, logout, fetchUser } = useContext(AuthContext)
  return { profile, logout, fetchUser }
}

export default AuthProvider
