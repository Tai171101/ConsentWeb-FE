import React, { useEffect, useState } from 'react'
import { Button, Input, Modal, Radio, Select, Space, Upload } from 'antd'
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

  const [selectedLanguage, setSelectedLanguage] = useState('Vietnamese')
  const [selectedPlaceholderLanguage, setSelectedPlaceholderLanguage] = useState(
    'Nhập câu trả lời của bạn'
  )
  const [selectedNull, setSelectedNull] = useState('Câu hỏi này là bắt buộc.')
  const [value, setValue] = useState(0)
  const [showNotePage1, setShowNotePage1] = useState(false)
  const [showNotePage2, setShowNotePage2] = useState(false)
  const [showNotePage3, setShowNotePage3] = useState(false)

  const [inputValuesPage1, setInputValuesPage1] = useState({
    nameInput: '',
    phoneInput: '',
    emailInput: '',
    regionInput: '',
    companyInput: ''
  })
  const [inputValuesPage2, setInputValuesPage2] = useState({
    productInput: '',
    lotNumberInput: '',
    quantityInput: ''
  })
  const [inputValuesPage3, setInputValuesPage3] = useState({
    issueDescriptionInput: '',
    requestInput: ''
  })

  const handleSelectChangeLanguage = (value) => {
    setSelectedLanguage(value)
    if (value === 'Vietnamese') {
      setSelectedPlaceholderLanguage('Nhập câu trả lời của bạn')
      setSelectedNull('Câu trả lời bắt buộc.')
    } else if (value === 'English') {
      setSelectedPlaceholderLanguage('Enter your answer')
      setSelectedNull('Answer is required.')
    }
  }

  const handleSelectChangeCountry = (value) => {
    setInputValuesPage1({
      ...inputValuesPage1,
      ['regionInput']: value
    })
  }

  const handleSubmit = () => {
    setShowNotePage3(true)
    if (
      !inputValuesPage3.issueDescriptionInput ||
      !inputValuesPage3.requestInput ||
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
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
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
          selectedLanguage === 'Vietnamese'
            ? `Bạn chỉ có thể tải lên tối đa ${maxFileCount} tệp`
            : `You can only upload up to ${maxFileCount} files`
        ui.notiWarning(warningMessage)
        return false
      }

      if (!isValidFormat) {
        const warningMessage =
          selectedLanguage === 'Vietnamese'
            ? 'Loại tệp cho phép: Word, Excel, PowerPoint, PDF, Hình ảnh, Video'
            : 'Allowed file type: Word, Excel, PowerPoint, PDF, Picture, Video'
        ui.notiWarning(warningMessage)
        return false
      }

      if (!isValidSize) {
        const warningMessage =
          selectedLanguage === 'Vietnamese'
            ? 'Kích thước tệp tối đa là 10MB'
            : 'Maximum file size is 10MB'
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
        lotNumberInput: inputValuesPage2.lotNumberInput,
        quantityInput: inputValuesPage2.quantityInput,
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
        inputName === 'lotNumberInput' ||
        inputName === 'quantityInput'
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
      inputName === 'lotNumberInput' ||
      inputName === 'quantityInput'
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
      inputName === 'lotNumberInput' ||
      inputName === 'quantityInput'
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
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    setInputCheckEmail(emailPattern.test(email))
    return emailPattern.test(email)
  }

  const renderNoteNull = (inputName) => {
    if (
      inputName === 'nameInput' ||
      inputName === 'emailInput' ||
      inputName === 'regionInput' ||
      inputName === 'companyInput'
    ) {
      if (showNotePage1 && !inputValuesPage1[inputName]) {
        return <p className="note-null">{selectedNull}</p>
      }
    }
    if (
      inputName === 'productInput' ||
      inputName === 'lotNumberInput' ||
      inputName === 'quantityInput'
    ) {
      if (showNotePage2 && !inputValuesPage2[inputName]) {
        return <p className="note-null">{selectedNull}</p>
      }
    }
    if (inputName === 'issueDescriptionInput' || inputName === 'requestInput') {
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
          {selectedLanguage === 'Vietnamese'
            ? 'Vui lòng xác nhận rằng bạn không phải là một robot.'
            : 'Please verify that you are not a robot.'}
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
      if (value === 1) {
        if (
          !inputValuesPage2.productInput ||
          !inputValuesPage2.lotNumberInput ||
          !inputValuesPage2.quantityInput
        ) {
          console.log('No Valid')
          return
        } else {
          setCurrent(newPage)
        }
      } else if (value === 2 || value === 3 || value === 4) {
        setCurrent(newPage)
      } else {
        return
      }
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
        <p>{selectedLanguage === 'Vietnamese' ? 'Thông tin liên hệ:' : 'Contact us:'}</p>
        <p style={{ fontWeight: 'bold' }}>
          {selectedLanguage === 'Vietnamese'
            ? 'CÔNG TY CỔ PHẦN DẦU NHỚT VÀ HÓA CHẤT VIỆT NAM '
            : 'Vietnam Lubricants & Chemicals J/S Company (Vilube Corp.)'}
        </p>
        <p>
          {selectedLanguage === 'Vietnamese'
            ? 'Địa chỉ: Lầu 29, Tòa nhà Pearl Plaza, 561A Điện Biên Phủ, Phường 25, Quận Bình Thạnh, Thành phố Hồ Chí Minh, Việt Nam'
            : 'Pearl Plaza Building, 29th Fl, 561A Dien Bien Phu Street, Ward 25,'}
        </p>
        <p>
          {selectedLanguage === 'Vietnamese'
            ? 'Hotline : +84 (28) 3513 6026'
            : 'Hotline : +84 (28) 3513 6026'}
        </p>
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
        <p>{selectedLanguage === 'Vietnamese' ? 'Thông tin liên hệ:' : 'Contact us:'}</p>
        <p style={{ fontWeight: 'bold' }}>
          {selectedLanguage === 'Vietnamese'
            ? 'CÔNG TY CỔ PHẦN DẦU NHỚT VÀ HÓA CHẤT VIỆT NAM '
            : 'Vietnam Lubricants & Chemicals J/S Company (Vilube Corp.)'}
        </p>
        <p>
          {selectedLanguage === 'Vietnamese'
            ? 'Địa chỉ: Lầu 29, Tòa nhà Pearl Plaza, 561A Điện Biên Phủ, Phường 25, Quận Bình Thạnh, Thành phố Hồ Chí Minh, Việt Nam'
            : 'Pearl Plaza Building, 29th Fl, 561A Dien Bien Phu Street, Ward 25,'}
        </p>
        <p>
          {selectedLanguage === 'Vietnamese'
            ? 'Hotline : +84 (28) 3513 6026'
            : 'Hotline : +84 (28) 3513 6026'}
        </p>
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
        <p>
          {selectedLanguage === 'Vietnamese'
            ? 'BẠN CHIA SẺ, MOTUL LẮNG NGHE'
            : 'YOU FEEDBACK, MOTUL LISTENS'}
        </p>
      </div>
    )
  }

  const itemRegion = [
    {
      label: 'Mê Kông',
      value: 'Mê Kông'
    },
    {
      label: 'HCM',
      value: 'HCM'
    },
    {
      label: 'Miền Đông',
      value: 'Miền Đông'
    },
    {
      label: 'Miền Trung',
      value: 'Miền Trung'
    },
    {
      label: 'Miền Bắc',
      value: 'Miền Bắc'
    }
  ]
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
                <Radio.Group
                  value={sizemedium}
                  onChange={(e) => handleSelectChangeLanguage(e.target.value)}>
                  <Radio.Button value="Vietnamese">VIE</Radio.Button>
                  <Radio.Button value="English">ENG</Radio.Button>
                </Radio.Group>
              </div>
            </div>
            <div className="home-page-header">
              <div style={{ marginTop: 'auto', marginBottom: 'auto' }}>
                <p className="home-page-header-start-title">
                  {selectedLanguage === 'Vietnamese' ? 'BẠN CHIA SẺ,' : 'YOUR FEEDBACK,'}
                </p>
                <p className="home-page-header-start-title">
                  {selectedLanguage === 'Vietnamese' ? 'MOTUL LẮNG NGHE' : 'MOTUL LISTENS'}
                </p>
              </div>
            </div>
          </div>
          <div className="home-page-content-start">
            <div className="home-page-content-start-screen">
              <p className="home-page-content-start-screen-title">
                {selectedLanguage === 'Vietnamese'
                  ? 'Với mong muốn không ngừng nâng cao chất lượng sản phẩm, dịch vụ và thấu hiểu khách hàng, Motul - Vilube trân trọng giới thiệu kênh tiếp nhận ý kiến và ghi nhận những trải nghiệm của khách hàng đối với sản phẩm và dịch vụ của chúng tôi. Hãy dành 5 phút để chia sẻ ý kiến và trải nghiệm của bạn bằng cách điền thông tin vào các mục sau.'
                  : 'With an unwavering commitment to continuously enhance product quality, services, and customer understanding, Motul - Vilube is delighted to introduce a channel for receiving feedback and capturing customer experiences with our products and services. We sincerely invite you to spare 5 minutes to share your opinions and experiences by filling in the following information.'}
              </p>

              <nav>
                <ul className="pagination">
                  <li>
                    <button
                      type="submit"
                      className="btn btn-light"
                      style={{ backgroundColor: '#ed1d24', color: 'white' }}
                      onClick={onChangeScreen('Content')}>
                      {selectedLanguage === 'Vietnamese' ? 'Bắt đầu' : 'Start now'}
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
              {selectedLanguage === 'Vietnamese'
                ? 'Cảm ơn bạn. Nội dung phản ánh đã được gửi đến Motul. Chúng tôi sẽ phản hồi trong thời gian sớm nhất'
                : 'Your feedback has been sent to Motul. We will response as soon as possible. Thank you!'}
            </p>
            <nav>
              <ul className="pagination">
                <li>
                  <button
                    type="submit"
                    className="btn btn-light"
                    style={{ backgroundColor: '#ed1d24', color: 'white' }}
                    onClick={showModalResubmit}>
                    {selectedLanguage === 'Vietnamese'
                      ? 'Gửi ý kiến phản hồi khác'
                      : 'Submit Other Feedback'}
                  </button>
                </li>
              </ul>
            </nav>
          </div>
          {contactForm()}
          <Modal
            title={
              selectedLanguage === 'Vietnamese'
                ? 'Gửi ý kiến phản hồi khác'
                : 'Submit Other Feedback'
            }
            open={isModalOpenResubmit}
            onOk={handleOkResubmit}
            onCancel={handleCancelResubmit}
            centered
            bodyStyle={{ fontSize: '16px' }}
            okText={selectedLanguage === 'Vietnamese' ? 'Đồng ý' : 'OK'}
            cancelText={selectedLanguage === 'Vietnamese' ? 'Hủy bỏ' : 'Cancel'}
            okButtonProps={{ style: { background: '#ed1d24', color: 'white' } }}
            cancelButtonProps={{
              style: { background: 'white', color: 'black', borderColor: 'gray' }
            }}>
            <p>
              {selectedLanguage === 'Vietnamese'
                ? 'Bạn có chắc chắn muốn gửi thêm phản hồi khác không?'
                : 'Are you sure to send a new feedback?'}
            </p>
          </Modal>
        </div>
      )}
      {screenPage === 'Content' && (
        <div className="home-page">
          {headerForm()}
          <div className="home-page-content">
            <div className="home-page-title-language-selector" style={{ color: 'white' }}>
              <Select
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
                    label: 'English (United States)'
                  }
                ]}
              />
              {isSmallScreen ? (
                <Button onClick={showModal} icon={<ClearOutlined />}></Button>
              ) : (
                <Button onClick={showModal} icon={<ClearOutlined />}>
                  {selectedLanguage === 'Vietnamese' ? 'Xoá biểu mẫu' : 'Clear form'}
                </Button>
              )}
            </div>

            <p style={{ marginLeft: '40px' }}>
              <span>* </span>
              {selectedLanguage === 'Vietnamese' ? 'Bắt buộc' : 'Required'}
            </p>
            {current === 1 && (
              <div>
                <div className="home-page-content-title">
                  <h5>
                    {selectedLanguage === 'Vietnamese' ? '1. Tên của bạn:' : '1. Your name:'}
                    <span> *</span>
                  </h5>
                  <Input
                    placeholder={selectedPlaceholderLanguage}
                    value={inputValuesPage1.nameInput}
                    onChange={(e) => handleInputChange('nameInput', e.target.value)}></Input>
                  {renderNoteNull('nameInput')}
                </div>
                <div className="home-page-content-title">
                  <h5>
                    {selectedLanguage === 'Vietnamese'
                      ? '2. Số điện thoại của bạn:'
                      : '2. Your phone number:'}
                  </h5>
                  <Input
                    placeholder={selectedPlaceholderLanguage}
                    value={inputValuesPage1.phoneInput}
                    onChange={(e) => handleInputChange('phoneInput', e.target.value)}></Input>
                </div>
                <div className="home-page-content-title">
                  <h5>
                    {selectedLanguage === 'Vietnamese' ? '3. Email của bạn:' : '3. Your email:'}
                    <span> *</span>
                  </h5>
                  <Input
                    placeholder={selectedPlaceholderLanguage}
                    value={inputValuesPage1.emailInput}
                    onChange={(e) => handleInputChange('emailInput', e.target.value)}></Input>
                  {renderNoteNull('emailInput')}
                  {inputCheckEmail === false && (
                    <p className="note-null">
                      {selectedLanguage === 'Vietnamese'
                        ? 'Định dạng email không hợp lệ.'
                        : 'Invalid email format.'}
                    </p>
                  )}
                </div>
                <div className="home-page-content-title">
                  <h5>
                    {selectedLanguage === 'Vietnamese' ? '4. Khu vực của bạn:' : '4. Your country:'}
                    <span> *</span>
                  </h5>
                  {selectedLanguage === 'Vietnamese' ? (
                    <Select
                      size={isSmallScreen ? sizemedium : sizelarge}
                      placeholder="(Trống)"
                      options={itemRegion}
                      className="ant-select-selection"
                      onChange={handleSelectChangeCountry}
                    />
                  ) : (
                    <Input
                      placeholder={selectedPlaceholderLanguage}
                      value={inputValuesPage1.regionInput}
                      onChange={(e) => handleInputChange('regionInput', e.target.value)}></Input>
                  )}

                  {renderNoteNull('regionInput')}
                </div>
                <div className="home-page-content-title">
                  <h5>
                    {selectedLanguage === 'Vietnamese'
                      ? '5. Nơi công tác:'
                      : '5. Your company name:'}
                    <span> *</span>
                  </h5>
                  <Input
                    placeholder={selectedPlaceholderLanguage}
                    value={inputValuesPage1.companyInput}
                    onChange={(e) => handleInputChange('companyInput', e.target.value)}></Input>
                  {renderNoteNull('companyInput')}
                </div>
                <nav>
                  <ul className="pagination">
                    <li>
                      <button
                        className="page-link"
                        style={{ backgroundColor: 'white', color: 'black' }}
                        onClick={onChangeScreen('Start')}>
                        {selectedLanguage === 'Vietnamese' ? 'Quay lại' : 'Previous'}
                      </button>
                    </li>
                    <li>
                      <button
                        className="page-link"
                        style={{ backgroundColor: '#ed1d24', color: 'white' }}
                        onClick={onChangePage(current + 1)}>
                        {selectedLanguage === 'Vietnamese' ? 'Tiếp' : 'Next'}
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
                      {selectedLanguage === 'Vietnamese'
                        ? '6. Phản ánh liên quan đến vấn đề:'
                        : '6. Feedback topic'}
                      <span> *</span>
                    </h5>
                    <Radio.Group className="home-page-radio" onChange={onChangeValue} value={value}>
                      <Space direction="vertical">
                        <Radio className="home-page-content-radio" value={1}>
                          {selectedLanguage === 'Vietnamese' ? 'Sản phẩm' : 'Product'}
                        </Radio>
                        <Radio className="home-page-content-radio" value={2}>
                          {selectedLanguage === 'Vietnamese' ? 'Dịch vụ' : 'Service'}
                        </Radio>
                        <Radio className="home-page-content-radio" value={3}>
                          {selectedLanguage === 'Vietnamese'
                            ? 'Chương trình khuyến mãi'
                            : 'Promotion program'}
                        </Radio>
                        <Radio className="home-page-content-radio" value={4}>
                          {selectedLanguage === 'Vietnamese' ? 'Khác' : 'Others'}
                        </Radio>
                      </Space>
                    </Radio.Group>
                    {renderRadioNull(value)}
                  </div>
                </div>
                {value === 1 && (
                  <div>
                    <div className="home-page-content-title">
                      <h5>
                        {selectedLanguage === 'Vietnamese'
                          ? '7. Tên sản phẩm:'
                          : '7. Product Name:'}
                        <span> *</span>
                      </h5>
                      <Input
                        placeholder={selectedPlaceholderLanguage}
                        value={inputValuesPage2.productInput}
                        onChange={(e) => handleInputChange('productInput', e.target.value)}></Input>
                      {renderNoteNull('productInput')}
                    </div>
                    <div className="home-page-content-title">
                      <h5>
                        {selectedLanguage === 'Vietnamese'
                          ? '8. Số lô và ngày sản xuất:'
                          : '8. Lot number & Manufacturing date:'}
                        <span> *</span>
                      </h5>
                      <Input
                        placeholder={selectedPlaceholderLanguage}
                        value={inputValuesPage2.lotNumberInput}
                        onChange={(e) =>
                          handleInputChange('lotNumberInput', e.target.value)
                        }></Input>
                      {renderNoteNull('lotNumberInput')}
                    </div>
                    <div className="home-page-content-title">
                      <h5>
                        {selectedLanguage === 'Vietnamese' ? '9. Số lượng:' : '9. Quantity:'}
                        <span> *</span>
                      </h5>
                      <Input
                        placeholder={selectedPlaceholderLanguage}
                        value={inputValuesPage2.quantityInput}
                        onChange={(e) =>
                          handleInputChange('quantityInput', e.target.value)
                        }></Input>
                      {renderNoteNull('quantityInput')}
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
                          {selectedLanguage === 'Vietnamese' ? 'Quay lại' : 'Previous'}
                        </button>
                      )}
                    </li>
                    <li>
                      {current !== 4 && (
                        <button
                          className="page-link"
                          style={{ backgroundColor: '#ed1d24', color: 'white' }}
                          onClick={onChangePage(current + 1)}>
                          {selectedLanguage === 'Vietnamese' ? 'Tiếp' : 'Next'}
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
                        {selectedLanguage === 'Vietnamese'
                          ? '10. File đính kèm (Word, Excel, PowerPoint, PDF, Hình ảnh, Video, dung lượng tối đa 10MB/mỗi file):'
                          : '10. Attachments (Word, Excel, PowerPoint, PDF, Picture, Video, max 10MB/file, max 5 files):'}
                      </h5>
                      <Upload {...propsUpload}>
                        <Button icon={<UploadOutlined />}>
                          {selectedLanguage === 'Vietnamese' ? 'Đính kèm file' : 'Upload file'}
                        </Button>
                      </Upload>
                    </div>
                    <div className="home-page-content-title">
                      <h5>
                        {selectedLanguage === 'Vietnamese'
                          ? '11. Mô tả vấn đề (tối đa 255 ký tự):'
                          : '11. Issue description (max 255 characters):'}
                        <span> *</span>
                      </h5>
                      <TextArea
                        autoSize={{ minRows: 3, maxRows: 3 }}
                        onChange={(e) => handleInputChange('issueDescriptionInput', e.target.value)}
                        maxLength={255}
                        value={inputValuesPage3.issueDescriptionInput}
                        placeholder={selectedPlaceholderLanguage}
                      />
                      {renderNoteNull('issueDescriptionInput')}
                    </div>
                    <div className="home-page-content-title">
                      <h5>
                        {selectedLanguage === 'Vietnamese'
                          ? '12. Yêu cầu, đề nghị của bạn (tối đa 255 ký tự): '
                          : '12. Your request/suggestion (max 255 characters):'}
                        <span> *</span>
                      </h5>
                      <TextArea
                        autoSize={{ minRows: 3, maxRows: 3 }}
                        onChange={(e) => handleInputChange('requestInput', e.target.value)}
                        maxLength={255}
                        value={inputValuesPage3.requestInput}
                        placeholder={selectedPlaceholderLanguage}
                      />
                      {renderNoteNull('requestInput')}
                    </div>
                  </div>
                )}
                {(value === 2 || value === 3 || value === 4) && (
                  <div>
                    <div className="home-page-content-title">
                      <h5>
                        {selectedLanguage === 'Vietnamese'
                          ? '7. File đính kèm (Word, Excel, PowerPoint, PDF, Hình ảnh, Video, tối đa 10MB/file, tối đa 5 files):'
                          : '7. Attachments (Word, Excel, PowerPoint, PDF, Picture, Video, max 10MB/file, max 5 files):'}
                      </h5>
                      <Upload {...propsUpload}>
                        <Button icon={<UploadOutlined />}>
                          {selectedLanguage === 'Vietnamese' ? 'Đính kèm file' : 'Upload file'}
                        </Button>
                      </Upload>
                    </div>
                    <div className="home-page-content-title">
                      <h5>
                        {selectedLanguage === 'Vietnamese'
                          ? '8. Mô tả vấn đề (tối đa 255 ký tự):'
                          : '8. Issue description (max 255 characters):'}
                        <span> *</span>
                      </h5>
                      <TextArea
                        autoSize={{ minRows: 3, maxRows: 3 }}
                        onChange={(e) => handleInputChange('issueDescriptionInput', e.target.value)}
                        value={inputValuesPage3.issueDescriptionInput}
                        maxLength={255}
                        placeholder={selectedPlaceholderLanguage}
                      />
                      {renderNoteNull('issueDescriptionInput')}
                    </div>
                    <div className="home-page-content-title">
                      <h5>
                        {selectedLanguage === 'Vietnamese'
                          ? '9. Yêu cầu, đề nghị của bạn (tối đa 255 ký tự):'
                          : '9. Your request/suggestion (max 255 characters):'}
                        <span> *</span>
                      </h5>
                      <TextArea
                        autoSize={{ minRows: 3, maxRows: 3 }}
                        onChange={(e) => handleInputChange('requestInput', e.target.value)}
                        value={inputValuesPage3.requestInput}
                        maxLength={255}
                        placeholder={selectedPlaceholderLanguage}
                      />
                      {renderNoteNull('requestInput')}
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
                        {selectedLanguage === 'Vietnamese' ? 'Quay lại' : 'Previous'}
                      </button>
                    </li>
                    <li>
                      <button
                        type="submit"
                        className="btn btn-light"
                        style={{ backgroundColor: '#ed1d24', color: 'white' }}
                        onClick={handleSubmit}>
                        {selectedLanguage === 'Vietnamese' ? 'Gửi' : 'Submit'}
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
            <Modal
              title={selectedLanguage === 'Vietnamese' ? 'Xóa biểu mẫu' : 'Clear Form'}
              open={isModalOpen}
              onOk={handleOk}
              onCancel={handleCancel}
              centered
              bodyStyle={{ fontSize: '16px' }}
              okText={selectedLanguage === 'Vietnamese' ? 'Xoá biểu mẫu' : 'Clear Form'}
              cancelText={selectedLanguage === 'Vietnamese' ? 'Hủy bỏ' : 'Cancel'}
              okButtonProps={{ style: { background: '#ed1d24', color: 'white' } }}
              cancelButtonProps={{
                style: { background: 'white', color: 'black', borderColor: 'gray' }
              }}>
              <p>
                {selectedLanguage === 'Vietnamese'
                  ? 'Việc xóa biểu mẫu sẽ xóa vĩnh viễn mọi thông tin bạn đã nhập. Bạn có chắc chắn muốn tiếp tục không?'
                  : 'Clearing form will permanently erase any information you have entered. Are you sure you want to proceed?'}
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
