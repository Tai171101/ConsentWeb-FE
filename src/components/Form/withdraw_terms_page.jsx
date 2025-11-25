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

  const [showNotePage1, setShowNotePage1] = useState(false)
  const [showNotePage2, setShowNotePage2] = useState(false)
  const [showNotePage3, setShowNotePage3] = useState(false)
  const [showNotePage4, setShowNotePage4] = useState(false)
  const [consentDetailHtml, setConsentDetailHtml] = useState('')

  const [submissionToken, setSubmissionToken] = useState(null)
  const [submissionTokenOTP, setSubmissionTokenOTP] = useState(null)

  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth <= 425)
  const [formInfo, setFormInfo] = useState(null)
  const [formFields, setFormFields] = useState([])
  const [fieldInfos, setFieldInfos] = useState([])
  const [formConsents, setFormConsents] = useState([])
  const [Consents, setConsents] = useState([])
  const location = useLocation()

  // 🧩 Lấy GUID từ URL (?GUID=....)
  const queryParams = new URLSearchParams(location.search)
  const GUID = queryParams.get('guid')
  const dept = queryParams.get('dept')

  const handleResize = () => {
    setIsSmallScreen(window.innerWidth <= 425)
  }

  const handleInputChange = (field, value) => {
    setInputValuesPage1((prev) => {
      // nếu value là FileList (hoặc mảng file), convert thành array chuẩn
      if (value instanceof FileList) {
        value = Array.from(value)
      }
      return { ...prev, [field]: value }
    })
  }
  useEffect(() => {
    if (Consents && Consents.length > 0) {
      const pageConsents = Consents

      const initValues = Object.fromEntries(pageConsents.map((c) => [c.Consent_Code, false]))

      // 🔹 Thêm confirmAll mặc định là false
      setCheckboxValuesPage2({
        ...initValues,
        confirmAll: false
      })
    }
  }, [Consents])

  const [currentPage, setCurrentPage] = useState(0)

  const getWithdrawFormSharepoint = async () => {
    try {
      ui.setLoading(true)

      const result = await getWithdrawFormService(GUID, dept)

      if (result.IsSuccessed) {
        setSubmissionToken(result.ResultObj.SubmissionToken)
        setFormInfo(result.ResultObj.FormsResponse)
        setFieldInfos(result.ResultObj.FormFieldsResponse)
        setConsents(result.ResultObj.FormConsentsResponse)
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
            break
          case 401:
            ui.notiWarning(`⚠️ Unauthorized (401): Phiên đăng nhập hết hạn hoặc không hợp lệ.`)
            break
          case 403:
            ui.notiWarning(`🚫 Forbidden (403): Bạn không có quyền truy cập biểu mẫu này.`)
            break
          case 404:
            ui.notiWarning(`🔍 Not Found (404): Không tìm thấy biểu mẫu hoặc đường dẫn sai.`)
            break
          case 429:
            ui.notiWarning(`⏳ Quá nhiều yêu cầu (429): Vui lòng thử lại sau vài phút.`)
            break
          case 500:
            ui.notiWarning(`💥 Server Error (500): Lỗi máy chủ nội bộ.`)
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
    }
  }

  const [inputValuesPage1, setInputValuesPage1] = useState(() =>
    Object.fromEntries(fieldInfos.map((f) => [`${f.Field_Key}`, '']))
  )
  const [CheckboxValuesPage2, setCheckboxValuesPage2] = useState({ confirmAll: false })

  const handleSubmitWithdraw = async () => {
    ui.setLoading(true)
    try {
      // 🔹 6. Gọi API submit
      const response = await submitVerifyWithdraw(submissionToken)

      if (response?.IsSuccessed) {
        const newToken = response.ResultObj.SubmissionToken
        setSubmissionTokenOTP(newToken)
        handleSendOtp(newToken)
        ui.notiSuccess('Submit successfully')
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
            break
          case 401:
            ui.notiWarning('⚠️ Unauthorized (401): Session expired or invalid token.')
            break
          case 403:
            ui.notiWarning('🚫 Forbidden (403): You do not have permission to perform this action.')
            break
          case 404:
            ui.notiWarning('🔍 Not Found (404): API endpoint not found.')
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
    }
  }

  const handleFinalSubmit = async () => {
    ui.setLoading(true)
    try {
      // 🔹 1. Tạo GUID duy nhất cho submission
      const mappedForm = {
        ...formInfo,
        Client_GUID: crypto.randomUUID(),
        Language: lang
      }

      // 🔹 2. Lọc bỏ field "Attachment" khỏi danh sách fields
      const mappedFields = fieldInfos
        .filter((f) => f.Field_Type !== 'Attachment')
        .map((f) => {
          // Lấy raw input từ UI
          const rawValue = inputValuesPage1[f.Field_Key]

          // Nếu field là checkbox → đổi true/false thành Yes/No
          const formattedValue =
            f.Field_Type === 'Checkbox' ? (rawValue ? 'Yes' : 'No') : rawValue || ''

          return {
            ...f,
            ValueInput: formattedValue
          }
        })

      // 🔹 3. Mapping các consents
      const mappedConsents = Consents.map((c) => ({
        ...c,
        Value: CheckboxValuesPage2[c.Consent_Code] || false
      }))

      // 🔹 4. Chuẩn bị payload JSON
      const payload = {
        Languague: lang,
        FormsSubmission: mappedForm,
        SubmissionToken: submissionToken,
        FormFieldsData: mappedFields,
        FormConsentsData: mappedConsents
      }

      // 🔹 5. Lấy file upload (nếu có)
      const filesToUpload = inputValuesPage1?.CV || []
      console.log('📎 Files to upload:', filesToUpload)

      // 🔹 6. Gọi API submit
      const response = await submitResultsService(payload, filesToUpload)

      if (response?.IsSuccessed) {
        const newToken = response.ResultObj.SubmissionToken
        setSubmissionTokenOTP(newToken)
        handleSendOtp(newToken)
        ui.notiSuccess('Submit successfully')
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
            break
          case 401:
            ui.notiWarning('⚠️ Unauthorized (401): Session expired or invalid token.')
            break
          case 403:
            ui.notiWarning('🚫 Forbidden (403): You do not have permission to perform this action.')
            break
          case 404:
            ui.notiWarning('🔍 Not Found (404): API endpoint not found.')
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
    }
  }

  const handleChangePage = (page) => () => {
    if (page < currentPage) {
      setCurrentPage(page)
      return
    }

    // ✅ Validate chỉ khi required
    const currentField = fieldInfos.filter((f) => (f.Status = 'Active'))

    if (page === 5) {
      handleFinalSubmit()
    } else {
      setCurrentPage(page)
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

                  {/* <UIP_Button
                    content={`Back`}
                    type="red"
                    func={handleChangePage(currentPage - 1)}
                    tabIndex={7}
                  /> */}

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
                  />
                </div>

                <div className="personal-section">
                  <h2 className="personal-title">{langData[lang].WithdrawTitle}</h2>
                </div>

                {/* // Page 0 - Withdraw */}
                {currentPage == 0 && (
                  <div>
                    <div style={{ textAlign: 'left' }}>
                      <p className="ff-title-main">
                        {/* langData[lang].headerTitlePage0 */}

                        {lang === 'vi'
                          ? `Tôi ${
                              'Tai' //  inputValuesPage1?.FullName || '__________'
                            } là Chủ thể Dữ liệu Cá nhân:`
                          : `I, ${
                              'Tai' //   inputValuesPage1?.FullName || '__________'
                            } being the Personal Data Subject:`}
                      </p>
                    </div>
                    <div className="home-page-content-start-screen-title">
                      <div className="container" style={{ maxWidth: '100%', overflowX: 'hidden' }}>
                        {/* {fieldInfos
                            .filter((f) => (f.Status = 'Active'))
                            .sort((a, b) => a.Field_No - b.Field_No)
                            .map((f, idx) =>
                              f.Field_Type == 'Text' ? (
                                <UIP_Input
                                  key={f.Field_Key}
                                  question={`${
                                    lang === 'vi' ? f.Question_Name_VI : f.Question_Name_EN
                                  }`}
                                  required={f.Is_Required}
                                  field={f.Field_Key} //{`q${q.Id}`}
                                  
                                  inputCheckEmail={f.IsInputCheckEmail}
                                  tabIndex={1}
                                  lang={lang}
                                />
                              ) : null
                            )} */}

                        <div class="withdraw-container">
                          {/* <p
                            class="withdraw-intro"
                            dangerouslySetInnerHTML={{
                              __html: ""
                                
                              
                            }}> */}
                          {/* <p>
                            1. Chấm dứt Xử lý <br />
                            Dữ liệu Sau khi chấm dứt, mọi hoạt động xử lý dữ liệu cá nhân của bạn
                            cho các mục đích đã nêu sẽ bị chấm dứt, trừ khi có yêu cầu của pháp
                            luật. <br />
                            2. Tác động của việc chấm dứt <br /> Một số dịch vụ nhất định có thể
                            không còn khả dụng sau khi bạn chấm dứt sự đồng ý cung cấp dữ liệu. Điều
                            này có thể bao gồm liên lạc, hỗ trợ hoặc truy cập dịch vụ tùy thuộc vào
                            thỏa thuận ban đầu của bạn. <br />
                            3. Nghĩa vụ Pháp lý <br />
                            Ngay cả sau khi chấm dứt sự đồng ý, công ty vẫn có thể tiếp tục lưu trữ
                            một số dữ liệu nhất định khi được yêu cầu bởi các nghĩa vụ pháp lý hoặc
                            quy định.
                          </p> */}
                          <div class="withdraw-container">
                            <p class="withdraw-intro">
                              You may withdraw your personal data consent at any time. Below are the
                              terms and instructions.
                            </p>

                            <div class="withdraw-section">
                              <h3 class="section-title">1. Purpose of Data Processing</h3>
                              <p>
                                Your data is processed according to the policies you previously
                                consented to. If you withdraw, certain services may be limited.
                              </p>
                            </div>

                            <div class="withdraw-section">
                              <h3 class="section-title">2. How to Withdraw</h3>
                              <p>
                                Please review the items carefully. By clicking “Withdraw Now”, you
                                acknowledge that all related services may be impacted.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <nav>
                        <div
                          style={{
                            justifyContent: 'right',
                            display: 'flex',
                            marginTop: '20px',
                            marginBottom: '0px'
                          }}>
                          <UIP_Button
                            className="ff-btn-main withdraw-btn"
                            content={langData[lang].WithdrawSubmit}
                            type="red"
                            func={handleSubmitWithdraw()}
                            tabIndex={1}
                          />
                        </div>
                      </nav>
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
