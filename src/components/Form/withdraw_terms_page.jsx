import React, { useEffect, useState, useRef } from 'react'
import { json, useSearchParams } from 'react-router-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button, Checkbox, Modal, Radio, Space, Upload, Select, Alert } from 'antd'
import { ClearOutlined, UploadOutlined } from '@ant-design/icons'
import axios from 'axios'
import { useUI } from '../../common/UIProvider'

import { getWithdrawFormService, submitVerifyWithdraw } from '../../common/services'

import eng_flag from '../../../public/eng_flag.png'
import vi_flag from '../../../public/vi_flag.png'
import langData from '../../lang/langData'
import UIP_Radio from '../Layout/UIP_Radio'
import { random, set } from 'lodash'
import config from '../../common/config'
import { width } from '@fortawesome/free-regular-svg-icons/faAddressBook'
import UIP_Button from '../Layout/UIP_Button'
//import UIP_Input from '../Layout/UIP_Input'

const WithdrawTermsPage = () => {
  //VARIABLE--------------------------
  const [searchParams, setSearchParams] = useSearchParams()
  const urlLang = searchParams.get('lang')
  const localLang = localStorage.getItem('lang')
  const initialLang = urlLang || localLang || 'en'
  const [lang, setLang] = useState(initialLang)
  const ui = useUI()
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const [submissionToken, setSubmissionToken] = useState(null)

  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth <= 425)

  const [WithdrawField, setWithdrawField] = useState([])
  const location = useLocation()

  // 🧩 Lấy GUID từ URL (?GUID=....)
  const queryParams = new URLSearchParams(location.search)
  const GUID = queryParams.get('guid')
  const guidSubmission = queryParams.get('guidSubmission')
  const dept = queryParams.get('dept')

  const handleResize = () => {
    setIsSmallScreen(window.innerWidth <= 425)
  }

  const [currentPage, setCurrentPage] = useState(0)

  const getWithdrawFormSharepoint = async () => {
    try {
      ui.setLoading(true)
      setLoading(true)

      const result = await getWithdrawFormService(guidSubmission, dept)

      if (result.IsSuccessed) {
        setSubmissionToken(result.ResultObj.SubmissionToken)
        setWithdrawField(result.ResultObj.WithdrawInformationsResponse)
      } else {
        ui.notiWarning(result.Message || '⚠️ Không thể tải biểu mẫu.')
      }
    } catch (err) {
      // 🔹 Bắt lỗi HTTP từ Axios/fetchAuth
      if (err.response) {
        const status = err.response.status
        const message = err.response.data?.Message || err.response.data?.title || ''

        switch (status) {
          case 400:
            ui.notiWarning(`❌ Bad Request (400): ${message || 'Dữ liệu gửi lên không hợp lệ.'}`)
            navigate('/error')
            break
          case 401:
            ui.notiWarning(`⚠️ Unauthorized (401): Phiên đăng nhập hết hạn hoặc không hợp lệ.`)
            break
          case 403:
            ui.notiWarning(`🚫 Forbidden (403): Bạn không có quyền truy cập biểu mẫu này.`)
            break
          case 404:
            ui.notiWarning(`🔍 Not Found (404): Không tìm thấy biểu mẫu hoặc đường dẫn sai.`)
            navigate('/404')
            break
          case 429:
            ui.notiWarning(`⏳ Quá nhiều yêu cầu (429): Vui lòng thử lại sau vài phút.`)
            break
          case 500:
            ui.notiWarning(`💥 Server Error (500): Lỗi máy chủ nội bộ.`)
            navigate('/error')
            break
          default:
            ui.notiWarning(`❗ Lỗi ${status}: ${message || 'Không xác định.'}`)
            break
        }
      } else if (err.request) {
        ui.notiWarning('⚠️ Không nhận được phản hồi từ máy chủ. Kiểm tra kết nối mạng.')
      } else {
        ui.notiWarning(`❌ Lỗi không xác định: ${err.message}`)
      }

      console.error('Error fetching form:', err)
    } finally {
      ui.setLoading(false)
      setLoading(false)
    }
  }

  const handleSubmitWithdraw = async () => {
    ui.setLoading(true)
    setLoading(true)
    try {
      const response = await submitVerifyWithdraw(submissionToken, guidSubmission, dept)

      if (response?.IsSuccessed) {
        const newToken = response.ResultObj.SubmissionToken
        ui.notiSuccess('Submit successfully')
        setCurrentPage(1)
      } else {
        ui.notiWarning(response?.Message || '❌ Submit failed from server.')
      }
    } catch (error) {
      console.error('Error submitting results:', error)

      // 🔹 7. Xử lý lỗi chi tiết theo HTTP status
      if (error.response) {
        const status = error.response.status
        const message = error.response.data?.Message || error.response.data?.title || ''

        switch (status) {
          case 400:
            ui.notiWarning(`❌ Bad Request (400): ${message || 'Invalid input data.'}`)
            navigate('/error')
            break
          case 401:
            ui.notiWarning('⚠️ Unauthorized (401): Session expired or invalid token.')
            break
          case 403:
            ui.notiWarning('🚫 Forbidden (403): You do not have permission to perform this action.')
            navigate('/error')
            break
          case 404:
            ui.notiWarning('🔍 Not Found (404): API endpoint not found.')
            navigate('/404')
            break
          case 415:
            ui.notiWarning(
              '📄 Unsupported Media Type (415): Check Content-Type or FormData format.'
            )
            break
          case 429:
            ui.notiWarning('⏳ Too Many Requests (429): Please wait a moment before retrying.')
            break
          case 500:
            ui.notiWarning('💥 Server Error (500): Internal error occurred.')
            navigate('/error')
            break
          default:
            ui.notiWarning(`❗ Error ${status}: ${message || 'Unknown error occurred.'}`)
            break
        }
      } else if (error.request) {
        ui.notiWarning('⚠️ No response from server. Please check your network connection.')
      } else {
        ui.notiWarning(`❌ Unexpected Error: ${error.message}`)
      }
    } finally {
      ui.setLoading(false)
      setLoading(false)
    }
  }

  const fetchData = async () => {
    await getWithdrawFormSharepoint()
  }

  useEffect(() => {
    fetchData()
    handleResize()
    window.addEventListener('resize', handleResize)

    // Set dayjs locale based on lang

    // Load recaptcha v3 script
    // const loadRecaptcha = () => {
    //   const script = document.createElement('script')
    //   script.src = `https://www.google.com/recaptcha/api.js?render=6Lejz0ErAAAAAOvskHrGNcCEKNsBi-NtBskmc0A3`
    //   script.async = true
    //   document.body.appendChild(script)
    // }
    // loadRecaptcha()

    // Keep URL in sync with lang
    if (lang !== urlLang) {
      setSearchParams((prev) => {
        const newParams = new URLSearchParams(prev)
        newParams.set('lang', lang)
        return newParams
      })
    }
    localStorage.setItem('lang', lang)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [lang])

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
                    <img className="ff-logo-img" src="./UIP-logo.png" alt="United Pharma" />
                  </a>
                  {/* `{submissionToken}`
   {currentPage == 0 && (
                  <p>
                
                    <a href="http://localhost:5173/consentform?lang=vi&guid=8279c4c6876b&dept=HR_ADMIN">
                      HR - full option -- demo
                    </a>
                    <br />
                    <a href="http://localhost:5173/consentform?lang=vi&guid=8279c4c6876c&dept=SALES">
                      SALES - 2 filed - 1 Attachment -- Test attachment + mail
                    </a>
                    <br />
                    <a href="http://localhost:5173/consentform?lang=vi&guid=8279c4c6876c&dept=SALES&withdraw=true&guidSubmission=04d3bcab-c25e-4328-8073-e3e6cdc762a4">
                      Withdraw
                    </a>
                  </p>
                )} */}
                  {currentPage == 0 &&
                  <Select
                    value={lang}
                    className="ff-select-lang"
                    onChange={setLang}
                    options={[
                      {
                        value: 'vi',
                        label: (
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <img
                              src={vi_flag}
                              alt="Vietnamese"
                              style={{ width: 20, height: 14, marginRight: 8 }}
                            />
                            VI
                          </div>
                        )
                      },
                      {
                        value: 'en',
                        label: (
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <img
                              src={eng_flag}
                              alt="English"
                              style={{ width: 20, height: 14, marginRight: 8 }}
                            />
                            ENG
                          </div>
                        )
                      }
                    ]}
                  />}
                </div>

                <div className="personal-section">
                  <h2 className="personal-title">{langData[lang].WithdrawTitle}</h2>
                </div>

                {/* // Page 0 - Withdraw */}
                {currentPage == 0 && (
                  <div style={{ paddingTop: '40px' }}>
                    <div className="home-page-content-start-screen-title">
                      <div className="container" style={{ maxWidth: '100%', overflowX: 'hidden' }}>
                        {WithdrawField.map((w, idx) => (
                          <div key={idx}>
                            <p
                              className="withdraw-intro"
                              dangerouslySetInnerHTML={{
                                __html: lang === 'vi' ? w.Descriptions_Vi : w.Descriptions_En
                              }}
                            />
                          </div>
                        ))}
                      </div>
                      <nav>
                        <div
                          style={{
                            justifyContent: 'right',
                            display: 'flex',
                            marginTop: '20px',
                            marginBottom: '0px',
                            marginRight: '13px'
                          }}>
                          <div className="withdraw-section">
                            <UIP_Button
                              className="ff-btn-main withdraw-btn"
                              content={langData[lang].WithdrawSubmit}
                              type="red"
                              func={handleSubmitWithdraw}
                              tabIndex={1}
                            />
                          </div>
                        </div>
                      </nav>
                    </div>
                  </div>
                )}

                {currentPage == 1 && (
                  <div className="withdraw-success-page">
                    <h2 className="withdraw-success-title ff-title-main">
                      {langData[lang].titleWithdraw}
                    </h2>

                    <p className="withdraw-success-message">{langData[lang].messageWithdraw}</p>

                    <div className="success-icon-wrapper">
                      <div className="success-icon-circle">
                        <svg
                          width="55"
                          height="55"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#28a745"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round">
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        }
      </div>
    </>
  )
}

export default WithdrawTermsPage
