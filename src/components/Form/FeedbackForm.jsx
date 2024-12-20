import React, { useEffect, useState } from 'react'
import { Button, Checkbox, Modal, Radio, Space, Upload } from 'antd'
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
import MAP_DatePicker from '../Layout/MAP_DatePicker'
import { getItemsPublicService } from '../../common/services'
import lists from '../../common/lists'
import MAP_TextArera from '../Layout/MAP_TextArera'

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
  const [inputDisplayStatusPage3] = useState({
    issueDescriptionInput: false,
    requestInput: false
  })

  const selectedNull = 'This field is required'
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
    youareInput: null
  })
  const [inputValuesPage2, setInputValuesPage2] = useState({
    productInput: null,
    quantityInput: null,
    batchNumberInput: null,
    manufacturingDateInput: '',
    issueDescriptionInput: null,
    requestInput: null
  })
  const [inputValuesPage3, setInputValuesPage3] = useState({
    policyChecked: false
  })

  const handleAutoFillData = () => {
    setInputValuesPage1({
      nameInput: 'Đình Thảo An',
      phoneInput: '094123456',
      codeInput: '84',
      emailInput: 'example@gmail.com',
      regionInput: 'Vietnamese',
      companyInput: 'SBT',
      youareInput: 'Retailer'
    })
    setValue(1)
    setInputValuesPage2({
      productInput: 'MOTUL MOTYLGEAR 75W-85',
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

  const showModalPolicy = () => {
    setIsModalOpenPolicy(true)
  }

  const handleCancelModalPolicy = () => {
    setIsModalOpenPolicy(false)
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
      !inputValuesPage2.issueDescriptionInput ||
      !inputValuesPage2.requestInput ||
      !inputValuesPage3.policyChecked ||
      !isRecaptchaVerified
    ) {
      ui.notiWarning('Please complete the required fields')
      return
    } else {
      setCurrentPage(4)
      ui.notiSuccess('Submit successfully')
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

  const getDataCountrySharepoint = async () => {
    try {
      const result = await getItemsPublicService(lists['MAP-Country'])
      const formattedData = result.value.map((item) => ({
        label: item.Name_ENG,
        value: item.Name_ENG,
        num_code: item.Number_Code
      }))
      await setDataCountry(formattedData)
    } catch (error) {
      console.error('Error fetching dataCountry:', error)
    }
  }
  const getDataPolicySharepoint = async () => {
    try {
      const result = await getItemsPublicService(lists['MAP-Policy'])
      await setDataPolicy(result.value)
    } catch (error) {
      console.error('Error fetching dataCountry:', error)
    }
  }
  const getDataTypeUserSharepoint = async () => {
    try {
      const result = await getItemsPublicService(lists['MAP-TypeUser'])
      const formattedData = result.value.map((item) => ({
        label: item.Name_ENG,
        value: item.ID
      }))
      await setDataTypeUser(formattedData)
    } catch (error) {
      console.error('Error fetching dataCountry:', error)
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      await getDataCountrySharepoint()
      await getDataTypeUserSharepoint()
      await getDataPolicySharepoint()
    }
    fetchData()
  }, [])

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
        phoneNumber: `+${inputValuesPage1.codeInput}${inputValuesPage1.phoneInput}`,
        mail: inputValuesPage1.emailInput,
        region: inputValuesPage1.regionInput,
        youareInput: inputValuesPage1.youareInput,
        company: inputValuesPage1.companyInput,
        productChoiceInput: valueToTextMapping[value] || value,
        productInput: inputValuesPage2.productInput,
        quantityInput: inputValuesPage2.quantityInput,
        batchNumberInput: inputValuesPage2.batchNumberInput,
        manufacturingDateInput: inputValuesPage2.manufacturingDateInput,
        issueDescriptionInput: inputValuesPage2.issueDescriptionInput,
        requestInput: inputValuesPage2.requestInput,
        attachmentsbase64: uploadbase64
      }

      const response = await axios({
        url: 'https://prod-25.southeastasia.logic.azure.com:443/workflows/4aa3cdc8d5d749c0bd22f0679e270df8/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=egigN_pwNEEbUKlosTOZL3NcZFSf6n6DyiNvbVHWiJU',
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

  const [inputCheckEmail, setInputCheckEmail] = useState()

  const handleCheckInputEmail = (email) => {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    setInputCheckEmail(emailPattern.test(email))
    return emailPattern.test(email)
  }

  const onChangeDatePicker = (date, dateString) => {
    handleInputChange('manufacturingDateInput', dateString)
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

  const itemRadioLine1 = [
    { label: 'Product', value: 1 },
    { label: 'Promotion program', value: 3 }
  ]
  const itemRadioLine2 = [
    { label: 'Service', value: 2 },
    { label: 'Others', value: 4 }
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
                paddingLeft: 0,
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
              <ul
                className="pagination"
                style={{ width: '100%', display: 'flex', justifyContent: 'center', padding: '0' }}>
                <MAP_Button
                  content="Submit Other Feedback"
                  type="red"
                  func={showModalResubmit}></MAP_Button>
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
              <Button onClick={handleAutoFillData}>Auto fill data (for DEV)</Button>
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
              <div className="container">
                <div className="row">
                  <div className="col-sm-6">
                    <MAP_Input
                      question="1. Your name:"
                      required={true}
                      field="nameInput"
                      value={inputValuesPage1}
                      handleInputChange={handleInputChange}
                      renderNoteNull={renderNoteNull}
                      tabIndex={1}></MAP_Input>

                    <MAP_Input
                      question="3. Email:"
                      required={true}
                      field="emailInput"
                      value={inputValuesPage1}
                      handleInputChange={handleInputChange}
                      renderNoteNull={renderNoteNull}
                      inputCheckEmail={inputCheckEmail}
                      tabIndex={3}></MAP_Input>

                    <MAP_Select
                      question="5. You are:"
                      required={true}
                      field="youareInput"
                      value={inputValuesPage1}
                      handleInputChange={handleInputChange}
                      renderNoteNull={renderNoteNull}
                      setInputValuesPage1={setInputValuesPage1}
                      array={dataTypeUser}
                      tabIndex={5}></MAP_Select>
                  </div>
                  <div className="col-sm-6">
                    <MAP_Select
                      question="2. Your country:"
                      required={true}
                      field="regionInput"
                      value={inputValuesPage1}
                      handleInputChange={handleInputChange}
                      renderNoteNull={renderNoteNull}
                      setInputValuesPage1={setInputValuesPage1}
                      array={dataCountry}
                      tabIndex={2}></MAP_Select>
                    <MAP_Input
                      question="4. Mobile number:"
                      required={true}
                      field="phoneInput"
                      value={inputValuesPage1}
                      handleInputChange={handleInputChange}
                      renderNoteNull={renderNoteNull}
                      inputCheckEmail={inputCheckEmail}
                      tabIndex={4}></MAP_Input>
                    <MAP_Input
                      question="6. Company name"
                      required={true}
                      field="companyInput"
                      value={inputValuesPage1}
                      handleInputChange={handleInputChange}
                      renderNoteNull={renderNoteNull}
                      tabIndex={6}></MAP_Input>
                  </div>
                </div>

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
                <div className="home-page-content-title-col-12">
                  <div className="feedback-topic-radio-container">
                    <h5>
                      7. Feedback topic
                      <span> *</span>
                    </h5>

                    <Radio.Group className="home-page-radio" onChange={onChangeValue} value={value}>
                      <div className="container">
                        <div className="row">
                          <div className="col 6">
                            <Space
                              direction="vertical"
                              style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                              {itemRadioLine1.map((option) => (
                                <Radio
                                  style={{
                                    paddingLeft: '20%',
                                    width: '100%'
                                  }}
                                  className="home-page-content-radio"
                                  value={option.value}
                                  key={option.value}>
                                  {option.label}
                                </Radio>
                              ))}
                            </Space>
                          </div>
                          <div className="col 6">
                            <Space
                              direction="vertical"
                              style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
                              {itemRadioLine2.map((option) => (
                                <Radio
                                  style={{
                                    paddingLeft: '20%',
                                    width: '100%'
                                  }}
                                  className="home-page-content-radio"
                                  value={option.value}
                                  key={option.value}>
                                  {option.label}
                                </Radio>
                              ))}
                            </Space>
                          </div>
                        </div>
                      </div>
                    </Radio.Group>
                    {renderRadioNull(value)}
                  </div>
                </div>
                <MAP_TextArera
                  question="8. Issue description (max 255 characters):"
                  required={true}
                  field="issueDescriptionInput"
                  value={inputValuesPage2}
                  handleInputChange={handleInputChange}
                  renderNoteNull={renderNoteNull}
                  tabIndex={8}></MAP_TextArera>
                <MAP_TextArera
                  question="9. Your request/suggestion (max 255 characters):"
                  required={true}
                  field="requestInput"
                  value={inputValuesPage2}
                  handleInputChange={handleInputChange}
                  renderNoteNull={renderNoteNull}
                  tabIndex={10}></MAP_TextArera>
                {value === 1 && (
                  <div className="container">
                    <div className="row" style={{ paddingLeft: 0 }}>
                      <div className="col-6">
                        <MAP_Input
                          question="10. Product Name:"
                          required={false}
                          field="productInput"
                          value={inputValuesPage2}
                          handleInputChange={handleInputChange}
                          tabIndex={10}></MAP_Input>
                        <MAP_Input
                          question="12. Batch number:"
                          required={false}
                          field="batchNumberInput"
                          value={inputValuesPage2}
                          handleInputChange={handleInputChange}
                          tabIndex={12}></MAP_Input>
                      </div>
                      <div className="col-6">
                        <MAP_Input
                          question="11. Quantity:"
                          required={false}
                          field="quantityInput"
                          value={inputValuesPage2}
                          handleInputChange={handleInputChange}
                          tabIndex={11}></MAP_Input>

                        <MAP_DatePicker
                          question="13. Manufacturing date:"
                          required={false}
                          field="manufacturingDateInput"
                          value={inputValuesPage2}
                          onChangeDatePicker={onChangeDatePicker}
                          tabIndex={13}></MAP_DatePicker>
                      </div>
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
                <div>
                  <div className="home-page-content-title-col-12">
                    <h5>
                      {value === 1 ? '13. Attachment' : '10. Attachment'} (Word, Excel, PDF,
                      Picture, Video, max 10MB/file, max 5 files):
                    </h5>
                    <Upload {...propsUpload}>
                      <Button icon={<UploadOutlined />}>Upload file</Button>
                    </Upload>
                    <br></br>
                    <Checkbox onChange={handleCheckboxChange}>
                      I have read and agree to{' '}
                      <span className="terms-policy" onClick={handleSpanPolicyClick}>
                        Motul Asia Pacific Pte. Ltd.’s Terms of Service &
                      </span>{' '}
                      <span className="privacy-policy" onClick={handleSpanPolicyClick}>
                        Privacy Policy
                      </span>
                    </Checkbox>

                    {renderNoteNull('policyChecked')}
                  </div>
                </div>

                <ReCAPTCHA
                  className="home-page-captcha"
                  sitekey="6LeZIJ0qAAAAAJyPudECJr1C0GzDD1GZxjzFfn2V"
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
              style={{ paddingTop: '20px', paddingBottom: '20px' }}
              bodyStyle={{ fontSize: '15px', maxHeight: '80vh', overflowY: 'auto' }} // Thêm scroll cho nội dung dài
              centered
              width={'90%'}
              footer={null}
              headerStyle={{ color: '#ed1d24', fontWeight: 'bold' }}>
              {dataPolicy
                .sort((a, b) => a.Order0 - b.Order0)
                .map((policy, index) => (
                  <div key={index}>
                    <h5 style={{ marginBottom: '10px' }}>
                      {`${policy.Order0}. ${policy.PolicyName}`}
                    </h5>
                    <div dangerouslySetInnerHTML={{ __html: `${policy.Description}` }}></div>
                  </div>
                ))}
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
