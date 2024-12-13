import React, { useEffect, useState } from 'react'
import { Button, Checkbox, Input, Modal, Radio, Select, Space, Upload } from 'antd'
import { ClearOutlined, UploadOutlined } from '@ant-design/icons'
import TextArea from 'antd/es/input/TextArea'
import axios from 'axios'
import ReCAPTCHA from 'react-google-recaptcha'
import { fileToBase64 } from '../../common/helpers'
import { useUI } from '../../common/UIProvider'
import MAP_Button from '../Layout/MAP_Button'
import MAP_Footer from '../Layout/MAP_Footer'
import MAP_Header from '../Layout/MAP_Header'
import MAP_Input from '../Layout/MAP_Input'
import MAP_Select from '../Layout/MAP_Select'

const FeedbackForm = () => {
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
      codeInput: null,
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

  const [inputValuesPage1, setInputValuesPage1] = useState({
    nameInput: null,
    phoneInput: null,
    codeInput: null,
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

  const handleAutoFillData = async () => {
    await setInputValuesPage1({
      nameInput: 'Nguyen Van A',
      phoneInput: '123456879',
      codeInput: '+1',
      emailInput: 'email@gmail.com',
      regionInput: 'Canada',
      companyInput: 'SBT',
      youareInput: 'Retailer'
    })
    console.log('Data autofilled!')
  }

  const handleConsoleLog = () => {
    console.log(inputValuesPage1)
  }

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

  const handleCheckboxChange = (e) => {
    console.log(e.target.checked)
    setInputValuesPage3({
      ...inputValuesPage3,
      policyChecked: e.target.checked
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
      setCurrentPage(5)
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
        const warningMessage = 'Allowed file type: Word, Excel, PDF, Picture, Video'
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

  const handleInputChange = (fieldName, value) => {
    if (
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
      setInputValuesPage3({
        ...inputValuesPage3,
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
        setInputDisplayStatusPage3({
          ...inputDisplayStatusPage3,
          [fieldName]: true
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

  const [currentPage, setCurrentPage] = useState(0)

  const handleChangePage = (page) => () => {
    if (page < 2) {
      setCurrentPage(page)
    } else if (page === 2) {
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
        !isEmailValid
      ) {
        console.log('No Valid')
        return
      } else {
        setCurrentPage(page)
      }
    }
    if (page === 3) {
      setShowNotePage2(true)
      setCurrentPage(page)
    }
  }

  const itemRadio = [
    { label: 'Product', value: 1 },
    { label: 'Service', value: 2 },
    { label: 'Promotion program', value: 3 },
    { label: 'Others', value: 4 }
  ]

  const itemRegion = [
    { label: 'Afghanistan', value: '+93' },
    { label: 'Albania', value: '+355' },
    { label: 'Algeria', value: '+213' },
    { label: 'Andorra', value: '+376' },
    { label: 'Angola', value: '+244' },
    { label: 'Antigua and Barbuda', value: '+1-268' },
    { label: 'Argentina', value: '+54' },
    { label: 'Armenia', value: '+374' },
    { label: 'Australia', value: '+61' },
    { label: 'Austria', value: '+43' },
    { label: 'Azerbaijan', value: '+994' },
    { label: 'Bahamas', value: '+1-242' },
    { label: 'Bahrain', value: '+973' },
    { label: 'Bangladesh', value: '+880' },
    { label: 'Barbados', value: '+1-246' },
    { label: 'Belarus', value: '+375' },
    { label: 'Belgium', value: '+32' },
    { label: 'Belize', value: '+501' },
    { label: 'Benin', value: '+229' },
    { label: 'Bhutan', value: '+975' },
    { label: 'Bolivia', value: '+591' },
    { label: 'Bosnia and Herzegovina', value: '+387' },
    { label: 'Botswana', value: '+267' },
    { label: 'Brazil', value: '+55' },
    { label: 'Brunei', value: '+673' },
    { label: 'Bulgaria', value: '+359' },
    { label: 'Burkina Faso', value: '+226' },
    { label: 'Burundi', value: '+257' },
    { label: 'Cabo Verde', value: '+238' },
    { label: 'Cambodia', value: '+855' },
    { label: 'Cameroon', value: '+237' },
    { label: 'Canada', value: '+1' },
    { label: 'Central African Republic', value: '+236' },
    { label: 'Chad', value: '+235' },
    { label: 'Chile', value: '+56' },
    { label: 'China', value: '+86' },
    { label: 'Colombia', value: '+57' },
    { label: 'Comoros', value: '+269' },
    { label: 'Congo (Congo-Brazzaville)', value: '+242' },
    { label: 'Costa Rica', value: '+506' },
    { label: 'Croatia', value: '+385' },
    { label: 'Cuba', value: '+53' },
    { label: 'Cyprus', value: '+357' },
    { label: 'Czech Republic', value: '+420' },
    { label: 'Denmark', value: '+45' },
    { label: 'Djibouti', value: '+253' },
    { label: 'Dominica', value: '+1-767' },
    { label: 'Dominican Republic', value: '+1-809' },
    { label: 'Ecuador', value: '+593' },
    { label: 'Egypt', value: '+20' }
  ]

  const itemYouAre = [
    { label: 'Retailer', value: '1' },
    { label: 'Distributor', value: '2' },
    { label: 'Internal Motul', value: '3' }
  ]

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
      {currentPage === 0 && (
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
                }}></div>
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
                    <MAP_Button
                      content="Start now"
                      type="red"
                      func={handleChangePage(currentPage + 1)}></MAP_Button>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
          <MAP_Footer type={'start'}></MAP_Footer>
        </div>
      )}
      {currentPage === 4 && (
        <div className="home-page" style={{ height: '100vh' }}>
          <MAP_Header></MAP_Header>
          <div className="home-page-content">
            <p className="home-page-content-title" style={{ textAlign: 'center' }}>
              Your feedback has been sent to Motul. We will response as soon as possible. Thank you!
            </p>
            <nav>
              <ul className="pagination">
                <li>
                  <MAP_Button
                    content="Submit Other Feedback"
                    type="white"
                    func={showModalResubmit}></MAP_Button>
                </li>
              </ul>
            </nav>
          </div>
          <MAP_Footer type={'content'}></MAP_Footer>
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
      {currentPage > 0 && currentPage < 4 && (
        <div className="home-page">
          <MAP_Header></MAP_Header>
          <div className="home-page-content">
            <div className="home-page-title-language-selector" style={{ color: 'white' }}>
              <Button onClick={handleConsoleLog} icon={<ClearOutlined />}>
                Log
              </Button>
              <Button onClick={handleAutoFillData} icon={<ClearOutlined />}>
                Auto fill
              </Button>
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
            {currentPage === 1 && (
              <div>
                <MAP_Input
                  question="1. Your name:"
                  required={true}
                  field="nameInput"
                  value={inputValuesPage1}
                  handleInputChange={handleInputChange}
                  renderNoteNull={renderNoteNull}></MAP_Input>

                <MAP_Select
                  question="2. Your country:"
                  required={true}
                  field="regionInput"
                  value={inputValuesPage1}
                  handleInputChange={handleInputChange}
                  renderNoteNull={renderNoteNull}
                  setInputValuesPage1={setInputValuesPage1}
                  array={itemRegion}></MAP_Select>

                <MAP_Input
                  question="3. Email:"
                  required={true}
                  field="emailInput"
                  value={inputValuesPage1}
                  handleInputChange={handleInputChange}
                  renderNoteNull={renderNoteNull}
                  inputCheckEmail={inputCheckEmail}></MAP_Input>

                <MAP_Input
                  question="4. Mobile number:"
                  required={true}
                  field="phoneInput"
                  value={inputValuesPage1}
                  handleInputChange={handleInputChange}
                  renderNoteNull={renderNoteNull}
                  inputCheckEmail={inputCheckEmail}></MAP_Input>

                <MAP_Input
                  question="5. Company name"
                  required={true}
                  field="companyInput"
                  value={inputValuesPage1}
                  handleInputChange={handleInputChange}
                  renderNoteNull={renderNoteNull}></MAP_Input>

                <MAP_Select
                  question="6. You are:"
                  required={true}
                  field="youareInput"
                  value={inputValuesPage1}
                  handleInputChange={handleInputChange}
                  renderNoteNull={renderNoteNull}
                  setInputValuesPage1={setInputValuesPage1}
                  array={itemYouAre}></MAP_Select>

                <nav>
                  <ul className="pagination">
                    <li>
                      <MAP_Button
                        content="Previous"
                        type="white"
                        func={handleChangePage(currentPage - 1)}></MAP_Button>
                    </li>
                    <li>
                      <MAP_Button
                        content="Next"
                        type="red"
                        func={handleChangePage(currentPage + 1)}></MAP_Button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
            {currentPage === 2 && (
              <div>
                <div className="home-page-content-title">
                  <div className="feedback-topic-radio-container">
                    <h5>
                      7. Feedback topic
                      <span> *</span>
                    </h5>
                    <Radio.Group className="home-page-radio" onChange={onChangeValue} value={value}>
                      <Space direction="vertical">
                        {itemRadio.map((option) => (
                          <Radio
                            className="home-page-content-radio"
                            value={option.value}
                            key={option.value}>
                            {option.label}
                          </Radio>
                        ))}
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
                      {currentPage !== 1 && (
                        <MAP_Button
                          content="Previous"
                          type="white"
                          func={handleChangePage(currentPage - 1)}></MAP_Button>
                      )}
                    </li>
                    <li>
                      {currentPage !== 4 && (
                        <MAP_Button
                          content="Next"
                          type="red"
                          func={handleChangePage(currentPage + 1)}></MAP_Button>
                      )}
                    </li>
                  </ul>
                </nav>
              </div>
            )}
            {currentPage === 3 && (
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
                      <MAP_Button
                        content="Previous"
                        type="white"
                        func={handleChangePage(currentPage - 1)}></MAP_Button>
                    </li>
                    <li>
                      <MAP_Button content="Submit" type="red" func={handleSubmit}></MAP_Button>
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
          <MAP_Footer type={'content'}></MAP_Footer>
        </div>
      )}
    </div>
  )
}

export default FeedbackForm
