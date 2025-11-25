import React, { useEffect, useState, useRef } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/th'
import localeData from 'dayjs/plugin/localeData'
import { json, useSearchParams } from 'react-router-dom'
import { useLocation, useNavigate } from 'react-router-dom'
dayjs.extend(localeData)
const buddhistEraFormat = (date) => {
  if (!date) return ''
  const thaiDate = date.locale('th')
  const buddhistYear = thaiDate.year() + 543
  const thaiMonth = thaiDate.format('MMMM')
  const thaiDay = thaiDate.format('D')
  return `${thaiDay} ${thaiMonth} ${buddhistYear}`
}
import { Button, Checkbox, Modal, Radio, Space, Upload, Select, Alert } from 'antd'
import { ClearOutlined, UploadOutlined } from '@ant-design/icons'
import axios from 'axios'
import { fileToBase64 } from '../../common/helpers'
import { useUI } from '../../common/UIProvider'
import UIP_Button from '../Layout/UIP_Button'

import UIP_Input from '../Layout/UIP_Input'
import UIP_Select from '../Layout/UIP_Select'
import UIP_DatePicker from '../Layout/UIP_DatePicker'
import UIP_Checkbox from '../Layout/UIP_Checkbox'
import UIP_TextArea from '../Layout/UIP_TextArea'
import UIP_Stepper from '../Layout/UIPStepper'
import UIP_Attachment from '../Layout/UIP_Attachment'

import {
  getItemsPublicService,
  getConsentFormService,
  postRequestOTPService,
  postVerifyOTPService,
  submitResultsService
} from '../../common/services'
import lists from '../../common/lists'

import eng_flag from '../../../public/eng_flag.png'
import vi_flag from '../../../public/vi_flag.png'
import langData from '../../lang/langData'
import UIP_Radio from '../Layout/UIP_Radio'
import { random, set } from 'lodash'
import config from '../../common/config'
import { width } from '@fortawesome/free-regular-svg-icons/faAddressBook'

