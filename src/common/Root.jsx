import { ConfigProvider } from 'antd'
import React, { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import UIProvider from './UIProvider'
import { Provider } from 'react-redux'
import { store } from '../store'

import * as services from '../common/services'
import lists from './lists'
import ConsentForm from '../components/Form/ConsentForm'
import Withdraw from '../components/Form/withdraw_terms_page'
import NotFound from '../components/Form/NotFound'
import ErrorPage from '../components/Form/ErrorPage'

const AppRoutes = () => {
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const isWithdraw = params.get('withdraw') === 'true'

  return (
    <Routes>
      <Route path="/" element={isWithdraw ? <Withdraw /> : <ConsentForm />} />
      <Route path="/error" element={<ErrorPage />} />
      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

const Root = () => {
  useEffect(() => {
    window.services = services
    window.lists = lists
  }, [])

  return (
    <Provider store={store}>
      <UIProvider>
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: '#5ac2dc'
            }
          }}>
          <BrowserRouter basename="/consentform">
            <AppRoutes />
          </BrowserRouter>
        </ConfigProvider>
      </UIProvider>
    </Provider>
  )
}

export default Root
