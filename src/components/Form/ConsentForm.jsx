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
let globalOtpToken = null

import {
  getStatusOTPService,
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
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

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
  const submissionTokenLink = queryParams.get('submissiontoken')
  const tokenParam = ''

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

    const title = ''
    const content = ''

    setSendError(null)
    setIsSendingOtp(true)

    try {
      const responseStatus = await getStatusOTPService(tokenToUse)
      // ❌ Không có response
      if (!responseStatus) {
        ui.notiWarning('No response from server')
        return
      }

      const status = responseStatus?.ResultObj?.StatusFormSubmission

      // 🎯 Đã verify
      if (status === 'Verified') {
        ui.notiSuccess(langData[lang].otpVerified)
        setCurrentPage((prev) => prev + 1)
        return
      }

      // ❌ Token hết hạn hoặc không hợp lệ
      if (status == null) {
        ui.notiWarning(
          lang === 'vi' ? 'Mã OTP đã hết hạn hoặc không hợp lệ.' : 'OTP has expired or is invalid.'
        )
        return
      }

      const response = await postRequestOTPService(tokenToUse, email, title, content)

      if (response.IsSuccessed) {
        // setOTP(response.ResultObj.OTPTest)
        setIsSendingOtp(false)
        setOtpSent(true)
        setCurrentPage(2)
        setResendTimer(60)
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
  }

  /* --- Xử lý phím Backspace --- */
  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !otpValues[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus()
    }
  }

  /* --- Xác nhận OTP --- */
  const handleSubmitOtp = async () => {
    //const code = verifyType == 'link' ? queryParams.get('otp') : otpValues.join('')
    const code = otpValues.join('')
    try {
      if (
        (currentPageRef.current == 2 && localStorage.getItem('submissionToken')) ||
        verifyType == 'link'
      ) {
        const responseStatus = await getStatusOTPService(
          verifyType == 'link' ? submissionTokenLink : localStorage.getItem('submissionToken')
        )
        // ❌ Không có response
        if (!responseStatus) {
          ui.notiWarning('No response from server')
          return
        }

        const status = responseStatus?.ResultObj?.StatusFormSubmission

        // 🎯 Đã verify
        if (status === 'Verified') {
          ui.notiSuccess(langData[lang].otpVerified)
          setCurrentPage((prev) => prev + 1)
          return
        }

        // ❌ Token hết hạn hoặc không hợp lệ
        if (status == null) {
          ui.notiWarning(
            lang === 'vi'
              ? 'Mã OTP đã hết hạn hoặc không hợp lệ.'
              : 'OTP has expired or is invalid.'
          )
          return
        }
      }
      if (code.length !== 4 && verifyType != 'link') {
        ui.notiWarning(langData[lang].otpEnterAllDigits)
        return
      }

      const verifyLabel = verifyType == 'link' ? 'Link' : 'OTP'

      const response = await postVerifyOTPService(
        verifyType == 'link' ? submissionTokenLink : submissionTokenOTP,
        code,
        verifyLabel
      )

      if (response.IsSuccessed) {
        setIsSendingOtp(false)
        setOtpSent(true)

        setTimeout(() => {
          otpRefs.current?.[0]?.focus()
        }, 100)
        ui.notiSuccess(langData[lang].otpVerified)

        setCurrentPage((prev) => prev + 1)
      } else {
        ui.notiWarning(langData[lang].otpIncorrect)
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
            navigate('/404')
            break
          case 429:
            ui.notiWarning(`⏳ Quá nhiều yêu cầu (429): Vui lòng thử lại sau.`)
            break
          case 500:
            ui.notiWarning(`💥 Server error (500): Lỗi hệ thống nội bộ.`)
            navigate('/error')
            break
          default:
            ui.notiWarning(`❗ Lỗi ${status}: ${message || 'Unknown error.'}`)
            navigate('/error')
            break
        }
      } else if (err.request) {
        // 🔹 Không có phản hồi từ server
        ui.notiWarning(`⚠️ Không nhận được phản hồi từ server. Vui lòng kiểm tra kết nối.`)
      } else {
        // 🔹 Lỗi khác (VD: lỗi JS)
        ui.notiWarning(`❌ Lỗi không xác định: ${err.message}`)
        navigate('/error')
      }

      console.error('Error verifying OTP:', err)
    }
  }

  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth <= 425)

  const getConsentFormSharepoint = async () => {
    try {
      ui.setLoading(true)
      setLoading(true)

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
            navigate('/error')
            break
        }
      } else if (err.request) {
        ui.notiWarning('⚠️ Không nhận được phản hồi từ máy chủ. Kiểm tra kết nối mạng.')
      } else {
        ui.notiWarning(`❌ Lỗi không xác định: ${err.message}`)
        //  navigate('/error')
      }

      console.error('Error fetching form:', err)
    } finally {
      setLoading(false)
      ui.setLoading(false)
    }
  }

  const [inputValuesPage1, setInputValuesPage1] = useState(() =>
    Object.fromEntries(fieldInfos.map((f) => [`${f.Field_Key}`, '']))
  )
  const [CheckboxValuesPage2, setCheckboxValuesPage2] = useState({ confirmAll: false })
  const generateUUID = () =>
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0
      const v = c === 'x' ? r : (r & 0x3) | 0x8
      return v.toString(16)
    })

  const handleFinalSubmit = async () => {
    setLoading(true)
    try {
      localStorage.setItem('submissionToken', '')
      // 🔹 1. Tạo GUID duy nhất cho submission
      const mappedForm = {
        ...formInfo,
        Client_GUID: generateUUID(),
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
      const attachmentFields = fieldInfos.filter((f) => f.Field_Type === 'Attachment')

      const filesToUpload = attachmentFields.flatMap((f) => {
        return inputValuesPage1?.[f.Field_Key] || []
      })

      console.log('📎 Files to upload:', filesToUpload)

      // 🔹 6. Gọi API submit
      const response = await submitResultsService(payload, filesToUpload)

      if (response?.IsSuccessed) {
        const newToken = response.ResultObj.SubmissionToken
        setSubmissionTokenOTP(newToken)
        localStorage.setItem('submissionToken', newToken)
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
            navigate('/error')
            break
          default:
            ui.notiWarning(`❗ Error ${status}: ${message || 'Unknown error occurred.'}`)
            navigate('/error')
            break
        }
      } else if (error.request) {
        ui.notiWarning('⚠️ No response from server. Please check your network connection.')
      } else {
        ui.notiWarning(`❌ Unexpected Error: ${error.message}`)
      }
    } finally {
      setLoading(false)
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

      // 1️⃣ Nếu nhấn vào confirmAll -> set tất cả
      if (field === 'confirmAll') {
        Object.keys(prev).forEach((key) => {
          newValues[key] = checked
        })
        return newValues
      }

      // 2️⃣ Nếu bỏ tick 1 item -> confirmAll phải OFF
      if (!checked) {
        newValues.confirmAll = false
        return newValues
      }

      // 3️⃣ Nếu tick 1 item -> kiểm tra xem tất cả đều tick chưa
      const allChecked = Object.keys(newValues)
        .filter((key) => key !== 'confirmAll')
        .every((key) => newValues[key] === true)

      if (allChecked) {
        newValues.confirmAll = true
      }

      return newValues
    })
  }

