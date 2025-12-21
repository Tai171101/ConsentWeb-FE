import React, { useEffect, useState, useRef } from 'react'
import { json, useSearchParams } from 'react-router-dom'
import { useLocation, useNavigate } from 'react-router-dom'

//import UIP_Input from '../Layout/UIP_Input'

const ErrorPage = () => {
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
                    textAlign: 'center',
                    padding: '40px 20px',
                    minHeight: '70vh',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    backgroundColor: '#fff'
                  }}>
                  <h1
                    style={{
                      fontSize: '28px',
                      color: '#c0392b',
                      marginBottom: '12px'
                    }}>
                    ⚠️ Something went wrong
                  </h1>

                  <p
                    style={{
                      fontSize: '16px',
                      color: '#444',
                      marginBottom: '28px',
                      maxWidth: '360px',
                      marginLeft: 'auto',
                      marginRight: 'auto',
                      lineHeight: '1.5'
                    }}>
                    The system encountered an unexpected error. Please try again later.
                  </p>
{/* 
                  <button
                    onClick={() => navigate('/')}
                    style={{
                      padding: '10px 22px',
                      background: '#153e76',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '15px',
                      fontWeight: '600',
                      color: '#fff',
                      cursor: 'pointer',
                      marginTop: '5px',
                      width: '160px',
                      marginLeft: 'auto',
                      marginRight: 'auto'
                    }}>
                    Go Back
                  </button> */}
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </>
  )
}
export default ErrorPage
