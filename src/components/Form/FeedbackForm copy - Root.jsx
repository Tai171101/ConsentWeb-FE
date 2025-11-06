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
import {
  getItemsPublicService,
  getQuestionsService,
  submitResultsService
} from '../../common/services'
import lists from '../../common/lists'

import eng_flag from '../../../public/eng_flag.png'
import vi_flag from '../../../public/vi_flag.png'
import langData from '../../lang/langData'
import UIP_Radio from '../Layout/UIP_Radio'
import AssessmentResults from './AssessmentResults'
import { random, set } from 'lodash'

const ConsentForm = () => {
  //VARIABLE--------------------------
  const [searchParams, setSearchParams] = useSearchParams()
  const urlLang = searchParams.get('lang')
  const localLang = localStorage.getItem('lang')
  const initialLang = urlLang || localLang || 'en'
  const [lang, setLang] = useState(initialLang)
  const ui = useUI()

  const [isModalOpen, setIsModalOpen] = useState(false)

  const [isModalOpenResubmit, setIsModalOpenResubmit] = useState(false)

  const [showNotePage1, setShowNotePage1] = useState(false)
  const [showNotePage2, setShowNotePage2] = useState(false)
  const [showNotePage3, setShowNotePage3] = useState(false)
  const [showNotePage4, setShowNotePage4] = useState(false)

  const [questions, setQuestions] = useState([])
  const [submissionToken, setSubmissionToken] = useState(null)

  const onChangeDatePicker = (date) => {
    handleInputChange('manufacturingDateInput', date ? date.format('YYYY-MM-DD') : null)
  }

  const [inputValuesPage1, setInputValuesPage1] = useState(() =>
    Object.fromEntries(questions.map((q) => [`${q.Field_Key}`, '']))
  )
  const [CheckboxValuesPage2, setCheckboxValuesPage2] = useState({ confirmAll: false })

  const [formInfo, setFormInfo] = useState(null)
  const [formFields, setFormFields] = useState([])
  const [fieldInfos, setFieldInfos] = useState([])
  const [formConsents, setFormConsents] = useState([])
  const [Consents, setConsents] = useState([])
  const location = useLocation()

  // 🧩 Lấy GUID từ URL (?GUID=....)
  const queryParams = new URLSearchParams(location.search)
  const GUID = queryParams.get('GUID')

  useEffect(() => {
    if (GUID) fetchAllData(GUID)
  }, [GUID])

  const API_BASE = 'http://localhost:5150/api/v1/Sharepoints/public'

  // 🔹 Hàm 1: Lấy ECW-Forms theo GUID
  const getFormsByGUID = async (guid) => {
    const url = `_api/web/lists/getbytitle('ECW-Forms')/items?$select=*,Department_Id/Department_Name&$expand=Department_Id&$filter=GUID0 eq '${guid}' and Status eq 'Active'`
    const response = await axios.get(API_BASE, { params: { url } })
    const data = response.data.Data

    return data
  }

  // 🔹 Hàm 2: Lấy ECW-Form_Fields theo Form_Id
  const getFormFieldsByFormId = async (formId) => {
    const url = `_api/web/lists/getbytitle('ECW-Form_Fields')/items?$select=*&$filter=Form_Id eq ${formId} and Status eq 'Active'`
    const response = await axios.get(API_BASE, { params: { url } })
    const data = response.data.Data
    return data
  }

  // 🔹 Hàm 3: Lấy ECW-Field_Infomations theo ID
  const getFieldInfosById = async (id) => {
    const url = `_api/web/lists/getbytitle('ECW-Field_Infomations')/items?$select=*&$filter=ID eq ${id} and Status eq 'Active'`

    const response = await axios.get(API_BASE, { params: { url } })

    const data = response.data.Data
    return data
  }

  // 🔹 Hàm 4: Lấy ECW-Form_Consents theo Form_Id
  const getFormConsentsByFormId = async (formId) => {
    const url = `_api/web/lists/getbytitle('ECW-Form_Consents')/items?$select=*&$filter=Form_Id eq ${formId} and Status eq 'Active'`
    const response = await axios.get(API_BASE, { params: { url } })
    const data = response.data.Data
    return data
  }

  // 🔹 Hàm 5: Lấy ECW-consenttheo ID
  const getConsentsById = async (id) => {
    const url = `_api/web/lists/getbytitle('ECW-Consents')/items?$select=*&$filter=ID eq ${id} and Status eq 'Active'`

    const response = await axios.get(API_BASE, { params: { url } })

    const data = response.data.Data
    return data
  }

  // 🔹 Hàm 6: Merge formFields & fieldInfos theo Field_Id
  const mergeFields = (formFields, fieldInfos) => {
    if (!formFields?.length || !fieldInfos?.length) return []

    return formFields.map((f) => {
      const fieldId = f.Field_IdId
      const info = fieldInfos.find((fi) => fi.ID === fieldId)

      const merged = {
        ...f,
        ...info,
        Field_Id: fieldId
      }
      // 🧩 Convert các trường Yes/No thành boolean
      merged.Is_Required = info?.Is_Required === 'Yes' || info?.Is_Required === true
      merged.IsInputCheckEmail =
        info?.IsInputCheckEmail === 'Yes' || info?.IsInputCheckEmail === true
      merged.IsInputCheckPhone =
        info?.IsInputCheckPhone === 'Yes' || info?.IsInputCheckPhone === true

      return merged
    })
  }

  // 🔹 Hàm 7: Merge consent List & Consent theo Field_Id
  const mergeConsents = (consentList, allConsent) => {
    if (!consentList?.length || !allConsent?.length) return []

    return consentList.map((c) => {
      const Consent_IdId = c.Consent_IdId

      const cons = allConsent.find((co) => co.ID === Consent_IdId)
      const merged = {
        ...c,
        ...cons,
        Consent_Id: Consent_IdId
      }
      return merged
    })
  }

  // 🔹 Chuỗi xử lý chính
  const fetchAllData = async (guid) => {
    try {
      // 1 Lấy form theo GUID
      const forms = await getFormsByGUID(guid)
      if (!forms?.length) {
        alert('❌ Error404.')
        return
      }

      const form = forms[0]
      setFormInfo(form)

      // 2 Lấy Form_Fields theo Form_Id
      const formId = form?.ID
      const fields = await getFormFieldsByFormId(formId)
      setFormFields(fields || [])

      // 3 Lấy Field_Infomations cho từng field (song song)
      const fieldInfoPromises = (fields || []).map((f) => getFieldInfosById(f.Field_IdId))
      const allFieldInfos = (await Promise.all(fieldInfoPromises)).flat()

      setFieldInfos(mergeFields(fields, allFieldInfos))

      //Consent
      // 4 Lấy Form_Consent theo Form_Id
      const consentList = await getFormConsentsByFormId(formId)
      setFormConsents(consentList || [])

      // 5 Lấy consent List cho từng field (song song)
      const ConsentPromises = (consentList || []).map((c) => getConsentsById(c.Consent_IdId))
      const allConsent = (await Promise.all(ConsentPromises)).flat()

      const mergedConsents = mergeConsents(consentList, allConsent)
      setConsents(mergedConsents)
    } catch (error) {
      console.error('❌ Lỗi khi tải dữ liệu:', error)
      alert('❌ Không thể tải dữ liệu từ SharePoint.')
    }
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
  const [otpValues, setOtpValues] = useState(['', '', '', ''])
  const otpRefs = useRef([])
  const [OTP, setOTP] = useState(null)

  function generateOTP() {
    return Math.floor(1000 + Math.random() * 9000)
  }

  /* trạng thái gửi OTP */
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [sendError, setSendError] = useState(null)
  /* --- Gửi OTP --- */

  const handleSendOtp = async () => {
    const email = inputValuesPage1?.Email || ''
    if (!email) {
      setSendError(langData[lang].otpSendError)
      return
    }

    setSendError(null)
    setIsSendingOtp(true)

    try {
      await new Promise((res) => setTimeout(res, 1500))

      const newOtp = generateOTP()
      setOTP(newOtp)

      setIsSendingOtp(false)
      setOtpSent(true)

      setTimeout(() => {
        otpRefs.current?.[0]?.focus()
      }, 100)

      ui.notiWarning(`${langData[lang].otpSendText} ${email}`)
    } catch (err) {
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
  const handleSubmitOtp = () => {
    const code = otpValues.join('')

    if (code.length !== 4) {
      ui.notiWarning(langData[lang].otpEnterAllDigits)
      return
    }

    if (code === OTP?.toString()) {
      setCurrentPage(currentPage + 1)
    } else {
      ui.notiWarning(langData[lang].otpIncorrect)
    }
  }

  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth <= 425)

  const [personalizedAdvice, setPersonalizedAdvice] = useState(null)
  const [generalAdvice, setGeneralAdvice] = useState(null)
  const [assessmentResult, setAssessmentResult] = useState(null)

  const getQuestionsSharepoint = async () => {
    try {
      ui.setLoading(true)
      const result = await getQuestionsService()
      setQuestions(result.Questions.value)
      setSubmissionToken(result.submissionToken)
      ui.setLoading(false)
    } catch (error) {
      ui.setLoading(false)
      console.error('Error fetching:', error)
    }
  }

  const handleInputChange = (fieldName, value) => {
    setInputValuesPage1((prev) => ({
      ...prev,
      [fieldName]: value
    }))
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
      const requiredQs = questions.filter(
        (q) => q.PageNumber === currentPage + 1 && (q.Required || q.Required == true)
      )

      const allRequiredChecked = requiredQs.every((q) => {
        const key = q.Field || q.Title
        const value = CheckboxValuesPage2[key]
        return value !== undefined && value !== null && value !== false
      })

      if (!CheckboxValuesPage2.confirmAll && !allRequiredChecked) {
        ui.notiWarning(langData[lang].requiredConsent)
        return
      }

      if (currentPage === 1) {
        handleSendOtp()
      }

      setCurrentPage((prev) => prev + 1)
    }
  }

  const [pdfUrl, setPdfUrl] = useState(null)

  const handleOpenPDF = (url) => {
    setPdfUrl(url)
    document.getElementById('pdfDialog').showModal()
  }

  const handleClosePDF = () => {
    document.getElementById('pdfDialog').close()
  }

  const renderNoteNull = (inputName) => {
    const question = questions.find((q) => q.Title === inputName || q.Field === inputName)
    if (!question) return null

    const pageToShowNote = (pageNumber, showNoteState) => {
      if (
        question.PageNumber === pageNumber &&
        showNoteState &&
        !inputValuesPage1[inputName]?.toString().trim() &&
        !inputValuesPage1[inputName]?.length > 0
      ) {
        return <p className="note-null">{langData[lang].fieldRequired}</p>
      }
      return null
    }

    return (
      pageToShowNote(1, showNotePage1) ||
      pageToShowNote(2, showNotePage2) ||
      pageToShowNote(3, showNotePage3) ||
      pageToShowNote(4, showNotePage4)
    )
  }

  function isValidFullName(name) {
    if (!name) return false

    const trimmed = name.trim()

    const words = trimmed.split(/\s+/)
    if (words.length < 2) return false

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
    if (
      isRequired('PhoneNumber') &&
      inputValuesPage1.PhoneNumber &&
      !/^[0-9]{9,15}$/.test(inputValuesPage1.PhoneNumber)
    ) {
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

  const handleFinalSubmit = async () => {
    ui.setLoading(true)
    try {
      const answers = {}
      for (let i = 1; i <= 15; i++) {
        const questionId = `q${i}`
        const answer = inputValuesPage1[questionId]
        if (answer) {
          answers[questionId] = answer
        }
      }

      const submissionData = {
        email: inputValuesPage1.emailInput || '',
        lang: lang,
        answers: answers
      }

      const requestData = {
        submissionToken: submissionToken,
        data: submissionData
      }

      const response = await submitResultsService(requestData)
      setAssessmentResult(response)
      setPersonalizedAdvice(response?.personalizedAdvice || null)
      setGeneralAdvice(response?.generalAdvice || null)
      ui.setLoading(false)
      setCurrentPage(5)
      ui.notiSuccess('Submit successfully')
    } catch (error) {
      ui.setLoading(false)
      console.error('Error submitting results:', error)
      ui.notiWarning('Submission failed')
    }
  }

  const fetchData = async () => {
    await getQuestionsSharepoint()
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
                  <a
                    href="https://unitedpharma.com.vn/"
                    target="_blank"
                    rel="noopener noreferrer">
                    <img className="ff-logo-img" src="./UIP-logo.png" alt="United Pharma" />
                  </a>

                  {currentPage == 0 && (
                    <p>
                      {` -> Field: ${fieldInfos.length}(reqir: ${
                        fieldInfos.filter((f) => f.Is_Required).length
                      }) ->Consent: ${Consents.length}
                      })`}
                      <br />
                      {JSON.stringify(inputValuesPage1, null, 2)}
                    </p>
                  )}
                  {currentPage == 1 && (
                    <p>
                      {`-> Field: ${fieldInfos.length} ->Consent: ${Consents.length}(reqir: ${
                        Consents.filter((f) => f.Is_Required).length
                      })`}
                      <br />
                      {JSON.stringify(CheckboxValuesPage2, null, 2)}
                    </p>
                  )}

                  {currentPage == 2 && (
                    <p>{`->page: ${currentPage} -> OTP: ${OTP}  -- ${JSON.stringify(
                      { otpValues },
                      null,
                      2
                    )}}`}</p>
                  )}

                  <UIP_Button
                    content={`Back`}
                    type="red"
                    func={handleChangePage(currentPage - 1)}
                    tabIndex={7}
                  />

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
                                  question={`${
                                    lang === 'vi' ? f.Question_Name_VI : f.Question_Name_EN
                                  }`}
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
                                <UIP_Checkbox
                                  key={f.Field_Key}
                                  question={` ${
                                    lang === 'vi' ? f.Question_Name_VI : f.Question_Name_EN
                                  }`}
                                  required={f.Is_Required}
                                  field={f.Field_Key}
                                  value={CheckboxValuesPage2}
                                  handleInputChange={handleInputChange}
                                  handleCheckboxChange={handleCheckboxChange}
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
                        {Consents
                          // .filter((c) => (c.Status = 'Active'))
                          .sort((a, b) => a.Consent_No - b.Consent_No)
                          .map((c, idx) => (
                            <table className="mt-checkbox-table" key={c.Consent_Code}>
                              <tbody>
                                <tr>
                                  {/* Cột trái: Checkbox + text */}
                                  <td className="mt-checkbox-left">
                                    <UIP_Checkbox
                                      question={`${
                                        lang === 'vi' ? c.Consent_Desc_VI : c.Consent_Desc_EN
                                      }`}
                                      required={c.Is_Required}
                                      field={c.Consent_Code}
                                      value={CheckboxValuesPage2}
                                      handleInputChange={handleInputChange}
                                      handleCheckboxChange={handleCheckboxChange}
                                      lang={lang}
                                    />
                                  </td>
                                  <td className="mt-checkbox-center">
                                    <span className="mt-checkbox-text">
                                      <p
                                        dangerouslySetInnerHTML={{
                                          __html: `${
                                            lang === 'vi' ? c.Consent_Desc_VI : c.Consent_Desc_EN
                                          }`
                                        }}></p>
                                    </span>
                                  </td>

                                  <td className="mt-checkbox-right">
                                    <UIP_Button
                                      className="fb-button-checkbox"
                                      content={langData[lang].details}
                                      type="checkbox"
                                      func={() => handleOpenPDF('')}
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

                            {pdfUrl ? (
                              <iframe
                                src={`data:application/pdf;base64,${pdfUrl}#zoom=page-width&toolbar=0&navpanes=0`}
                                title="PDF Preview"
                              />
                            ) : (
                              <p>PDF not available</p>
                            )}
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
                            content={langData[lang].next}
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
                                    onClick={() => setCurrentPage(0)}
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
                                  <a
                                    href="#"
                                    className="otp-resend-link"
                                    onClick={(e) => {
                                      e.preventDefault()
                                      // reset về trạng thái chưa gửi để cho user bấm Gửi lại
                                      setOtpSent(false)
                                      setOtpValues(['', '', '', ''])
                                      setSendError(null)
                                    }}>
                                    {langData[lang].otpResendLink}
                                  </a>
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