const ConsentForm = () => {
  //VARIABLE--------------------------
  const [searchParams, setSearchParams] = useSearchParams()
  const urlLang = searchParams.get('lang')
  const localLang = localStorage.getItem('lang')
  const initialLang = urlLang || localLang || 'en'
  const [lang, setLang] = useState(initialLang)
  const ui = useUI()

  // 🔹 State
  const [resendTimer, setResendTimer] = useState(0)
  const [timerId, setTimerId] = useState(null)

  const [isModalOpen, setIsModalOpen] = useState(false)

  const [isModalOpenResubmit, setIsModalOpenResubmit] = useState(false)

  const [showNotePage1, setShowNotePage1] = useState(false)
  const [showNotePage2, setShowNotePage2] = useState(false)
  const [showNotePage3, setShowNotePage3] = useState(false)
  const [showNotePage4, setShowNotePage4] = useState(false)
  const [consentDetailHtml, setConsentDetailHtml] = useState('')

  // const [questions, setQuestions] = useState([])
  const [submissionToken, setSubmissionToken] = useState(null)
  const [submissionTokenOTP, setSubmissionTokenOTP] = useState(null)
  const onChangeDatePicker = (field, date) => {
    handleInputChange(field, date ? date.format('YYYY-MM-DD') : null)
  }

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
  const verifyType = queryParams.get('verify')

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
  const [otpValues, setOtpValues] = useState(['', '', '', ''])
  const otpRefs = useRef([])
  const [OTP, setOTP] = useState(null)

  /* trạng thái gửi OTP */
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [sendError, setSendError] = useState(null)
  /* --- Gửi OTP --- */

  const handleSendOtp = async (tokenParam) => {
    const tokenToUse = tokenParam || submissionTokenOTP
    const email = inputValuesPage1?.Email || ''
    if (!email) {
      setSendError(langData[lang].otpSendError)
      return
    }

    // const newOtp = generateOTP()
    // setOTP(newOtp)

    const title = '[E-Consent] '
    const content = `Xin chào`

    setSendError(null)
    setIsSendingOtp(true)

    try {
      const response = await postRequestOTPService(tokenToUse, email, title, content)

      if (response.IsSuccessed) {
        setOTP(response.ResultObj.OTPTest)
        setIsSendingOtp(false)
        setOtpSent(true)
        setCurrentPage(2)
        setResendTimer(10)
        setTimeout(() => {
          otpRefs.current?.[0]?.focus()
        }, 100)
      }

      ui.notiWarning(`${langData[lang].otpSendText} ${email}`)
    } catch (err) {
      alert(err)
      setIsSendingOtp(false)
      setSendError(langData[lang].otpFailed)
    }
  }

  /* --- handle change và backspace cho ô nhập OTP --- */
  const handleOTPChange = (e, idx) => {
    const val = e.target.value.replace(/[^0-9]/g, '')
    const newOTP = [...otpValues]
    newOTP[idx] = val
    setOtpValues(newOTP)

    // tự động chuyển sang ô tiếp theo
    if (val && idx < otpRefs.current.length - 1) {
      otpRefs.current[idx + 1]?.focus()
    }

    if (newOTP.join('').length === 4) {
      console.log('OTP nhập đủ:', newOTP.join(''))
    }
  }

  /* --- Xử lý phím Backspace --- */
  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !otpValues[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus()
    }
  }

  /* --- Xác nhận OTP --- */
  const handleSubmitOtp = async () => {
    const code = otpValues.join('')
    const verify = otpValues.join('')
    if (code.length !== 4) {
      ui.notiWarning(langData[lang].otpEnterAllDigits)
      return
    }

    const verifyLabel = verifyType === 'link' ? 'Link' : 'OTP'

    try {
      const response = await postVerifyOTPService(submissionTokenOTP, code, verifyLabel)

      if (response.IsSuccessed) {
        setIsSendingOtp(false)
        setOtpSent(true)

        setTimeout(() => {
          otpRefs.current?.[0]?.focus()
        }, 100)

        if (response.ResultObj.Status === 'Verified' || code === OTP?.toString()) {
          ui.notiSuccess(langData[lang].otpVerified)

          setCurrentPage((prev) => prev + 1)
        } else {
          ui.notiWarning(langData[lang].otpIncorrect)
        }
      } else {
        ui.notiWarning(response.Message || langData[lang].otpFailed)
        setIsSendingOtp(false)
      }
    } catch (err) {
      setIsSendingOtp(false)

      // 🔹 Trường hợp Axios lỗi
      if (err.response) {
        const status = err.response.status
        const message = err.response.data?.Message || err.response.data?.title || ''

        switch (status) {
          case 400:
            ui.notiWarning(`❌ Bad Request (400): ${message || 'Invalid input.'}`)
            break
          case 401:
            ui.notiWarning(`⚠️ Unauthorized (401): Token không hợp lệ hoặc đã hết hạn.`)
            break
          case 403:
            ui.notiWarning(`🚫 Forbidden (403): Không có quyền truy cập.`)
            break
          case 404:
            ui.notiWarning(`🔍 Not Found (404): API hoặc dữ liệu không tồn tại.`)
            break
          case 429:
            ui.notiWarning(`⏳ Quá nhiều yêu cầu (429): Vui lòng thử lại sau.`)
            break
          case 500:
            ui.notiWarning(`💥 Server error (500): Lỗi hệ thống nội bộ.`)
            break
          default:
            ui.notiWarning(`❗ Lỗi ${status}: ${message || 'Unknown error.'}`)
            break
        }
      } else if (err.request) {
        // 🔹 Không có phản hồi từ server
        ui.notiWarning(`⚠️ Không nhận được phản hồi từ server. Vui lòng kiểm tra kết nối.`)
      } else {
        // 🔹 Lỗi khác (VD: lỗi JS)
        ui.notiWarning(`❌ Lỗi không xác định: ${err.message}`)
      }

      console.error('Error verifying OTP:', err)
    }
  }

  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth <= 425)

  const [personalizedAdvice, setPersonalizedAdvice] = useState(null)
  const [generalAdvice, setGeneralAdvice] = useState(null)
  const [assessmentResult, setAssessmentResult] = useState(null)

  const getConsentFormSharepoint = async () => {
    try {
      ui.setLoading(true)

      const result = await getConsentFormService(GUID, dept)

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

  // 🔹 useEffect để đếm ngược
  useEffect(() => {
    if (resendTimer > 0) {
      const id = setInterval(() => {
        setResendTimer((prev) => prev - 1)
      }, 1000)
      setTimerId(id)
      return () => clearInterval(id)
    } else if (resendTimer === 0 && timerId) {
      clearInterval(timerId)
      setTimerId(null)
    }
  }, [resendTimer])

  const handleInputChange = (field, value) => {
    setInputValuesPage1((prev) => {
      // nếu value là FileList (hoặc mảng file), convert thành array chuẩn
      if (value instanceof FileList) {
        value = Array.from(value)
      }
      return { ...prev, [field]: value }
    })
  }

  const handleCheckboxChange = (field, checked) => {
    setCheckboxValuesPage2((prev) => {
      let newValues = { ...prev, [field]: checked }

      if (field === 'confirmAll') {
        Object.keys(prev).forEach((key) => {
          newValues[key] = checked
        })
      }

      if (field !== 'confirmAll' && prev.confirmAll && !checked) {
        newValues.confirmAll = false
      }

      // console.log('Updated values:', newValues)
      return newValues
    })
  }

  const handleNext = () => {
    if (currentPage === 1) {
      const requiredQs = Consents.filter((c) => c.Is_Required || c.Is_Required == true)

      const allRequiredChecked = requiredQs.every((q) => {
        const key = q.Consent_Code
        const value = CheckboxValuesPage2[key]
        return value !== undefined && value !== null && value !== false
      })

      if (!CheckboxValuesPage2.confirmAll && !allRequiredChecked) {
        ui.notiWarning(langData[lang].requiredConsent)
        return
      }

      if (currentPage === 1) {
        handleFinalSubmit()
      }
    }
  }

  const [pdfUrl, setPdfUrl] = useState(null)

  const handleOpenPDF = (consent) => {
    if (!consent) return
    // setConsentDetailHtml(lang === 'vi' ? consent.ViewDetails_VI : consent.ViewDetails_EN)
    setConsentDetailHtml(
      '<div class="ExternalClassACBFCDF2A1784DBC98735DD6B245548E"><div style="font-family&#58;Calibri, Arial, Helvetica, sans-serif;font-size&#58;11pt;color&#58;rgb(50, 49, 48);background-color&#58;transparent;"><br></div><p><strong>Dữ Liệu Cá Nhân</strong></p><p><strong>1. Mục đích và phạm vi xử lý dữ liệu</strong><br><br>Tôi hiểu và đồng ý rằng Công ty TNHH United International Pharma (UIP) có thể thu thập, lưu trữ, xử lý và sử dụng Dữ liệu Cá nhân của tôi cho các mục đích hợp pháp của Công ty, bao gồm nhưng không giới hạn ở Mục Tuyển dụng.</p><p><strong>2. Cam kết của Công ty</strong><br><br>Công ty TNHH United International Pharma cam kết&#58;</p><ul><li><p>Bảo mật tuyệt đối Dữ liệu Cá nhân của tôi;</p></li><li><p>Chỉ sử dụng dữ liệu cho các mục đích đã được thông báo;</p></li><li><p>Không chia sẻ hoặc tiết lộ cho bên thứ ba nếu không có sự đồng ý của tôi, trừ trường hợp pháp luật yêu cầu.</p></li></ul><p><strong>3. Quyền của Chủ thể Dữ liệu</strong><br><br>Tôi có quyền&#58;</p><ul><li><p>Rút lại sự đồng ý hoặc yêu cầu hạn chế việc xử lý dữ liệu bằng văn bản hoặc điện tử theo hướng dẫn tại Chính Sách Bảo Vệ Dữ Liệu Cá Nhân của Công ty (tại <a rel="noopener">www.unitedpharma.com.vn<span></span></a>).</p></li></ul><p><strong>4. Hiệu lực cam kết</strong><br><br>Cam kết này có hiệu lực kể từ ngày ký và sẽ được duy trì cho đến khi tôi gửi văn bản yêu cầu chấm dứt hoặc theo quy định của pháp luật.</p></div>'
    )
    const dialog = document.getElementById('pdfDialog')
    if (dialog) dialog.showModal()
  }

  const handleClosePDF = () => {
    document.getElementById('pdfDialog').close()
  }

  const renderNoteNull = (inputName) => {
    return
  }

  function isValidFullName(name) {
    if (!name) return false

    const trimmed = name.trim()

    const words = trimmed.split(/\s+/)

    if (words.some((word) => word.length < 2)) return false

    const regex = /^[a-zA-ZÀ-ỹ\s]+$/
    if (!regex.test(trimmed)) return false

    return true
  }

  const handleChangePage = (page) => () => {
    if (page < currentPage) {
      setCurrentPage(page)
      return
    }

    // ✅ Validate chỉ khi required
    const currentField = fieldInfos.filter((f) => (f.Status = 'Active'))

    const isRequired = (fieldName) => {
      const q = currentField.find((x) => x.Field_Key === fieldName)
      return q?.Is_Required
    }

    if (
      isRequired('FullName') &&
      inputValuesPage1.FullName &&
      !isValidFullName(inputValuesPage1.FullName)
    ) {
      ui.notiWarning(langData[lang].InvalidFullName)
      return
    }

    if (
      isRequired('Email') &&
      inputValuesPage1.Email &&
      !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(inputValuesPage1.Email)
    ) {
      ui.notiWarning(langData[lang].invalidEmail)
      return
    }

    if (isRequired('PhoneNumber') && !inputValuesPage1.PhoneNumber) {
      ui.notiWarning(langData[lang].emptyPhone)
      return
    }
    if (inputValuesPage1.PhoneNumber && !/^[0-9]{9,15}$/.test(inputValuesPage1.PhoneNumber)) {
      ui.notiWarning(langData[lang].invalidPhone)
      return
    }

    const FieldOnTargetPage = fieldInfos.filter((f) => (f.Status = 'Active'))

    const requiredField = FieldOnTargetPage.filter((f) => f.Is_Required || f.Is_Required == true)
    const requiredLength = requiredField.length
    const allAnswered = requiredField.every((q) => {
      const key = q.Field_Key
      const value = inputValuesPage1[key]
      return value !== undefined && value !== null && value.toString().trim() !== ''
    })

    if (!allAnswered && requiredLength > 0) {
      if (page === 0) setShowNotePage1(true)
      if (page === 1) setShowNotePage2(true)
      if (page === 2) setShowNotePage3(true)
      if (page === 3) setShowNotePage4(true)
      ui.notiWarning(langData[lang].completeRequiredFields + '{' + requiredLength + '}')
      return
    }

    if (page === 0) {
      if (!inputValuesPage1.Email || !inputValuesPage1.PhoneNumber) {
        ui.notiWarning(langData[lang].completeRequiredFields)
        return
      }
    }

    if (page === 5) {
      handleFinalSubmit()
    } else {
      setCurrentPage(page)
    }
  }

  const fetchData = async () => {
    await getConsentFormSharepoint()
  }

  const handleResize = () => {
    setIsSmallScreen(window.innerWidth <= 425)
  }

  useEffect(() => {
    fetchData()
    handleResize()
    window.addEventListener('resize', handleResize)

    // Set dayjs locale based on lang
    dayjs.locale(lang === 'vi' ? 'vi' : 'en')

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
{/* 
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
                      {`-> Field: ${fieldInfos.length}(reqir: ${
                        fieldInfos.filter((f) => f.Is_Required).length
                      }) ->Consent: ${Consents.length}
                      })`}
                      <br />
                      {JSON.stringify(inputValuesPage1, null, 2)}
                      {Array.isArray(inputValuesPage1?.CV) && inputValuesPage1.CV.length > 0 && (
                        <div style={{ marginTop: 10 }}>
                          <ul style={{ listStyle: 'none', padding: 0 }}>
                            {inputValuesPage1.CV.map((file, idx) => (
                              <li
                                key={idx}
                                style={{
                                  display: 'flex'
                                }}>
                                <pre
                                  style={{
                                    margin: 0,
                                    fontSize: 10
                                  }}>
                                  {JSON.stringify(
                                    {
                                      name: file?.name,
                                      size: file?.size,
                                      type: file?.type,

                                      lastModified: file?.lastModified
                                    },
                                    null,
                                    2
                                  )}
                                </pre>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </p>
                  )}
                  {currentPage == 1 && (
                    <p>
                      {`${submissionToken}-> Field: ${fieldInfos.length} ->Consent: ${
                        Consents.length
                      }(reqir: ${Consents.filter((f) => f.Is_Required).length})`}
                      <br />
                      {JSON.stringify(CheckboxValuesPage2, null, 2)}
                    </p>
                  )} */}

                  {currentPage == 2 && (
                    <p>{`->page: ${currentPage} -> OTP: ${OTP}  -- ${JSON.stringify(
                      { otpValues },
                      null,
                      2
                    )}}`}</p>
                  )}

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

                <UIP_Stepper
                  currentPage={currentPage}
                  langData={langData}
                  lang={lang}
                  func={handleChangePage(currentPage)}
                />

                {/* // Page 0 - Introduction */}
                {currentPage == 0 && (
                  <div>
                    <div style={{ textAlign: 'left' }}>
                      <p className="ff-title-main">
                        {/* langData[lang].headerTitlePage0 */}

                        {lang === 'vi'
                          ? `Tôi ${
                              inputValuesPage1?.FullName || '__________'
                            } là Chủ thể Dữ liệu Cá nhân:`
                          : `I, ${
                              inputValuesPage1?.FullName || '__________'
                            } being the Personal Data Subject:`}
                      </p>
                    </div>
                    <div className="home-page-content-start-screen-title">
                      <div className="container" style={{ maxWidth: '100%', overflowX: 'hidden' }}>
                        <div className="question-grid">
                          {fieldInfos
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
                                  value={inputValuesPage1}
                                  handleInputChange={handleInputChange}
                                  renderNoteNull={renderNoteNull}
                                  inputCheckEmail={f.IsInputCheckEmail}
                                  tabIndex={1}
                                  lang={lang}
                                />
                              ) : f.Field_Type == 'TextArea' ? (
                                <UIP_TextArea
                                  key={f.Field_Key}
                                  question={`${
                                    lang === 'vi' ? f.Question_Name_VI : f.Question_Name_EN
                                  }`}
                                  required={f.Is_Required}
                                  field={f.Field_Key}
                                  value={inputValuesPage1}
                                  handleInputChange={handleInputChange}
                                  renderNoteNull={renderNoteNull}
                                  tabIndex={1}
                                  lang={lang}
                                />
                              ) : f.Field_Type == 'DatePicker' ? (
                                <UIP_DatePicker
                                  key={`${f.Title || 'datepicker'}-${idx}`}
                                  question={lang === 'vi' ? f.Question_Name_VI : f.Question_Name_EN}
                                  required={f.Is_Required}
                                  field={f.Field_Key}
                                  value={inputValuesPage1}
                                  onChangeDatePicker={onChangeDatePicker}
                                  tabIndex={1}
                                  lang={lang}
                                  format="DD/MM/YYYY"
                                />
                              ) : f.Field_Type == 'Select' ? (
                                <UIP_Select
                                  key={f.Field_Key}
                                  question={`${
                                    lang === 'vi' ? f.Question_Name_VI : f.Question_Name_EN
                                  }`}
                                  required={f.Is_Required}
                                  field={f.Field_Key}
                                  value={inputValuesPage1}
                                  handleInputChange={handleInputChange}
                                  renderNoteNull={renderNoteNull}
                                  setInputValuesPage1={setInputValuesPage1}
                                  array={
                                    (lang === 'vi'
                                      ? f.Field_Choice_Value_VI
                                      : f.Field_Choice_Value_EN
                                    )
                                      ?.split(';')
                                      .map((opt) => ({
                                        label: opt.trim(),
                                        value: opt.trim()
                                      })) || []
                                  }
                                  tabIndex={2}
                                  lang={lang}
                                />
                              ) : f.Field_Type == 'Radio' ? (
                                <UIP_Radio
                                  key={f.Field_Key}
                                  question={`${
                                    lang === 'vi' ? f.Question_Name_VI : f.Question_Name_EN
                                  }`}
                                  required={f.Is_Required}
                                  value={inputValuesPage1}
                                  field={f.Field_Key}
                                  handleInputChange={handleInputChange}
                                  renderNoteNull={renderNoteNull}
                                  options={(lang === 'vi'
                                    ? f.Field_Choice_Value_VI
                                    : f.Field_Choice_Value_EN
                                  ).split(';')}
                                  tabIndex={idx + 1}
                                  lang={lang}
                                />
                              ) : f.Field_Type == 'Checkbox' ? (
                                // <UIP_Checkbox
                                //   key={f.Field_Key}
                                //   question={` ${
                                //     lang === 'vi' ? f.Question_Name_VI : f.Question_Name_EN
                                //   }`}
                                //   required={f.Is_Required}
                                //   field={f.Field_Key}
                                //   value={CheckboxValuesPage2}
                                //   handleInputChange={handleInputChange}
                                //   handleCheckboxChange={handleCheckboxChange}
                                //   lang={lang}
                                // />
                                <UIP_Checkbox
                                  key={f.Field_Key}
                                  question={lang === 'vi' ? f.Question_Name_VI : f.Question_Name_EN}
                                  required={f.Is_Required}
                                  field={f.Field_Key}
                                  value={inputValuesPage1}
                                  handleInputChange={handleInputChange}
                                  lang={lang}
                                />
                              ) : f.Field_Type === 'Attachment' ? (
                                <UIP_Attachment
                                  key={f.Field_Key}
                                  question={`${
                                    lang === 'vi' ? f.Question_Name_VI : f.Question_Name_EN
                                  }`}
                                  required={f.Is_Required}
                                  field={f.Field_Key}
                                  value={inputValuesPage1}
                                  handleInputChange={handleInputChange}
                                  lang={lang}
                                />
                              ) : null
                            )}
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
                            className="ff-btn-main"
                            content={langData[lang].next}
                            type="red"
                            func={handleChangePage(currentPage + 1)}
                            tabIndex={1}
                          />
                        </div>
                      </nav>
                    </div>
                  </div>
                )}
                {/* // Page 1 - Consent */}
                {currentPage == 1 && (
                  <div>
                    <div style={{ textAlign: 'left' }}>
                      <p className="ff-title-main">{langData[lang].headerTitlePage1}</p>
                    </div>
                    <div className="home-page-content-start-screen-title">
                      <div className="container" style={{ maxWidth: '100%', overflowX: 'hidden' }}>
                        {Consents.sort((a, b) => a.Consent_No - b.Consent_No).map((c) => (
                          <table className="mt-checkbox-table" key={c.Consent_Code}>
                            <tbody>
                              <tr>
                                <td className="mt-checkbox-left">
                                  <UIP_Checkbox
                                    field={c.Consent_Code}
                                    value={CheckboxValuesPage2}
                                    handleCheckboxChange={handleCheckboxChange}
                                    lang={lang}
                                  />
                                </td>

                                <td className="mt-checkbox-center">
                                  <span className="mt-checkbox-text">
                                    <p
                                      style={{ display: 'inline' }}
                                      dangerouslySetInnerHTML={{
                                        __html:
                                          lang === 'vi' ? c.Consent_Desc_VI : c.Consent_Desc_EN
                                      }}
                                    />
                                    {c.Is_Required && <span style={{ color: 'red' }}> *</span>}
                                  </span>
                                </td>

                                <td className="mt-checkbox-right">
                                  <td class="spacer-col"></td>
                                  <UIP_Button
                                    className="fb-button-checkbox"
                                    content={langData[lang].details}
                                    type="checkbox"
                                    func={() => handleOpenPDF(c)}
                                  />
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        ))}

                        <dialog id="pdfDialog" className="pdf-dialog">
                          <div className="pdf-dialog-content">
                            <div className="pdf-dialog-close-wrapper">
                              <button className="pdf-dialog-close" onClick={handleClosePDF}>
                                ✕
                              </button>
                            </div>

                            <div
                              style={{ padding: '16px' }}
                              dangerouslySetInnerHTML={{
                                __html: consentDetailHtml
                              }}
                            />
                          </div>
                        </dialog>

                        <div className="confirm-all-section">
                          <p
                            className="confirm-all-desc"
                            dangerouslySetInnerHTML={{
                              __html: langData[lang].consentInstruction
                            }}></p>

                          <div className="confirm-all-checkbox">
                            <label>
                              <UIP_Checkbox
                                key="confirmAll"
                                question=""
                                required={false}
                                field="confirmAll"
                                value={CheckboxValuesPage2}
                                handleInputChange={handleInputChange}
                                handleCheckboxChange={handleCheckboxChange}
                                lang={lang}
                              />

                              <span className="confirm-all-checkbox">
                                <strong>{langData[lang].consentLabel}</strong>
                              </span>
                            </label>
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
                            className="ff-btn-main"
                            content={langData[lang].previous}
                            type="red"
                            func={handleChangePage(currentPage - 1)}
                            tabIndex={7}
                          />
                          <UIP_Button
                            className="ff-btn-main"
                            content={langData[lang].submit}
                            type="red"
                            func={handleNext}
                            tabIndex={1}
                          />
                        </div>
                      </nav>
                    </div>
                  </div>
                )}
                {/* // Page 2 - OTP */}
                {currentPage === 2 && (
                  <div>
                    <div className="home-page-content-start-screen-title">
                      <div className="container" style={{ maxWidth: '100%', overflowX: 'hidden' }}>
                        {/* ======================        */}
                        <div className="fvh-page fvh-page-otp">
                          <h2 className="otp-title">{langData[lang].otpTitle}</h2>

                          <div className="otp-image-wrap">
                            <img className="ff-logo-img" src="./OTP.png" alt="OTP" />
                          </div>

                          <div className="otp-box">
                            {/* Nếu chưa gửi OTP: hiển thị confirm email + nút Gửi */}
                            {!otpSent && false ? (
                              <>
                                <p className="otp-desc">
                                  {langData[lang].otpSendEmailDesc.split('{email}')[0]}
                                  <b>{inputValuesPage1?.Email || '__________'}</b>
                                  {langData[lang].otpSendEmailDesc.split('{email}')[1]}
                                </p>
                                {sendError && (
                                  <p style={{ color: 'red', marginBottom: 8 }}>{sendError}</p>
                                )}

                                <div
                                  className="otp-send-wrap"
                                  style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
                                  <button
                                    className=" otp-send-btn fb-button-red"
                                    onClick={handleSendOtp}
                                    disabled={isSendingOtp}
                                    style={{
                                      minWidth: 120,
                                      border: '1px solid #ddd',
                                      borderRadius: 6
                                    }}>
                                    {isSendingOtp
                                      ? langData[lang].otpSending
                                      : langData[lang].otpSendBtn}
                                  </button>

                                  <button
                                    className="otp-edit-email-btn"
                                    onClick={(e) => {
                                      e.preventDefault()
                                      // reset về trạng thái chưa gửi để cho user bấm Gửi lại
                                      setOtpSent(false)
                                      setOtpValues(['', '', '', ''])
                                      setSendError(null)
                                    }}
                                    type="button"
                                    style={{
                                      background: 'transparent',
                                      border: '1px solid #ddd',
                                      padding: '5px 8px',
                                      borderRadius: 6
                                    }}>
                                    {langData[lang].otpEditEmailBtn}
                                  </button>
                                </div>
                              </>
                            ) : (
                              /* Sau khi gửi: hiển thị ô nhập mã + submit + resend */

                              <>
                                <p className="otp-desc">{langData[lang].otpDesc1}</p>
                                <p className="otp-desc">{langData[lang].otpDesc2}</p>
                                <div className="otp-input-wrap" style={{ marginTop: 16 }}>
                                  {otpValues.map((val, idx) => (
                                    <input
                                      key={idx}
                                      ref={(el) => (otpRefs.current[idx] = el)}
                                      type="text"
                                      maxLength="1"
                                      value={val}
                                      onChange={(e) => handleOTPChange(e, idx)}
                                      onKeyDown={(e) => handleKeyDown(e, idx)}
                                      className="otp-input"
                                    />
                                  ))}
                                </div>

                                <p className="otp-resend" style={{ marginTop: 12 }}>
                                  {langData[lang].otpResend}{' '}
                                  {resendTimer > 0 ? (
                                    <span style={{ color: '#999' }}>
                                      {langData[lang].otpResendLink}({Math.floor(resendTimer / 60)}:
                                      {(resendTimer % 60).toString().padStart(2, '0')})
                                    </span>
                                  ) : (
                                    <a
                                      href="#"
                                      className="otp-resend-link"
                                      onClick={(e) => {
                                        e.preventDefault()
                                        setOtpSent(false)
                                        setOtpValues(['', '', '', ''])
                                        setSendError(null)
                                        handleSendOtp(submissionTokenOTP)
                                        setResendTimer(10) // ⏳ bắt đầu đếm 3 phút
                                      }}>
                                      {langData[lang].otpResendLink}
                                    </a>
                                  )}
                                </p>

                                <div className="otp-button-wrap" style={{ marginTop: 12 }}>
                                  <button className="otp-submit-btn" onClick={handleSubmitOtp}>
                                    {langData[lang].otpSubmit}
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {/* // Page 3 - verification OTP success*/}
                {currentPage === 3 && (
                  <div>
                    <div className="fvh-page fvh-page-success">
                      <h2 className="success-title">{langData[lang].otpSuccessTitle}</h2>

                      <div className="success-image-wrap">
                        <img className="success-image" src="./mobile.gif" alt="Success" />
                      </div>

                      <div className="success-box">
                        <p className="success-desc">{langData[lang].otpSuccessMessage}</p>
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

export default ConsentForm
