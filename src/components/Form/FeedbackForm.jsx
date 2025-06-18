import React, { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/th'
import localeData from 'dayjs/plugin/localeData'
dayjs.extend(localeData)
// Function to format date in Buddhist Era for Thai language, enforcing Thai locale for month names
const buddhistEraFormat = (date) => {
  if (!date) return ''
  const thaiDate = date.locale('th')
  const buddhistYear = thaiDate.year() + 543
  const thaiMonth = thaiDate.format('MMMM')
  const thaiDay = thaiDate.format('D')
  return `${thaiDay} ${thaiMonth} ${buddhistYear}`
}
import { Button, Checkbox, Modal, Radio, Space, Upload, Select } from 'antd'
import { ClearOutlined, UploadOutlined } from '@ant-design/icons'
import axios from 'axios'
import { fileToBase64 } from '../../common/helpers'
import { useUI } from '../../common/UIProvider'
import MT_Button from '../Layout/MT_Button'
import MT_Footer from '../Layout/MT_Footer'
import MT_Header from '../Layout/MT_Header'
import MT_Input from '../Layout/MT_Input'
import MT_Select from '../Layout/MT_Select'
import MT_DatePicker from '../Layout/MT_DatePicker'
import MT_TextArea from '../Layout/MT_TextArea'
import { getItemsPublicService } from '../../common/services'
import lists from '../../common/lists'
import eng_flag from '../../../public/eng_flag.png'
import vi_flag from '../../../public/vi_flag.png'
import langData from '../../lang/langData'
import FVH_Radio from '../Layout/FVH_Radio'
import AssessmentResults from './AssessmentResults'

const FeedbackForm = () => {
  //VARIABLE--------------------------
  const [lang, setLang] = useState('en' || localStorage.getItem('lang') || 'en')
  const ui = useUI()

  const [isModalOpen, setIsModalOpen] = useState(false)

  const [isModalOpenPolicy, setIsModalOpenPolicy] = useState(false)

  const [isModalOpenResubmit, setIsModalOpenResubmit] = useState(false)

  const [inputDisplayStatusPage1, setInputDisplayStatusPage1] = useState({
    nameInput: true,
    emailInput: true
  })

  const [inputDisplayStatusPage2, setInputDisplayStatusPage2] = useState({
    productInput: false,
    lotNumberInput: false,
    quantityInput: false
  })

  const [inputDisplayStatusPage3] = useState({
    issueDescriptionInput: false,
    requestInput: false
  })

  const selectedNull = langData[lang].fieldRequired

  const [value, setValue] = useState(0)

  const [showNotePage1, setShowNotePage1] = useState(false)

  const [showNotePage2, setShowNotePage2] = useState(false)

  const [showNotePage3, setShowNotePage3] = useState(false)

  const [dataCountry, setDataCountry] = useState([])

  const [dataTypeUser, setDataTypeUser] = useState([])

  const [dataPolicy, setDataPolicy] = useState([])

  const [inputValuesPage1, setInputValuesPage1] = useState({
    nameInput: null,
    phoneInput: null,
    codeInput: '',
    emailInput: null,
    regionInput: null,
    companyInput: null,
    youareInput: null,
    q1: null,
    q2: null,
    q3: null,
    q4: null,
    q5: null,
    q6: null,
    q7: null,
    q8: null,
    q9: null,
    q10: null,
    q11: null,
    q12: null,
    q13: null,
    q14: null,
    q15: null
  })

  const [inputValuesPage2, setInputValuesPage2] = useState({
    productInput: null,
    quantityInput: null,
    batchNumberInput: null,
    manufacturingDateInput: null,
    issueDescriptionInput: null,
    requestInput: null
  })

  const [inputValuesPage3, setInputValuesPage3] = useState({
    policyChecked: false
  })

  const valueToTextMapping = {
    1: langData[lang].product,
    2: langData[lang].service,
    3: langData[lang].promotionProgram,
    4: langData[lang].others
  }

  const [fileList, setFileList] = useState([])

  const [inputCheckEmail, setInputCheckEmail] = useState()

  const [currentPage, setCurrentPage] = useState(0)

  const itemRadioLine1 = [
    { label: langData[lang].product, value: 1 },
    { label: langData[lang].promotionProgram, value: 3 }
  ]

  const itemRadioLine2 = [
    { label: langData[lang].service, value: 2 },
    { label: langData[lang].others, value: 4 }
  ]

  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth <= 425)

  //FUNCTION--------------------------
  const showModal = () => {
    setIsModalOpen(true)
  }

  const showModalResubmit = () => {
    setIsModalOpenResubmit(true)
  }

  const handleOk = () => {
    setInputValuesPage1({
      nameInput: null,
      phoneInput: null,
      codeInput: null,
      emailInput: null,
      regionInput: null,
      companyInput: null,
      youareInput: null,
      q1: null,
      q2: null,
      q3: null,
      q4: null,
      q5: null,
      q6: null,
      q7: null,
      q8: null,
      q9: null,
      q10: null,
      q11: null,
      q12: null,
      q13: null,
      q14: null,
      q15: null
    })
    setInputValuesPage2({
      productInput: null,
      quantityInput: null,
      batchNumberInput: null,
      manufacturingDateInput: null
    })
    setInputValuesPage3({
      issueDescriptionInput: null,
      requestInput: null,
      policyChecked: false
    })
    setFileList([])
    setValue('')
    setCurrentPage(1)
    setShowNotePage1(false)
    setShowNotePage2(false)
    setShowNotePage3(false)
    setIsModalOpen(false)
  }

  const handleOkResubmit = () => {
    setFileList([])
    setInputValuesPage1({
      nameInput: '',
      phoneNumberInput: '',
      emailInput: ''
    })
    setInputValuesPage2({
      productInput: '',
      lotNumberInput: '',
      quantityInput: ''
    })
    setInputValuesPage3({
      issueDescriptionInput: '',
      requestInput: ''
    })
    setValue('')
    setCurrentPage(1)
    setShowNotePage1(false)
    setShowNotePage2(false)
    setShowNotePage3(false)
    setIsModalOpenResubmit(false)
  }

  const handleCancel = () => {
    setIsModalOpen(false)
  }

  const handleCancelResubmit = () => {
    setIsModalOpenResubmit(false)
  }

  const showModalPolicy = () => {
    setIsModalOpenPolicy(true)
  }

  const handleCancelModalPolicy = () => {
    setIsModalOpenPolicy(false)
  }

  const handleCheckboxChange = (e) => {
    setInputValuesPage3({
      ...inputValuesPage3,
      policyChecked: e.target.checked
    })
  }

  const handleSubmit = () => {
    setShowNotePage3(true)
    if (
      !inputValuesPage2.issueDescriptionInput ||
      !inputValuesPage2.requestInput ||
      !inputValuesPage3.policyChecked
    ) {
      ui.notiWarning('Please complete the required fields')
      return
    }
    // Recaptcha v3
    // if (!window.grecaptcha) {
    //   ui.notiWarning('Recaptcha not loaded')
    //   return
    // }
    // window.grecaptcha.ready(() => {
    //   window.grecaptcha
    //     .execute('6Lejz0ErAAAAAOvskHrGNcCEKNsBi-NtBskmc0A3', { action: 'submit' })
    //     .then((token) => {
    //       // Add token to requestData here
    //       let uploadbase64 = fileList.map(async (file) => {
    //         const base64 = await fileToBase64(file)
    //         return {
    //           filename: file.name,
    //           content: base64.split('base64,')[1]
    //         }
    //       })
    //       Promise.all(uploadbase64).then((finalUploadBase64) => {
    //         const requestData = {
    //           name: inputValuesPage1.nameInput,
    //           phoneNumber: `+${inputValuesPage1.codeInput}${inputValuesPage1.phoneInput}`,
    //           mail: inputValuesPage1.emailInput,
    //           region: inputValuesPage1.regionInput,
    //           youareInput: inputValuesPage1.youareInput,
    //           company: inputValuesPage1.companyInput,
    //           productChoiceInput: valueToTextMapping[value] || value,
    //           productInput: inputValuesPage2.productInput || '',
    //           quantityInput: inputValuesPage2.quantityInput || '',
    //           batchNumberInput: inputValuesPage2.batchNumberInput || '',
    //           manufacturingDateInput: inputValuesPage2.manufacturingDateInput || '',
    //           issueDescriptionInput: inputValuesPage2.issueDescriptionInput,
    //           requestInput: inputValuesPage2.requestInput,
    //           attachmentsbase64: finalUploadBase64,
    //           recaptchaToken: token,
    //           language: lang // Add language to the payload
    //         }
    //         axios
    //           .post(
    //             'https://prod-87.southeastasia.logic.azure.com:443/workflows/932ea58f6a2443958ffce7999efedd6f/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=LouyybaydFOqMml2xbU9qsPzecpP5460_wwkoI0pmO8',
    //             requestData
    //           )
    //           .then((response) => {
    //             if (response.status === 200) {
    //               setCurrentPage(4)
    //               ui.notiSuccess('Submit successfully')
    //             }
    //           })
    //           .catch((error) => {
    //             console.error('Error:', error)
    //             ui.notiWarning('Submission failed')
    //           })
    //       })
    //     })
    // })
    // Bỏ qua recaptcha, gửi luôn request
    let uploadbase64 = fileList.map(async (file) => {
      const base64 = await fileToBase64(file)
      return {
        filename: file.name,
        content: base64.split('base64,')[1]
      }
    })
    Promise.all(uploadbase64).then((finalUploadBase64) => {
      const requestData = {
        name: inputValuesPage1.nameInput,
        phoneNumber: `+${inputValuesPage1.codeInput}${inputValuesPage1.phoneInput}`,
        mail: inputValuesPage1.emailInput,
        region: inputValuesPage1.regionInput,
        youareInput: inputValuesPage1.youareInput,
        company: inputValuesPage1.companyInput,
        productChoiceInput: valueToTextMapping[value] || value,
        productInput: inputValuesPage2.productInput || '',
        quantityInput: inputValuesPage2.quantityInput || '',
        batchNumberInput: inputValuesPage2.batchNumberInput || '',
        manufacturingDateInput: inputValuesPage2.manufacturingDateInput || '',
        issueDescriptionInput: inputValuesPage2.issueDescriptionInput,
        requestInput: inputValuesPage2.requestInput,
        attachmentsbase64: finalUploadBase64,
        language: lang // Add language to the payload
      }
      axios
        .post(
          'https://prod-87.southeastasia.logic.azure.com:443/workflows/932ea58f6a2443958ffce7999efedd6f/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=LouyybaydFOqMml2xbU9qsPzecpP5460_wwkoI0pmO8',
          requestData
        )
        .then((response) => {
          if (response.status === 200) {
            setCurrentPage(5)
            ui.notiSuccess('Submit successfully')
          }
        })
        .catch((error) => {
          console.error('Error:', error)
          ui.notiWarning('Submission failed')
        })
    })
  }

  const getDataCountrySharepoint = async () => {
    try {
      const result = await getItemsPublicService(lists['MT-Country'])
      const formattedData = result.value.map((item) => ({
        label: lang === 'vi' ? item.Name_THA : item.Name_ENG,
        value: lang === 'vi' ? item.Name_THA : item.Name_ENG,
        num_code: item.Number_Code
      }))
      setDataCountry(formattedData)
    } catch (error) {
      console.error('Error fetching dataCountry:', error)
    }
  }

  const getDataPolicySharepoint = async () => {
    try {
      const result = await getItemsPublicService(lists['MT-Policy'])
      await setDataPolicy(result.value)
    } catch (error) {
      console.error('Error fetching dataCountry:', error)
    }
  }

  const getDataTypeUserSharepoint = async () => {
    try {
      const result = await getItemsPublicService(lists['MT-TypeUser'])
      const formattedData = result.value.map((item) => ({
        label: lang === 'vi' ? item.Name_THA : item.Name_ENG,
        value: item.ID
      }))
      await setDataTypeUser(formattedData)
    } catch (error) {
      console.error('Error fetching dataCountry:', error)
    }
  }

  const propsUpload = {
    onRemove: (file) => {
      const index = fileList.indexOf(file)
      const newFileList = fileList.slice()
      newFileList.splice(index, 1)
      setFileList(newFileList)
    },
    beforeUpload: (file) => {
      const maxFileCount = 5
      const maxFileSize = 10 * 1024 * 1024
      const allowedFormats = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/heic',
        'image/webp',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        // 'application/vnd.ms-powerpoint',
        // 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'application/pdf',
        'video/mp4',
        'video/avi',
        'video/mpeg',
        'video/quicktime',
        'video/webm',
        'video/x-ms-wmv',
        'video/x-matroska'
      ]
      const isValidFormat = allowedFormats.includes(file.type)
      const isValidSize = file.size < maxFileSize

      if (fileList.length >= maxFileCount) {
        const warningMessage =
          lang === 'th'
            ? 'ท่านสามารถอัพโหลดไฟล์ ได้สูงสุด 5 ไฟล์เท่านั้น'
            : `You can only upload up to ${maxFileCount} files`
        ui.notiWarning(warningMessage)
        return false
      }

      if (!isValidFormat) {
        const warningMessage =
          lang === 'th'
            ? 'คำเตือน! อนุญาตเฉพาะ ไฟล์ประเภท : Word , Excel , PDF , รูปภาพ , วีดิโอ'
            : 'Allowed file type: Word, Excel, PDF, Picture, Video'
        ui.notiWarning(warningMessage)
        return false
      }

      if (!isValidSize) {
        const warningMessage =
          lang === 'th' ? 'ขนาดไฟล์สูงสุดที่อนุญาตคือ 10MB' : 'Maximum file size is 10MB'
        ui.notiWarning(warningMessage)
        return false
      }

      {
        setFileList([...fileList, file])
        return false
      }
    },
    fileList
  }

  const runPowerAutomateAPI = async () => {
    let uploadbase64 = fileList.map(async (file) => {
      const base64 = await fileToBase64(file)
      return {
        filename: file.name,
        content: base64.split('base64,')[1]
      }
    })
    uploadbase64 = await Promise.all(uploadbase64)

    try {
      const requestData = {
        name: inputValuesPage1.nameInput,
        phoneNumber: `+${inputValuesPage1.codeInput}${inputValuesPage1.phoneInput}`,
        mail: inputValuesPage1.emailInput,
        region: inputValuesPage1.regionInput,
        youareInput: inputValuesPage1.youareInput,
        company: inputValuesPage1.companyInput,
        productChoiceInput: valueToTextMapping[value] || value,
        productInput: inputValuesPage2.productInput || '',
        quantityInput: inputValuesPage2.quantityInput || '',
        batchNumberInput: inputValuesPage2.batchNumberInput || '',
        manufacturingDateInput: inputValuesPage2.manufacturingDateInput || '',
        issueDescriptionInput: inputValuesPage2.issueDescriptionInput,
        requestInput: inputValuesPage2.requestInput,
        attachmentsbase64: uploadbase64
      }

      const response = await axios({
        url: 'https://prod-87.southeastasia.logic.azure.com:443/workflows/932ea58f6a2443958ffce7999efedd6f/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=LouyybaydFOqMml2xbU9qsPzecpP5460_wwkoI0pmO8',
        method: 'POST',
        data: requestData
      })
      if (response.status === 200) {
        console.log('Power Automate API call successful')
      } else {
        console.error('Power Automate API call failed')
      }
    } catch (error) {
      console.error('An error occurred during the Power Automate API call:', error)
    }
  }

  const handleSpanPolicyClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    showModalPolicy()
  }

  const isVisiblePage1 = (inputName) => {
    if (inputDisplayStatusPage1[inputName]) {
      return inputName === 'nameInput' || inputName === 'phoneInputn' || inputName === 'emailInput'
    }
  }

  const isVisiblePage2 = (inputName) => {
    if (inputDisplayStatusPage2[inputName]) {
      return (
        inputName === 'productInput' ||
        inputName === 'quantityInput' ||
        inputName === 'batchNumberInput' ||
        inputName === 'manufacturingDateInput'
      )
    }
  }

  const isVisiblePage3 = (inputName) => {
    if (inputDisplayStatusPage3[inputName]) {
      return inputName === 'issueDescriptionInput' || inputName === 'requestInput'
    }
  }

  const handleInputChange = (fieldName, value) => {
    if (fieldName.startsWith('q')) {
      // Handle radio button changes
      setInputValuesPage1(prev => ({
        ...prev,
        [fieldName]: value
      }))
    } else if (
      fieldName === 'nameInput' ||
      fieldName === 'phoneInput' ||
      fieldName === 'emailInput' ||
      fieldName === 'regionInput' ||
      fieldName === 'codeInput' ||
      fieldName === 'youareInput' ||
      fieldName === 'companyInput'
    ) {
      if (fieldName === 'emailInput') {
        setInputCheckEmail(true)
        setInputValuesPage1({
          ...inputValuesPage1,
          [fieldName]: value
        })
      } else {
        setInputValuesPage1({
          ...inputValuesPage1,
          [fieldName]: value
        })
      }
    } else if (
      fieldName === 'productInput' ||
      fieldName === 'quantityInput' ||
      fieldName === 'batchNumberInput' ||
      fieldName === 'manufacturingDateInput'
    ) {
      setInputValuesPage2({
        ...inputValuesPage2,
        [fieldName]: value
      })
    } else if (fieldName === 'issueDescriptionInput' || fieldName === 'requestInput') {
      setInputValuesPage2({
        ...inputValuesPage2,
        [fieldName]: value
      })
    }

    if (fieldName === 'nameInput' || fieldName === 'phoneInput' || fieldName === 'emailInput') {
      if (isVisiblePage1(value)) {
        setInputDisplayStatusPage1({
          ...inputDisplayStatusPage1,
          [fieldName]: true
        })
      }
    } else if (
      fieldName === 'productInput' ||
      fieldName === 'quantityInput' ||
      fieldName === 'batchNumberInput' ||
      fieldName === 'manufacturingDateInput'
    ) {
      if (isVisiblePage2(fieldName)) {
        setInputDisplayStatusPage2({
          ...inputDisplayStatusPage2,
          [fieldName]: true
        })
      }
    } else if (fieldName === 'issueDescriptionInput' || fieldName === 'requestInput') {
      if (isVisiblePage3(fieldName)) {
        setInputDisplayStatusPage2({
          ...inputDisplayStatusPage2,
          [fieldName]: true
        })
      }
    }
  }

  const handleCheckInputEmail = (email) => {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    setInputCheckEmail(emailPattern.test(email))
    return emailPattern.test(email)
  }

  const onChangeDatePicker = (date) => {
    handleInputChange('manufacturingDateInput', date)
  }

  const renderNoteNull = (inputName) => {
    if (
      [
        'nameInput',
        'emailInput',
        'phoneInput',
        'regionInput',
        'companyInput',
        'youareInput'
      ].includes(inputName)
    ) {
      if (showNotePage1 && !inputValuesPage1[inputName]) {
        return <p className="note-null">{selectedNull}</p>
      }
    }
    if (inputName === 'issueDescriptionInput' || inputName === 'requestInput') {
      if (showNotePage2 && !inputValuesPage2[inputName]) {
        return <p className="note-null">{selectedNull}</p>
      }
    }

    if (inputName === 'policyChecked') {
      if (showNotePage3 && !inputValuesPage3[inputName]) {
        return <p className="note-null">{selectedNull}</p>
      }
    }

    return null
  }

  const renderRadioNull = () => {
    if (showNotePage2 && value === 0) {
      return <p className="note-null">{selectedNull}</p>
    }
    return null
  }

  const renderCaptcha = () => {
    if (!isRecaptchaVerified) {
      return (
        <p className="note-null" style={{ paddingLeft: '5%' }}>
          Please verify that you are not a robot.
        </p>
      )
    }
    return null
  }

  const onChangeValue = (e) => {
    setValue(e.target.value)
  }

  const handleChangePage = (page) => () => {
    if (page < 2) {
      setCurrentPage(page)
    } else if (page === 2) {
      setShowNotePage1(true)
      setCurrentPage(page)
    } else if (page === 3) {
      setShowNotePage2(true)
      setCurrentPage(page)
    } else if (page === 4) {
      setShowNotePage3(true)
      setCurrentPage(page)
    } else if (page === 5) {
      setCurrentPage(page)
    }
  }

  const fetchData = async () => {
    await getDataCountrySharepoint()
    await getDataTypeUserSharepoint()
    await getDataPolicySharepoint()
  }

  const handleResize = () => {
    setIsSmallScreen(window.innerWidth <= 425)
  }

  const handleAutoFillData = () => {
    setInputValuesPage1({
      nameInput: 'User testing',
      phoneInput: '094123456',
      codeInput: '84',
      emailInput: 'example@gmail.com',
      regionInput: 'Vietnamese',
      companyInput: 'CMC vendor',
      youareInput: 'Retailer'
    })
    setValue(1)
    setInputValuesPage2({
      productInput: 'FVH MOTYLGEAR 75W-85',
      quantityInput: '123',
      batchNumberInput: '102718',
      // manufacturingDateInput: dayjs(moment()),
      issueDescriptionInput:
        'When attempting to upload a file larger than 10MB in the "File Upload" section, the process hangs indefinitely without providing a clear error message. Smaller files upload successfully, suggesting a file size restriction is in place but not communicated to the user.',
      requestInput:
        'To enhance user experience, especially for those working in low-light environments, we request the addition of a dark mode feature. This mode should include a toggle option in the settings menu, allowing users to switch between light and dark themes. '
    })

    console.log('Data autofilled!')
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

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [lang])

  return (
    <>
      {/* Fixed background layer */}
      <div className="ff-bg-fixed" />
      {/* Content layer */}
      <div className="ff-content-layer">
        {currentPage === 0 && (
          <div className="home-page-start">
            <div className="home-page-content-start">
              <div className="ff-card">
                <div className="ff-header-row">
                  <img
                    className="ff-logo-img"
                    src="./FV-hospital-thomson.png"
                  />
                  <Select
                    value={lang}
                    className="ff-select-lang"
                    onChange={(value) => {
                      setLang(value)
                      localStorage.setItem('lang', value)
                    }}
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

                <div className="home-page-content-start-screen-title" >
                  <div style={{ textAlign: 'left' }}>
                    <p className="ff-title-main">
                      {langData[lang].headerTitleLine1}
                    </p>
                    <p className="ff-title-sub">
                      {langData[lang].welcomeTitle1}
                    </p>
                    <p className="ff-title-sub-bold">
                      {langData[lang].welcomeTitle2}
                    </p>
                    <p className="ff-title-note">
                      {langData[lang].welcomeTitle3}
                    </p>
                    <p className="ff-input-label">
                      ✉️ {lang === 'en' ? 'Email Address' : 'Địa chỉ email'}
                    </p>
                    <input
                      className="ff-input"
                      type="email"
                      value={inputValuesPage1.emailInput}
                      onChange={(e) => handleInputChange('emailInput', e.target.value)}
                      placeholder={lang === 'en' ? 'Enter your email address' : 'Nhập địa chỉ email của bạn'}
                    />
                    <div style={{ justifyContent: 'center', display: 'flex', marginTop: '20px', marginBottom: '0px' }}>
                      <MT_Button
                        className="ff-btn-main"
                        content={langData[lang].startNow}
                        type="red"
                        func={handleChangePage(currentPage + 1)}
                        tabIndex={1}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {currentPage === 5 && (
          <AssessmentResults
            lang={lang}
            responses={inputValuesPage1}
            showModalResubmit={showModalResubmit}
            isModalOpenResubmit={isModalOpenResubmit}
            handleOkResubmit={handleOkResubmit}
            handleCancelResubmit={handleCancelResubmit}
          />
        )}
        {currentPage > 0 && currentPage < 5 && (
          <div className="home-page-start">
            <div className="home-page-content-start-screen" style={{
              margin: 'auto',
              maxWidth: '800px',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              position: 'relative',
              zIndex: 2
            }}>
              <div className="ff-card" style={{ maxHeight: 'none' }}>
                <div className="ff-header-row">
                  <img
                    className="ff-logo-img"
                    src="./FV-hospital-thomson.png"
                  />
                  {isSmallScreen ? (
                    <Button onClick={showModal} icon={<ClearOutlined />}></Button>
                  ) : (
                    <Button onClick={showModal} icon={<ClearOutlined />}>
                      {langData[lang].clearForm}
                    </Button>
                  )}
                </div>
                {currentPage === 1 && (
                  <div className="container" style={{ maxWidth: '100%', overflowX: 'hidden' }}>
                    <div style={{ margin: '24px 0', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.25rem', color: '#3BBA82', fontWeight: 700, marginBottom: 4 }}>
                        {langData[lang].pageDescriptions && langData[lang].pageDescriptions[1]?.title}
                      </div>
                      <div style={{ fontSize: '1.05rem', color: '#333', fontWeight: 400 }}>
                        {langData[lang].pageDescriptions && langData[lang].pageDescriptions[1]?.description}
                      </div>
                    </div>
                    <p>
                      <span style={{ color: 'red' }}>* </span>
                      {langData[lang].required}
                    </p>
                    {langData[lang].questions.slice(0, 5).map((q, idx) => (
                      <FVH_Radio
                        key={q.id}
                        question={`1.${idx + 1} ${q.question}`}
                        required={true}
                        value={inputValuesPage1}
                        field={q.id}
                        handleInputChange={handleInputChange}
                        renderNoteNull={renderNoteNull}
                        options={q.options}
                        tabIndex={idx + 1}
                        lang={lang}
                      />
                    ))}
                    <nav>
                      <ul className="pagination">
                        <li>
                          <MT_Button
                            content={langData[lang].previous}
                            type="white"
                            func={handleChangePage(currentPage - 1)}
                            tabIndex={7}
                          />
                        </li>
                        <li>
                          <MT_Button
                            content={langData[lang].next}
                            type="red"
                            func={handleChangePage(currentPage + 1)}
                            tabIndex={7}
                          />
                        </li>
                      </ul>
                    </nav>
                  </div>
                )}
                {currentPage === 2 && (
                  <div className="container" style={{ maxWidth: '100%', overflowX: 'hidden' }}>
                    <div style={{ margin: '24px 0', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.25rem', color: '#3BBA82', fontWeight: 700, marginBottom: 4 }}>
                        {langData[lang].pageDescriptions && langData[lang].pageDescriptions[2]?.title}
                      </div>
                      <div style={{ fontSize: '1.05rem', color: '#333', fontWeight: 400 }}>
                        {langData[lang].pageDescriptions && langData[lang].pageDescriptions[2]?.description}
                      </div>
                    </div>
                    <p>
                      <span style={{ color: 'red' }}>* </span>
                      {langData[lang].required}
                    </p>
                    {langData[lang].questions.filter(q => q.page === 2).map((q, idx) => (
                      <FVH_Radio
                        key={q.id}
                        question={`2.${idx + 1} ${q.question}`}
                        required={true}
                        value={inputValuesPage1}
                        field={q.id}
                        handleInputChange={handleInputChange}
                        renderNoteNull={renderNoteNull}
                        options={q.options}
                        tabIndex={idx + 1}
                        lang={lang}
                      />
                    ))}
                    <nav>
                      <ul className="pagination">
                        <li>
                          <MT_Button
                            content={langData[lang].previous}
                            type="white"
                            func={handleChangePage(currentPage - 1)}
                            tabIndex={7}
                          />
                        </li>
                        <li>
                          <MT_Button
                            content={langData[lang].next}
                            type="red"
                            func={handleChangePage(currentPage + 1)}
                            tabIndex={7}
                          />
                        </li>
                      </ul>
                    </nav>
                  </div>
                )}
                {currentPage === 3 && (
                  <div className="container" style={{ maxWidth: '100%', overflowX: 'hidden' }}>
                    <div style={{ margin: '24px 0', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.25rem', color: '#3BBA82', fontWeight: 700, marginBottom: 4 }}>
                        {langData[lang].pageDescriptions && langData[lang].pageDescriptions[3]?.title}
                      </div>
                      <div style={{ fontSize: '1.05rem', color: '#333', fontWeight: 400 }}>
                        {langData[lang].pageDescriptions && langData[lang].pageDescriptions[3]?.description}
                      </div>
                    </div>
                    <p>
                      <span style={{ color: 'red' }}>* </span>
                      {langData[lang].required}
                    </p>
                    {langData[lang].questions.filter(q => q.page === 3).map((q, idx) => (
                      <FVH_Radio
                        key={q.id}
                        question={`3.${idx + 1} ${q.question}`}
                        required={true}
                        value={inputValuesPage1}
                        field={q.id}
                        handleInputChange={handleInputChange}
                        renderNoteNull={renderNoteNull}
                        options={q.options}
                        tabIndex={idx + 1}
                        lang={lang}
                      />
                    ))}
                    <nav>
                      <ul className="pagination">
                        <li>
                          <MT_Button
                            content={langData[lang].previous}
                            type="white"
                            func={handleChangePage(currentPage - 1)}
                            tabIndex={7}
                          />
                        </li>
                        <li>
                          <MT_Button
                            content={langData[lang].next}
                            type="red"
                            func={handleChangePage(currentPage + 1)}
                            tabIndex={7}
                          />
                        </li>
                      </ul>
                    </nav>
                  </div>
                )}
                {currentPage === 4 && (
                  <div className="container" style={{ maxWidth: '100%', overflowX: 'hidden' }}>
                    <div style={{ margin: '24px 0', textAlign: 'center' }}>
                      <div style={{ fontSize: '1.25rem', color: '#3BBA82', fontWeight: 700, marginBottom: 4 }}>
                        {langData[lang].pageDescriptions && langData[lang].pageDescriptions[4]?.title}
                      </div>
                      <div style={{ fontSize: '1.05rem', color: '#333', fontWeight: 400 }}>
                        {langData[lang].pageDescriptions && langData[lang].pageDescriptions[4]?.description}
                      </div>
                    </div>
                    <p>
                      <span style={{ color: 'red' }}>* </span>
                      {langData[lang].required}
                    </p>
                    {langData[lang].questions.filter(q => q.page === 4).map((q, idx) => (
                      <FVH_Radio
                        key={q.id}
                        question={`4.${idx + 1} ${q.question}`}
                        required={true}
                        value={inputValuesPage1}
                        field={q.id}
                        handleInputChange={handleInputChange}
                        renderNoteNull={renderNoteNull}
                        options={q.options}
                        tabIndex={idx + 1}
                        lang={lang}
                      />
                    ))}

                    <nav>
                      <ul className="pagination">
                        <li>
                          <MT_Button
                            content={langData[lang].previous}
                            type="white"
                            func={handleChangePage(currentPage - 1)}></MT_Button>
                        </li>
                        <li>
                          <MT_Button
                            content={langData[lang].next}
                            type="red"
                            func={handleChangePage(currentPage + 1)}
                            tabIndex={7}
                          />
                        </li>
                      </ul>
                    </nav>
                  </div>
                )}

                <Modal
                  title={langData[lang].termsModalTitle}
                  open={isModalOpenPolicy}
                  onCancel={handleCancelModalPolicy}
                  style={{ paddingTop: '20px', paddingBottom: '20px' }}
                  bodyStyle={{ fontSize: '15px', maxHeight: '80vh', overflowY: 'auto' }}
                  centered
                  width={'90%'}
                  footer={null}
                  headerStyle={{ color: '#3BBA82', fontWeight: 'bold' }}>
                  {dataPolicy
                    .sort((a, b) => a.Order0 - b.Order0)
                    .map((policy, index) => (
                      <div key={index}>
                        <h5 style={{ marginBottom: '10px' }}>
                          {index + 1}. {lang === 'vi' ? policy.PolicyName_THA : policy.PolicyName}
                        </h5>
                        <div
                          dangerouslySetInnerHTML={{
                            __html: lang === 'vi' ? policy.Description_THA : policy.Description
                          }}></div>
                      </div>
                    ))}
                </Modal>

                <Modal
                  title={langData[lang].clearForm}
                  open={isModalOpen}
                  onOk={handleOk}
                  onCancel={handleCancel}
                  centered
                  bodyStyle={{ fontSize: '16px' }}
                  okText={langData[lang].clearForm}
                  cancelText={langData[lang].cancel}
                  okButtonProps={{ style: { background: '#3BBA82', color: 'white' } }}
                  cancelButtonProps={{
                    style: { background: 'white', color: 'black', borderColor: 'gray' }
                  }}>
                  <p>{langData[lang].clearFormConfirm}</p>
                </Modal>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default FeedbackForm

