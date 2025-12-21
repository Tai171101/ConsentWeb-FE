import React, { useEffect, useState, useRef } from 'react'
import { json, useSearchParams } from 'react-router-dom'
import { useLocation, useNavigate } from 'react-router-dom'

//import UIP_Input from '../Layout/UIP_Input'

const NotFound = () => {
  //VARIABLE--------------------------
  const [searchParams, setSearchParams] = useSearchParams()
  const urlLang = searchParams.get('lang')
  const localLang = localStorage.getItem('lang')
  const initialLang = urlLang || localLang || 'en'


  return (
    <>
      {/* Fixed background layer */}
      <div className="ff-bg-fixed" />

      <div className="ff-content-layer">
        {
          <div className="home-page-start">
            <div className="home-page-content-start">
              <div className="ff-card" style={{ overflowX: 'hidden' }}>
                <div className="ff-header-row">
                  <a href="https://unitedpharma.com.vn/" target="_blank" rel="noopener noreferrer">
                    <img className="ff-logo-img" src="../UIP-logo.png" alt="United Pharma" />
                  </a>
                </div>

                <div className="personal-section"></div>
                <div
                  style={{
                    width: '100%',
                    height: '70vh',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    textAlign: 'center',
                    padding: '20px'
                  }}>
                  <h1 style={{ fontSize: '70px', fontWeight: '700', color: '#153e76' }}>404</h1>
                  <p style={{ fontSize: '28px', color: '#555' }}>Page Not Found</p>

                  {/* <a
                    href="/consentform"
                    style={{
                      marginTop: '20px',
                      padding: '10px 18px',
                      background: '#153e76',
                      color: 'white',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      fontWeight: '600'
                    }}>
                    Go Home
                  </a> */}
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </>
  )
}
export default NotFound