const handleNext = () => {
  if (currentPage !== 1) return

  if (!Consents || Consents.length === 0) {
    ui.notiWarning('Consent is loading...')
    return
  }

  const requiredQs = Consents.filter(c => c.Is_Required === true)

  const allRequiredChecked = requiredQs.every(q => {
    return CheckboxValuesPage2[q.Consent_Code] === true
  })

  const confirmAllChecked = CheckboxValuesPage2.confirmAll === true

  if (!confirmAllChecked) {
    ui.notiWarning(langData?.[lang]?.requiredConsent || 'Please accept required consents')
    return
  }

  // PASS VALIDATION
  handleFinalSubmit()
}


  const handleOpenPDF = (consent) => {
    if (!consent) return
    // setConsentDetailHtml(lang === 'vi' ? consent.ViewDetails_VI : consent.ViewDetails_EN)
    setConsentDetailHtml(consent)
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

    // Yêu cầu phải có ít nhất 2 từ
    if (words.length < 2) return false

    // Chỉ cho chữ cái + dấu + khoảng trắng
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
    const currentField = fieldInfos.filter((f) => f.Status === 'Active')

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
    if (inputValuesPage1.PhoneNumber && !/^[0-9]{9,11}$/.test(inputValuesPage1.PhoneNumber)) {
      ui.notiWarning(langData[lang].invalidPhone)
      return
    }

    const FieldOnTargetPage = fieldInfos.filter((f) => f.Status === 'Active')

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
    if (!allAnswered) {
      const msg = langData?.[lang]?.completeRequiredFields
      ui.notiWarning(`${msg} (${requiredFields.length})`)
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

  const checkVerifyStatus = async () => {
    try {
      const response = await getStatusOTPService(
        verifyType == 'link' ? submissionTokenLink : localStorage.getItem('submissionToken')
      )
      // ❌ Không có response
      if (!response) {
        ui.notiWarning('No response from server')
        return
      }

      const status = response?.ResultObj?.StatusFormSubmission

      // 🎯 Đã verify
      if (status === 'Verified') {
        ui.notiSuccess(langData[lang].otpVerified)
        setCurrentPage((prev) => prev + 1)
        return
      }

      // ❌ Token hết hạn hoặc không hợp lệ
      if (status == null) {
        ui.notiWarning(
          lang === 'vi' ? 'Mã OTP đã hết hạn hoặc không hợp lệ.' : 'OTP has expired or is invalid.'
        )
        return
      }
    } catch (err) {
      console.log(err)

      // Lấy code
      const code = err?.response?.status

      switch (code) {
        case 400:
          ui.notiWarning(lang === 'vi' ? 'Yêu cầu không hợp lệ.' : 'Invalid request.')
          break

        case 404:
          ui.notiWarning(lang === 'vi' ? 'Không tìm thấy yêu cầu OTP.' : 'OTP request not found.')
          break

        default:
          ui.notiWarning(lang === 'vi' ? 'Lỗi không xác định.' : 'Unexpected error.')
          break
      }
    }
  }
  const currentPageRef = useRef(currentPage)
  useEffect(() => {
    currentPageRef.current = currentPage
  }, [currentPage])
  /*
  useEffect(() => {
    // ⭐ GỌI AUTO NẾU verifyType === 'link'

    if (verifyType == 'link') {
      setCurrentPage(2)
      handleSubmitOtp()
    } else {
      if (GUID && dept) {
        fetchData()
      } else {
        ui.notiWarning('⚠️ Missing GUID or Department in URL parameters.')
        navigate('/404')
      }
    }

    handleResize()

    window.addEventListener('resize', handleResize)

    // Set dayjs locale based on lang
    dayjs.locale(lang === 'vi' ? 'vi' : 'en')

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

  useEffect(() => {
    const handleFocus = () => {
      if (
        currentPageRef.current == 2 &&
        localStorage.getItem('submissionToken') &&
        verifyType != 'link'
      ) {
        checkVerifyStatus()
      }
    }

    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [])

*/

  useEffect(() => {
    const handleFocus = () => {
      if (
        currentPageRef.current === 2 &&
        localStorage.getItem('submissionToken') &&
        verifyType !== 'link'
      ) {
        checkVerifyStatus()
      }
    }

    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [])

  const waitForHuman = () =>
    new Promise((resolve) => {
      if (sessionStorage.getItem('human') === '1') {
        resolve()
        return
      }

      const markHuman = () => {
        sessionStorage.setItem('human', '1')
        cleanup()
        resolve()
      }

      const cleanup = () => {
        window.removeEventListener('pointerdown', markHuman)
        window.removeEventListener('keydown', markHuman)
        window.removeEventListener('focus', markHuman)
      }

      window.addEventListener('pointerdown', markHuman, { once: true })
      window.addEventListener('keydown', markHuman, { once: true })
      window.addEventListener('focus', markHuman, { once: true })
    })

  useEffect(() => {
    // ⭐ KHÔNG verify ngay khi link được mở
    if (verifyType === 'link') {
      setCurrentPage(2)
      checkVerifyStatus()
    } else {
      if (GUID && dept) {
        fetchData()
      } else {
        ui.notiWarning('⚠️ Missing GUID or Department in URL parameters.')
        navigate('/404')
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)

    dayjs.locale(lang === 'vi' ? 'vi' : 'en')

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

  useEffect(() => {
    currentPageRef.current = currentPage
  }, [currentPage])

  // 🔹 Lấy OTP từ URL nếu verifyType là 'link'
  const otpFromQuery = queryParams.get('otp')

  useEffect(() => {
    if (verifyType !== 'link') return
    if (!otpFromQuery || otpFromQuery.length !== 4) return

    setOtpValues(otpFromQuery.split(''))
  }, [verifyType, otpFromQuery])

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

                <UIP_Stepper currentPage={currentPage} langData={langData} lang={lang} />
                {loading && (
                  <div className="local-loading">
                    <div className="spinner"></div>
                  </div>
                )}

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
                          : `I ${
                              inputValuesPage1?.FullName || '__________'
                            } being the Personal Data Subject:`}
                      </p>
                    </div>
                    <div className="home-page-content-start-screen-title">
                      <div
                        className="container"
                        style={{ maxWidth: '100%', overflowX: 'hidden', minHeight: '300px' }}>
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
                      <p className="ff-title-main">
                      
                        {lang === 'vi'
                          ? `Tôi (Chủ thể dữ liệu) xác nhận rằng, tôi đã đọc, hiểu rõ và tự nguyện đồng ý:`
                          : `I (Personal Data Subject) hereby confirm that I have read, understood, and voluntarily agree to the following:`}
                      </p>
                    </div>
                    {/* <div style={{ textAlign: 'left' }}>
                      <p className="ff-title-main">{langData[lang].headerTitlePage1}</p>
                      
                    </div> */}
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
                                    <div
                                      style={{ display: 'inline' }}
                                      dangerouslySetInnerHTML={{
                                        __html: (lang === 'vi'
                                          ? c.Consent_Name_VI
                                          : c.Consent_Name_EN
                                        ).replace(/class="/g, 'className="')
                                      }}
                                    />

                                    {/* {c.Is_Required && <span style={{ color: 'red' }}> *</span>} */}
                                  </span>
                                </td>

                                <td className="mt-checkbox-right">
                                  <span className="spacer-col"></span>
                                  <UIP_Button
                                    className="fb-button-checkbox"
                                    content={langData[lang].details}
                                    type="checkbox"
                                    func={() =>
                                      handleOpenPDF(
                                        lang === 'vi' ? c.Consent_Desc_VI : c.Consent_Desc_EN
                                      )
                                    }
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

                            <div className="pdf-dialog-scroll">
                              <div
                                style={{ padding: '16px' }}
                                dangerouslySetInnerHTML={{
                                  __html: consentDetailHtml
                                }}
                              />
                            </div>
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
                            display: 'flex',
                            justifyContent: 'flex-end', // cả 2 nút sang phải
                            padding: '0 10px',
                            marginTop: '20px',
                            marginBottom: '0px',
                            gap: '15px' // khoảng cách giữa 2 nút
                          }}>
                          {/* Previous bên trái (trong 2 nút) */}
                          <UIP_Button
                            className="ff-btn-main"
                            content={langData[lang].previous}
                            func={handleChangePage(currentPage - 1)}
                            type=""
                            tabIndex={7}
                            style={{
                              minWidth: '120px',
                              whiteSpace: 'nowrap',
                              backgroundColor: '#d3d3d3', // xám nhạt
                              color: '#000' // chữ màu đen cho nổi bật
                            }}
                          />

                          {/* Submit bên phải */}
                          <UIP_Button
                            className="ff-btn-main"
                            content={langData[lang].submit}
                            type="red"
                            func={handleNext}
                            tabIndex={1}
                            style={{
                              minWidth: '120px',
                              whiteSpace: 'nowrap'
                            }}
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
                                        setResendTimer(60) // ⏳ bắt đầu đếm 3 phút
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
