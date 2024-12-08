import React, { useEffect, useState } from 'react'
import { Button, Checkbox, Input, Modal, Radio, Select, Space, Upload } from 'antd'
import { ClearOutlined, UploadOutlined } from '@ant-design/icons'
import TextArea from 'antd/es/input/TextArea'
import axios from 'axios'
import ReCAPTCHA from 'react-google-recaptcha'
import { fileToBase64 } from '../../common/helpers'
import { useUI } from '../../common/UIProvider'

const Init = () => {
  const ui = useUI()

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
      emailInput: null,
      regionInput: null,
      companyInput: null,
      youareInput: null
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
    setMobileCountryCode(null)
    setFileList([])
    setValue('')
    setCurrent(1)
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
    setCurrent(1)
    setShowNotePage1(false)
    setShowNotePage2(false)
    setShowNotePage3(false)
    setIsModalOpenResubmit(false)
    setScreenPage('Content')
  }

  const handleCancel = () => {
    setIsModalOpen(false)
  }

  const handleCancelResubmit = () => {
    setIsModalOpenResubmit(false)
  }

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
  const [inputDisplayStatusPage3, setInputDisplayStatusPage3] = useState({
    issueDescriptionInput: false,
    requestInput: false
  })

  const [selectedLanguage, setSelectedLanguage] = useState('English')
  const [inputPlaceholderLanguage, setinputPlaceholderLanguage] = useState('Enter your answer')
  const [selectPlaceholderLanguage, setSelectPlaceholderLanguage] = useState('Select your answer')
  const [selectedNull, setSelectedNull] = useState('This field is required')
  const [value, setValue] = useState(0)
  const [showNotePage1, setShowNotePage1] = useState(false)
  const [showNotePage2, setShowNotePage2] = useState(false)
  const [showNotePage3, setShowNotePage3] = useState(false)
  const [mobileCountryCode, setMobileCountryCode] = useState()

  const [inputValuesPage1, setInputValuesPage1] = useState({
    nameInput: null,
    phoneInput: null,
    emailInput: null,
    regionInput: null,
    companyInput: null,
    youareInput: null
  })
  const [inputValuesPage2, setInputValuesPage2] = useState({
    productInput: null,
    quantityInput: null,
    batchNumberInput: null,
    manufacturingDateInput: null
  })
  const [inputValuesPage3, setInputValuesPage3] = useState({
    issueDescriptionInput: null,
    requestInput: null,
    policyChecked: false
  })

  const showModalPolicy = () => {
    setIsModalOpenPolicy(true)
  }

  const handleCancelModalPolicy = () => {
    setIsModalOpenPolicy(false)
  }

  const handleSelectChangeLanguage = (value) => {
    setSelectedLanguage(value)
    if (value === 'Vietnamese') {
      setinputPlaceholderLanguage('Nhập câu trả lời của bạn')
      setSelectPlaceholderLanguage('Chọn câu trả lời của bạn')
      setSelectedNull('Câu trả lời bắt buộc.')
    } else if (value === 'English') {
      setinputPlaceholderLanguage('Enter your answer')
      setSelectPlaceholderLanguage('Select your answer')
      setSelectedNull('Answer is required.')
    }
  }

  const handleSelectChangeCountry = (value) => {
    setInputValuesPage1({
      ...inputValuesPage1,
      regionInput: value.labelENG
    })

    setMobileCountryCode(value.countryMobileCode)
  }

  const handleCheckboxChange = (e) => {
    console.log(e.target.checked)
    setInputValuesPage3({
      ...inputValuesPage3,
      policyChecked: e.target.checked
    })
  }

  const handleSelectChangeYouAre = (value) => {
    console.log(value)
    const selectedYouAre = value

    setInputValuesPage1({
      ...inputValuesPage1,
      youareInput: selectedYouAre.labelENG
    })
  }

  const handleSubmit = () => {
    setShowNotePage3(true)
    if (
      !inputValuesPage3.issueDescriptionInput ||
      !inputValuesPage3.requestInput ||
      !inputValuesPage3.policyChecked ||
      !isRecaptchaVerified
    ) {
      return
    } else {
      setScreenPage('End')
      runPowerAutomateAPI()
    }
  }

  const valueToTextMapping = {
    1: 'Product',
    2: 'Service',
    3: 'Promotion program',
    4: 'Others'
  }

  const [fileList, setFileList] = useState([])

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
        const warningMessage = `You can only upload up to ${maxFileCount} files`
        ui.notiWarning(warningMessage)
        return false
      }

      if (!isValidFormat) {
        const warningMessage = 'Allowed file type: Word, Excel, PowerPoint, PDF, Picture, Video'
        ui.notiWarning(warningMessage)
        return false
      }

      if (!isValidSize) {
        const warningMessage = 'Maximum file size is 10MB'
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
        phoneNumber: inputValuesPage1.phoneInput,
        mail: inputValuesPage1.emailInput,
        region: inputValuesPage1.regionInput,
        company: inputValuesPage1.companyInput,
        productChoiceInput: valueToTextMapping[value] || value,
        productInput: inputValuesPage2.productInput,
        quantityInput: inputValuesPage2.quantityInput,
        batchNumberInput: inputValuesPage2.batchNumberInput,
        manufacturingDateInput: inputValuesPage2.manufacturingDateInput,
        issueDescriptionInput: inputValuesPage3.issueDescriptionInput,
        requestInput: inputValuesPage3.requestInput,
        attachmentsbase64: uploadbase64,
        language: selectedLanguage
      }

      const response = await axios({
        url: 'https://prod-25.southeastasia.logic.azure.com:443/workflows/44178760733749d3a35da8f308278abf/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=IzBiA8Ioz0dvNK8IArxoz7yBmg0uAI_8kIrawQnubpc',
        method: 'POST',
        data: requestData
      })
      if (response.ok) {
        console.log('Power Automate API call successful')
      } else {
        console.error('Power Automate API call failed')
      }
    } catch (error) {
      console.error('An error occurred during the Power Automate API call:', error)
    }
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

  const handleInputChange = (inputName, inputValue) => {
    if (
      inputName === 'nameInput' ||
      inputName === 'phoneInput' ||
      inputName === 'emailInput' ||
      inputName === 'regionInput' ||
      inputName === 'companyInput'
    ) {
      if (inputName === 'emailInput') {
        setInputCheckEmail(true)
        setInputValuesPage1({
          ...inputValuesPage1,
          [inputName]: inputValue
        })
      } else {
        setInputValuesPage1({
          ...inputValuesPage1,
          [inputName]: inputValue
        })
      }
    } else if (
      inputName === 'productInput' ||
      inputName === 'quantityInput' ||
      inputName === 'batchNumberInput' ||
      inputName === 'manufacturingDateInput'
    ) {
      setInputValuesPage2({
        ...inputValuesPage2,
        [inputName]: inputValue
      })
    } else if (inputName === 'issueDescriptionInput' || inputName === 'requestInput') {
      setInputValuesPage3({
        ...inputValuesPage3,
        [inputName]: inputValue
      })
    }

    if (inputName === 'nameInput' || inputName === 'phoneInput' || inputName === 'emailInput') {
      if (isVisiblePage1(inputName)) {
        setInputDisplayStatusPage1({
          ...inputDisplayStatusPage1,
          [inputName]: true
        })
      }
    } else if (
      inputName === 'productInput' ||
      inputName === 'quantityInput' ||
      inputName === 'batchNumberInput' ||
      inputName === 'manufacturingDateInput'
    ) {
      if (isVisiblePage2(inputName)) {
        setInputDisplayStatusPage2({
          ...inputDisplayStatusPage2,
          [inputName]: true
        })
      }
    } else if (inputName === 'issueDescriptionInput' || inputName === 'requestInput') {
      if (isVisiblePage3(inputName)) {
        setInputDisplayStatusPage3({
          ...inputDisplayStatusPage3,
          [inputName]: true
        })
      }
    }
  }

  const [inputCheckEmail, setInputCheckEmail] = useState()

  const handleCheckInputEmail = (email) => {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    setInputCheckEmail(emailPattern.test(email))
    return emailPattern.test(email)
  }

  const renderNoteNull = (inputName) => {
    if (
      inputName === 'nameInput' ||
      inputName === 'emailInput' ||
      inputName === 'phoneInput' ||
      inputName === 'regionInput' ||
      inputName === 'companyInput' ||
      inputName === 'youareInput'
    ) {
      if (showNotePage1 && !inputValuesPage1[inputName]) {
        return <p className="note-null">{selectedNull}</p>
      }
    }
    // if (
    //   inputName === 'productInput' ||
    //   inputName === 'lotNumberInput' ||
    //   inputName === 'quantityInput'
    // ) {
    //   if (showNotePage2 && !inputValuesPage2[inputName]) {
    //     return <p className="note-null">{selectedNull}</p>
    //   }
    // }
    if (
      inputName === 'issueDescriptionInput' ||
      inputName === 'requestInput' ||
      inputName === 'policyChecked'
    ) {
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

  const [current, setCurrent] = useState(1)

  const onChangePage = (newPage) => () => {
    if (newPage === 1) {
      setCurrent(newPage)
    }
    if (newPage === 2) {
      setShowNotePage1(true)
      const emailInputValue = inputValuesPage1.emailInput
      const isEmailValid = emailInputValue ? handleCheckInputEmail(emailInputValue) : true

      setInputDisplayStatusPage1({
        ...inputDisplayStatusPage1,
        emailInput: !isEmailValid
      })
      if (
        !inputValuesPage1.nameInput ||
        !inputValuesPage1.emailInput ||
        !inputValuesPage1.regionInput ||
        !inputValuesPage1.companyInput ||
        !inputValuesPage1.youareInput ||
        !isEmailValid
      ) {
        console.log('No Valid')
        return
      } else {
        setCurrent(newPage)
      }
    }
    if (newPage === 3) {
      setShowNotePage2(true)
      setCurrent(newPage)
    }
  }

  const [screenPage, setScreenPage] = useState('Start')

  const onChangeScreen = (newScreen) => () => {
    if (newScreen === 'Start') {
      setScreenPage('Start')
    }
    if (newScreen === 'Content') {
      setScreenPage('Content')
    }
    if (newScreen === 'End') {
      setScreenPage('End')
    }
  }

  const contactForm = () => {
    return (
      <div className="home-page-content-contact" style={{}}>
        <p>Contact us:</p>
        <p style={{ fontWeight: 'bold' }}>
          Vietnam Lubricants & Chemicals J/S Company (Vilube Corp.)
        </p>
        <p>Pearl Plaza Building, 29th Fl, 561A Dien Bien Phu Street, Ward 25,</p>
        <p>Hotline : +84 (28) 3513 6026</p>
        <p>
          <span>Email: </span>
          <a href="mailto:customerservice@vilube.com.vn">customerservice@vilube.com.vn</a>
        </p>
        <p>
          Website: <a href="https://motul.com">motul.com</a> |{' '}
          <a href="https://vilube.com">vilube.com</a>
        </p>
      </div>
    )
  }

  const contactForm1 = () => {
    return (
      <div className="home-page-content-contact-1" style={{}}>
        <p>Contact us:</p>
        <p style={{ fontWeight: 'bold' }}>
          Vietnam Lubricants & Chemicals J/S Company (Vilube Corp.)
        </p>
        <p>Pearl Plaza Building, 29th Fl, 561A Dien Bien Phu Street, Ward 25,</p>
        <p>Hotline : +84 (28) 3513 6026</p>
        <p>
          <span>Email: </span>
          <a href="mailto:customerservice@vilube.com.vn">customerservice@vilube.com.vn</a>
        </p>
        <p>
          Website: <a href="https://motul.com">motul.com</a> |{' '}
          <a href="https://vilube.com">vilube.com</a>
        </p>
      </div>
    )
  }

  const headerForm = () => {
    return (
      <div className="home-page-title">
        <p>YOU FEEDBACK, MOTUL LISTENS</p>
      </div>
    )
  }

  const itemRegion = [
    { labelENG: 'Afghanistan', labelVIE: 'Afghanistan', countryMobileCode: '+93' },
    { labelENG: 'Albania', labelVIE: 'Albania', countryMobileCode: '+355' },
    { labelENG: 'Algeria', labelVIE: 'Algeria', countryMobileCode: '+213' },
    { labelENG: 'Andorra', labelVIE: 'Andorra', countryMobileCode: '+376' },
    { labelENG: 'Angola', labelVIE: 'Angola', countryMobileCode: '+244' },
    {
      labelENG: 'Antigua and Barbuda',
      labelVIE: 'Antigua và Barbuda',
      countryMobileCode: '+1-268'
    },
    { labelENG: 'Argentina', labelVIE: 'Argentina', countryMobileCode: '+54' },
    { labelENG: 'Armenia', labelVIE: 'Armenia', countryMobileCode: '+374' },
    { labelENG: 'Australia', labelVIE: 'Úc', countryMobileCode: '+61' },
    { labelENG: 'Austria', labelVIE: 'Áo', countryMobileCode: '+43' },
    { labelENG: 'Azerbaijan', labelVIE: 'Azerbaijan', countryMobileCode: '+994' },
    { labelENG: 'Bahamas', labelVIE: 'Bahamas', countryMobileCode: '+1-242' },
    { labelENG: 'Bahrain', labelVIE: 'Bahrain', countryMobileCode: '+973' },
    { labelENG: 'Bangladesh', labelVIE: 'Bangladesh', countryMobileCode: '+880' },
    { labelENG: 'Barbados', labelVIE: 'Barbados', countryMobileCode: '+1-246' },
    { labelENG: 'Belarus', labelVIE: 'Belarus', countryMobileCode: '+375' },
    { labelENG: 'Belgium', labelVIE: 'Bỉ', countryMobileCode: '+32' },
    { labelENG: 'Belize', labelVIE: 'Belize', countryMobileCode: '+501' },
    { labelENG: 'Benin', labelVIE: 'Benin', countryMobileCode: '+229' },
    { labelENG: 'Bhutan', labelVIE: 'Bhutan', countryMobileCode: '+975' },
    { labelENG: 'Bolivia', labelVIE: 'Bolivia', countryMobileCode: '+591' },
    {
      labelENG: 'Bosnia and Herzegovina',
      labelVIE: 'Bosnia và Herzegovina',
      countryMobileCode: '+387'
    },
    { labelENG: 'Botswana', labelVIE: 'Botswana', countryMobileCode: '+267' },
    { labelENG: 'Brazil', labelVIE: 'Brazil', countryMobileCode: '+55' },
    { labelENG: 'Brunei', labelVIE: 'Brunei', countryMobileCode: '+673' },
    { labelENG: 'Bulgaria', labelVIE: 'Bulgaria', countryMobileCode: '+359' },
    { labelENG: 'Burkina Faso', labelVIE: 'Burkina Faso', countryMobileCode: '+226' },
    { labelENG: 'Burundi', labelVIE: 'Burundi', countryMobileCode: '+257' },
    { labelENG: 'Cabo Verde', labelVIE: 'Cabo Verde', countryMobileCode: '+238' },
    { labelENG: 'Cambodia', labelVIE: 'Campuchia', countryMobileCode: '+855' },
    { labelENG: 'Cameroon', labelVIE: 'Cameroon', countryMobileCode: '+237' },
    { labelENG: 'Canada', labelVIE: 'Canada', countryMobileCode: '+1' },
    {
      labelENG: 'Central African Republic',
      labelVIE: 'Cộng hòa Trung Phi',
      countryMobileCode: '+236'
    },
    { labelENG: 'Chad', labelVIE: 'Chad', countryMobileCode: '+235' },
    { labelENG: 'Chile', labelVIE: 'Chile', countryMobileCode: '+56' },
    { labelENG: 'China', labelVIE: 'Trung Quốc', countryMobileCode: '+86' },
    { labelENG: 'Colombia', labelVIE: 'Colombia', countryMobileCode: '+57' },
    { labelENG: 'Comoros', labelVIE: 'Comoros', countryMobileCode: '+269' },
    {
      labelENG: 'Congo (Congo-Brazzaville)',
      labelVIE: 'Congo',
      countryMobileCode: '+242'
    },
    { labelENG: 'Costa Rica', labelVIE: 'Costa Rica', countryMobileCode: '+506' },
    { labelENG: 'Croatia', labelVIE: 'Croatia', countryMobileCode: '+385' },
    { labelENG: 'Cuba', labelVIE: 'Cuba', countryMobileCode: '+53' },
    { labelENG: 'Cyprus', labelVIE: 'Cyprus', countryMobileCode: '+357' },
    { labelENG: 'Czech Republic', labelVIE: 'Cộng hòa Séc', countryMobileCode: '+420' },
    { labelENG: 'Denmark', labelVIE: 'Đan Mạch', countryMobileCode: '+45' },
    { labelENG: 'Djibouti', labelVIE: 'Djibouti', countryMobileCode: '+253' },
    { labelENG: 'Dominica', labelVIE: 'Dominica', countryMobileCode: '+1-767' },
    {
      labelENG: 'Dominican Republic',
      labelVIE: 'Cộng hòa Dominica',
      countryMobileCode: '+1-809'
    },
    { labelENG: 'Ecuador', labelVIE: 'Ecuador', countryMobileCode: '+593' },
    { labelENG: 'Egypt', labelVIE: 'Ai Cập', countryMobileCode: '+20' }
  ]

  const itemYouAre = [
    { labelENG: 'Retailer', labelVIE: 'Nhà bán lẻ', ID: 1 },
    { labelENG: 'Distributor', labelVIE: 'Nhà phân phối', ID: 2 },
    { labelENG: 'Internal Motul', labelVIE: 'Nhân viên Motul', ID: 3 }
  ]
  const renderCountryOptions = () => {
    return itemRegion.map((region) => ({
      label: region.labelENG,
      value: region.countryMobileCode
    }))
  }

  const renderYouAreOptions = () =>
    itemYouAre.map((youare) => ({
      label: youare.labelENG,
      value: youare.ID
    }))

  const sizemedium = 'medium'
  const sizelarge = 'large'

  const [isRecaptchaVerified, setIsRecaptchaVerified] = useState(false)

  const handleRecaptchaSuccess = () => {
    setIsRecaptchaVerified(true)
  }

  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth <= 425)

  useEffect(() => {
    const handleResize = () => {
      setIsSmallScreen(window.innerWidth <= 425)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <div
      style={{
        position: 'relative',
        height: '100%',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
      {screenPage === 'Start' && (
        <div className="home-page-start">
          <div className="home-page-header-start">
            <div
              className="row"
              style={{
                display: 'flex',
                width: '100%',
                height: '30%',
                justifyContent: 'flex-start'
              }}>
              <div className="col-6">
                <img
                  className="home-page-header-start-img"
                  src="/logo-motul.png"
                  style={{ position: 'absolute' }}
                />
              </div>
              <div
                className="col-6"
                style={{
                  marginTop: '10px',
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'flex-end'
                }}>
                {/* <Radio.Group
                  value={sizemedium}
                  onChange={(e) => handleSelectChangeLanguage(e.target.value)}>
                  <Radio.Button value="Vietnamese">VIE</Radio.Button>
                  <Radio.Button value="English">ENG</Radio.Button>
                </Radio.Group> */}
              </div>
            </div>
            <div className="home-page-header">
              <div style={{ marginTop: 'auto', marginBottom: 'auto' }}>
                <p className="home-page-header-start-title">YOUR FEEDBACK</p>
                <p className="home-page-header-start-title">MOTUL LISTENS</p>
              </div>
            </div>
          </div>
          <div className="home-page-content-start">
            <div className="home-page-content-start-screen">
              <p className="home-page-content-start-screen-title">
                Thank you for choosing MOTUL. We value your opinion and strive to provide the best
                possible service to our customers. Your feedback is essential to us as it provides
                valuable insights into your experience and helps us enhance our offerings.
              </p>
              <p className="home-page-content-start-screen-title">
                We invite you to take a moment to share your thoughts. Your input is crucial in
                helping us maintain our high standards and ensure your continued satisfaction.
              </p>
              <p className="home-page-content-start-screen-title">
                Thank you for your time and for being a valued customer.
              </p>

              <nav>
                <ul className="pagination">
                  <li>
                    <button
                      type="submit"
                      className="btn btn-light"
                      style={{ backgroundColor: '#ed1d24', color: 'white' }}
                      onClick={onChangeScreen('Content')}>
                      Start now
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
          {contactForm1()}
        </div>
      )}
      {screenPage === 'End' && (
        <div className="home-page" style={{ height: '100vh' }}>
          {headerForm()}
          <div className="home-page-content">
            <p className="home-page-content-title" style={{ textAlign: 'center' }}>
              Your feedback has been sent to Motul. We will response as soon as possible. Thank you!
            </p>
            <nav>
              <ul className="pagination">
                <li>
                  <button
                    type="submit"
                    className="btn btn-light"
                    style={{ backgroundColor: '#ed1d24', color: 'white' }}
                    onClick={showModalResubmit}>
                    Submit Other Feedback
                  </button>
                </li>
              </ul>
            </nav>
          </div>
          {contactForm()}
          <Modal
            title="Submit Other Feedback"
            open={isModalOpenResubmit}
            onOk={handleOkResubmit}
            onCancel={handleCancelResubmit}
            centered
            bodyStyle={{ fontSize: '16px' }}
            okText="OK"
            cancelText="Cancel"
            okButtonProps={{ style: { background: '#ed1d24', color: 'white' } }}
            cancelButtonProps={{
              style: { background: 'white', color: 'black', borderColor: 'gray' }
            }}>
            <p>Are you sure to send a new feedback?</p>
          </Modal>
        </div>
      )}
      {screenPage === 'Content' && (
        <div className="home-page">
          {headerForm()}
          <div className="home-page-content">
            <div className="home-page-title-language-selector" style={{ color: 'white' }}>
              {/* <Select
                className="home-page-title-language-selector-header"
                defaultValue={selectedLanguage}
                onChange={handleSelectChangeLanguage}
                options={[
                  {
                    value: 'Vietnamese',
                    label: 'Tiếng Việt'
                  },
                  {
                    value: 'English',
                    label: 'English'
                  }
                ]}
              /> */}
              {isSmallScreen ? (
                <Button onClick={showModal} icon={<ClearOutlined />}></Button>
              ) : (
                <Button onClick={showModal} icon={<ClearOutlined />}>
                  Clear form
                </Button>
              )}
            </div>

            <p style={{ marginLeft: '40px' }}>
              <span>* </span>
              Required
            </p>
            {current === 1 && (
              <div>
                <div className="home-page-content-title">
                  <h5>
                    1. Your name:
                    <span> *</span>
                  </h5>
                  <Input
                    placeholder={inputPlaceholderLanguage}
                    value={inputValuesPage1.nameInput}
                    onChange={(e) => handleInputChange('nameInput', e.target.value)}></Input>
                  {renderNoteNull('nameInput')}
                </div>
                <div className="home-page-content-title">
                  <h5>
                    2. Your country
                    <span> *</span>
                  </h5>
                  <Select
                    size={isSmallScreen ? sizemedium : sizelarge}
                    value={inputValuesPage1.regionInput}
                    fontSize="15px"
                    placeholder={selectPlaceholderLanguage}
                    options={renderCountryOptions(selectedLanguage)} // Tạo options động theo ngôn ngữ
                    className="ant-select-selection"
                    onChange={(value) => {
                      const selectedOption = itemRegion.find(
                        (region) => region.countryMobileCode === value
                      )

                      if (selectedOption) {
                        handleSelectChangeCountry(selectedOption)
                      }
                    }}
                  />

                  {renderNoteNull('regionInput')}
                </div>
                <div className="home-page-content-title">
                  <h5>
                    3. Email:
                    <span> *</span>
                  </h5>
                  <Input
                    placeholder={inputPlaceholderLanguage}
                    value={inputValuesPage1.emailInput}
                    onChange={(e) => handleInputChange('emailInput', e.target.value)}></Input>
                  {renderNoteNull('emailInput')}
                  {inputCheckEmail === false && <p className="note-null">Invalid email format</p>}
                </div>
                <div className="home-page-content-title">
                  <h5>
                    4. Mobile number:
                    <span> *</span>
                  </h5>
                  <div style={{ display: 'flex', gap: '0' }}>
                    <Input value={mobileCountryCode} readOnly style={{ width: '70px' }}></Input>
                    <Input
                      placeholder={inputPlaceholderLanguage}
                      style={{ width: '250px' }}
                      value={inputValuesPage1.phoneInput}
                      onChange={(e) => handleInputChange('phoneInput', e.target.value)}></Input>
                  </div>
                  {renderNoteNull('phoneInput')}
                </div>
                <div className="home-page-content-title">
                  <h5>
                    5. Company name
                    <span> *</span>
                  </h5>
                  <Input
                    placeholder={inputPlaceholderLanguage}
                    value={inputValuesPage1.companyInput}
                    onChange={(e) => handleInputChange('companyInput', e.target.value)}></Input>
                  {renderNoteNull('companyInput')}
                </div>

                <div className="home-page-content-title">
                  <h5>
                    6. You are:
                    <span> *</span>
                  </h5>
                  <Select
                    size={isSmallScreen ? sizemedium : sizelarge}
                    fontSize="15px"
                    value={inputValuesPage1.youareInput}
                    placeholder={selectPlaceholderLanguage}
                    options={renderYouAreOptions(selectedLanguage)}
                    className="ant-select-selection"
                    onChange={(value) => {
                      const selectedOption = itemYouAre.find((youare) => youare.ID === value)

                      if (selectedOption) {
                        handleSelectChangeYouAre(selectedOption)
                      }
                    }}
                  />

                  {renderNoteNull('youareInput')}
                </div>
                <nav>
                  <ul className="pagination">
                    <li>
                      <button
                        className="page-link"
                        style={{ backgroundColor: 'white', color: 'black' }}
                        onClick={onChangeScreen('Start')}>
                        Previous
                      </button>
                    </li>
                    <li>
                      <button
                        className="page-link"
                        style={{ backgroundColor: '#ed1d24', color: 'white' }}
                        onClick={onChangePage(current + 1)}>
                        Next
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
            {current === 2 && (
              <div>
                <div className="home-page-content-title">
                  <div className="feedback-topic-radio-container">
                    <h5>
                      7. Feedback topic
                      <span> *</span>
                    </h5>
                    <Radio.Group className="home-page-radio" onChange={onChangeValue} value={value}>
                      <Space direction="vertical">
                        <Radio className="home-page-content-radio" value={1}>
                          Product
                        </Radio>
                        <Radio className="home-page-content-radio" value={2}>
                          Service
                        </Radio>
                        <Radio className="home-page-content-radio" value={3}>
                          Promotion program
                        </Radio>
                        <Radio className="home-page-content-radio" value={4}>
                          Others
                        </Radio>
                      </Space>
                    </Radio.Group>
                    {renderRadioNull(value)}
                  </div>
                </div>
                {value === 1 && (
                  <div>
                    <div className="home-page-content-title">
                      <h5>8. Product Name:</h5>
                      <Input
                        placeholder={inputPlaceholderLanguage}
                        value={inputValuesPage2.productInput}
                        onChange={(e) => handleInputChange('productInput', e.target.value)}></Input>
                    </div>
                    <div className="home-page-content-title">
                      <h5>9. Quantity:</h5>
                      <Input
                        placeholder={inputPlaceholderLanguage}
                        value={inputValuesPage2.quantityInput}
                        onChange={(e) =>
                          handleInputChange('quantityInput', e.target.value)
                        }></Input>
                    </div>
                    <div className="home-page-content-title">
                      <h5>10. Batch number:</h5>
                      <Input
                        placeholder={inputPlaceholderLanguage}
                        value={inputValuesPage2.batchNumberInput}
                        onChange={(e) =>
                          handleInputChange('batchNumberInput', e.target.value)
                        }></Input>
                    </div>
                    <div className="home-page-content-title">
                      <h5>11. Manufacturing date:</h5>
                      <Input
                        placeholder={inputPlaceholderLanguage}
                        value={inputValuesPage2.manufacturingDateInput}
                        onChange={(e) =>
                          handleInputChange('manufacturingDateInput', e.target.value)
                        }></Input>
                    </div>
                  </div>
                )}
                <nav>
                  <ul className="pagination">
                    <li>
                      {current !== 1 && (
                        <button
                          className="page-link"
                          style={{ backgroundColor: 'white', color: 'black' }}
                          onClick={onChangePage(current - 1)}>
                          Previous
                        </button>
                      )}
                    </li>
                    <li>
                      {current !== 4 && (
                        <button
                          className="page-link"
                          style={{ backgroundColor: '#ed1d24', color: 'white' }}
                          onClick={onChangePage(current + 1)}>
                          Next
                        </button>
                      )}
                    </li>
                  </ul>
                </nav>
              </div>
            )}
            {current === 3 && (
              <div>
                {value === 1 && (
                  <div>
                    <div className="home-page-content-title">
                      <h5>
                        12. Attachment (Word, Excel, PDF, Picture, Video, max 10MB/file, max 5
                        files):
                      </h5>
                      <Upload {...propsUpload}>
                        <Button icon={<UploadOutlined />}>Upload file</Button>
                      </Upload>
                    </div>
                    <div className="home-page-content-title">
                      <h5>
                        13. Issue description:
                        <span> *</span>
                      </h5>
                      <TextArea
                        autoSize={{ minRows: 3, maxRows: 3 }}
                        onChange={(e) => handleInputChange('issueDescriptionInput', e.target.value)}
                        maxLength={255}
                        value={inputValuesPage3.issueDescriptionInput}
                        placeholder={inputPlaceholderLanguage}
                      />
                      {renderNoteNull('issueDescriptionInput')}
                    </div>
                    <div className="home-page-content-title">
                      <h5>
                        14. Your request/suggestion
                        <span> *</span>
                      </h5>
                      <TextArea
                        autoSize={{ minRows: 3, maxRows: 3 }}
                        onChange={(e) => handleInputChange('requestInput', e.target.value)}
                        maxLength={255}
                        value={inputValuesPage3.requestInput}
                        placeholder={inputPlaceholderLanguage}
                      />
                      {renderNoteNull('requestInput')}
                    </div>
                  </div>
                )}
                {(value === 2 || value === 3 || value === 4) && (
                  <div>
                    <div className="home-page-content-title">
                      <h5>
                        8. Attachment (Word, Excel, PDF, Picture, Video, max 10MB/file, max 5
                        files):
                      </h5>
                      <Upload {...propsUpload}>
                        <Button icon={<UploadOutlined />}>Upload file</Button>
                      </Upload>
                    </div>
                    <div className="home-page-content-title">
                      <h5>
                        9. Issue description:
                        <span> *</span>
                      </h5>
                      <TextArea
                        autoSize={{ minRows: 3, maxRows: 3 }}
                        onChange={(e) => handleInputChange('issueDescriptionInput', e.target.value)}
                        value={inputValuesPage3.issueDescriptionInput}
                        maxLength={255}
                        placeholder={inputPlaceholderLanguage}
                      />
                      {renderNoteNull('issueDescriptionInput')}
                    </div>
                    <div className="home-page-content-title">
                      <h5>
                        10. Your request/suggestion:
                        <span> *</span>
                      </h5>
                      <TextArea
                        autoSize={{ minRows: 3, maxRows: 3 }}
                        onChange={(e) => handleInputChange('requestInput', e.target.value)}
                        value={inputValuesPage3.requestInput}
                        maxLength={255}
                        placeholder={inputPlaceholderLanguage}
                      />
                      {renderNoteNull('requestInput')}
                      <br></br>
                      <Checkbox onChange={handleCheckboxChange}>
                        I have read and agree to{' '}
                        <span className="terms-policy" onClick={showModalPolicy}>
                          Motul Asia Pacific Pte. Ltd.’s Terms of Service &
                        </span>{' '}
                        <span className="privacy-policy" onClick={showModalPolicy}>
                          Privacy Policy
                        </span>
                      </Checkbox>
                      {renderNoteNull('policyChecked')}
                    </div>
                  </div>
                )}

                <ReCAPTCHA
                  className="home-page-captcha"
                  sitekey="6LfNFs4nAAAAADWqU8JwkeJF7ZQ6Hqg1ga4kBiDj"
                  onChange={handleRecaptchaSuccess}
                />
                {renderCaptcha()}
                <nav>
                  <ul className="pagination">
                    <li>
                      <button className="page-link" onClick={onChangePage(current - 1)}>
                        Previous
                      </button>
                    </li>
                    <li>
                      <button
                        type="submit"
                        className="btn btn-light"
                        style={{ backgroundColor: '#ed1d24', color: 'white' }}
                        onClick={handleSubmit}>
                        Submit
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}

            <Modal
              title="Terms of Service & Privacy Policy"
              open={isModalOpenPolicy}
              onCancel={handleCancelModalPolicy}
              bodyStyle={{ fontSize: '16px' }}
              centered
              width={'80%'}
              footer={null}
              headerStyle={{ color: '#ed1d24', fontWeight: 'bold' }}>
              <h5>1. GENERAL INFORMATION</h5>
              <p>
                This website, referred to as “the Site”, is owned and edited by{' '}
                <strong>MOTUL ASIA PACIFIC PTE. LTD.</strong>, referred to as “MOTUL”, “us”, “we”,
                and “our” in these Terms of Use.
              </p>
              <p>
                These Terms of Use apply to any website, platforms, webpage, and application that
                are owned and edited by MOTUL and its group of companies.
              </p>
              <p>IMPORTANT NOTICE:</p>
              <p>
                Your use of the Site is subject to the following Terms of use (“Terms of Use”) that
                includes the following Content Terms and Conditions (“Content Terms and Conditions”)
                and the following Privacy and Cookies Policy (“Privacy and Cookies Policy”) as well
                as to all applicable laws, rules, acts, and regulations.
              </p>
              <p>
                PLEASE READ THESE TERMS OF USE AS WELL AS THE CONTENT TERMS AND CONDITIONS AND THE
                PRIVACY AND COOKIES POLICIES CAREFULLY BEFORE USING THE SITE, AS THEY EXPLAIN HOW
                YOU ARE LICENSED TO USE THE SITE. IF YOU HAVE QUERIES CONCERNING THESE TERMS OF USE
                YOU MAY CONTACT US AT <a href="mailto:privacy@MOTUL.com">privacy@MOTUL.com</a>
              </p>
              <p>
                BY USING MOTUL YOU ARE TELLING US THAT YOU ACCEPT AND AGREE TO BE BOUND BY THESE
                TERMS OF USE, THE CONTENT TERMS AND POLICIES AND THE PRIVACY AND COOKIES POLICIES.
                IF YOU DO NOT ACCEPT OR UNDERSTAND THESE TERMS OF USE OR ANY PART OF THEM, YOU
                SHOULD NOT USE OR ACCESS THE SITE OR ANY PART OF IT. THESE TERMS OF USE FORM A
                LEGALLY BINDING AGREEMENT.
              </p>
              <p>
                IF YOU ARE UNDER THE AGE OF 18 AND DO NOT UNDERSTAND THIS DOCUMENT PLEASE ASK A
                PARENT OR GUARDIAN TO EXPLAIN ITS MEANING TO YOU. IF YOU ARE UNDER THE AGE OF 13 YOU
                MAY NOT USE THE SITE.
              </p>
              <p>
                When using the Site you are expected to comply with these Terms of Use, and we may,
                in addition to any other legal right or remedy, revoke your access or delete the
                content you uploaded for any breach of these Terms of Use.
              </p>
              <p>
                We may update the Terms of Use from time to time and will bring any updates to your
                attention. Your continued use of the Site will be deemed your acceptance of any
                update to the Terms of Use.{' '}
              </p>
              <p>Publisher manager : Theodo, 48 boulevard des Batignolles, 75017 Paris </p>
            </Modal>
            <Modal
              title="Clear Form"
              open={isModalOpen}
              onOk={handleOk}
              onCancel={handleCancel}
              centered
              bodyStyle={{ fontSize: '16px' }}
              okText="Clear Form"
              cancelText="Cancel"
              okButtonProps={{ style: { background: '#ed1d24', color: 'white' } }}
              cancelButtonProps={{
                style: { background: 'white', color: 'black', borderColor: 'gray' }
              }}>
              <p>
                Clearing form will permanently erase any information you have entered. Are you sure
                you want to proceed?
              </p>
            </Modal>
          </div>
          {contactForm()}
        </div>
      )}
    </div>
  )
}

export default Init
