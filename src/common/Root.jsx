import { ConfigProvider } from 'antd'
import React, { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import UIProvider from './UIProvider'
import { Provider } from 'react-redux'
import { store } from '../store'

import * as services from '../common/services'
import lists from './lists'
import ConsentForm from '../components/Form/ConsentForm'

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
          {/* Router */}
          <BrowserRouter basename="/consentform">
            <Routes>
              <Route path="/" element={<ConsentForm />} />
            </Routes>
          </BrowserRouter>
        </ConfigProvider>
      </UIProvider>
    </Provider>
  )
}

export default Root
