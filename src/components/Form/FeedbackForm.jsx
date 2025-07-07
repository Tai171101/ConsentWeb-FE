import React, { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/th'
import localeData from 'dayjs/plugin/localeData'
import { useSearchParams } from 'react-router-dom'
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
import {
  getItemsPublicService,
  getQuestionsService,
  submitResultsService
} from '../../common/services'
import lists from '../../common/lists'
import eng_flag from '../../../public/eng_flag.png'
import vi_flag from '../../../public/vi_flag.png'
import langData from '../../lang/langData'
import FVH_Radio from '../Layout/FVH_Radio'
import AssessmentResults from './AssessmentResults'

const FeedbackForm = () => {
  //VARIABLE--------------------------
  const [searchParams, setSearchParams] = useSearchParams();
  const urlLang = searchParams.get('lang');
  const localLang = localStorage.getItem('lang');
  const initialLang = urlLang || localLang || 'en';
  const [lang, setLang] = useState(initialLang);
  const ui = useUI()

  const [isModalOpen, setIsModalOpen] = useState(false)

  const [isModalOpenResubmit, setIsModalOpenResubmit] = useState(false)

  const [showNotePage1, setShowNotePage1] = useState(false)
  const [showNotePage2, setShowNotePage2] = useState(false)
  const [showNotePage3, setShowNotePage3] = useState(false)
  const [showNotePage4, setShowNotePage4] = useState(false)

  const [questions, setQuestions] = useState([])
  const [submissionToken, setSubmissionToken] = useState(null)

  const [inputValuesPage1, setInputValuesPage1] = useState({
    emailInput: null,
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

  const [currentPage, setCurrentPage] = useState(0)

  const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth <= 425)

  const [personalizedAdvice, setPersonalizedAdvice] = useState(null);
  const [generalAdvice, setGeneralAdvice] = useState(null);
  const [assessmentResult, setAssessmentResult] = useState(null);

  //FUNCTION--------------------------
  const showModal = () => {
    setIsModalOpen(true)
  }

  const showModalResubmit = () => {
    setIsModalOpenResubmit(true)
  }

  const handleOk = () => {
    setInputValuesPage1({
      emailInput: null,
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
    setCurrentPage(0)
    setShowNotePage1(false)
    setShowNotePage2(false)
    setShowNotePage3(false)
    setShowNotePage4(false)
    setIsModalOpen(false)
  }

  const handleOkResubmit = () => {
    setInputValuesPage1({
      emailInput: inputValuesPage1.emailInput, // Keep email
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
    setCurrentPage(1)
    setShowNotePage1(false)
    setShowNotePage2(false)
    setShowNotePage3(false)
    setShowNotePage4(false)
    setIsModalOpenResubmit(false)
    setAssessmentResult(null)
    setPersonalizedAdvice(null)
    setGeneralAdvice(null)
    getQuestionsSharepoint()
  }

  const handleCancel = () => {
    setIsModalOpen(false)
  }

  const handleCancelResubmit = () => {
    setIsModalOpenResubmit(false)
  }

  const getQuestionsSharepoint = async () => {
    try {
      ui.setLoading(true)
      const result = await getQuestionsService()
      setQuestions(result.questions.value)
      setSubmissionToken(result.submissionToken)
      ui.setLoading(false)
    } catch (error) {
      ui.setLoading(false)
      console.error('Error fetching HalitosisQuestions:', error)
    }
  }

  const handleInputChange = (fieldName, value) => {
    setInputValuesPage1(prev => ({
      ...prev,
      [fieldName]: value
    }))
  }

  const renderNoteNull = (inputName) => {
    const question = questions.find(q => q.Title === inputName);
    if (!question) return null;

    const pageToShowNote = (pageNumber, showNoteState) => {
      if (question.PageNumber === pageNumber && showNoteState && !inputValuesPage1[inputName]) {
        return <p className="note-null">{langData[lang].fieldRequired}</p>;
      }
      return null;
    }

    return pageToShowNote(1, showNotePage1) ||
      pageToShowNote(2, showNotePage2) ||
      pageToShowNote(3, showNotePage3) ||
      pageToShowNote(4, showNotePage4);
  }

  const handleChangePage = (page) => () => {
    if (page < currentPage) {
      setCurrentPage(page)
      return
    }

    if (page === 1) {
      if (!inputValuesPage1.emailInput || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(inputValuesPage1.emailInput)) {
        ui.notiWarning(langData[lang].invalidEmail)
        return
      }
    }


    const questionsOnCurrentPage = questions.filter(q => q.PageNumber === currentPage)
    const allAnswered = questionsOnCurrentPage.every(q => !!inputValuesPage1[q.Title])

    if (currentPage > 0 && !allAnswered) {
      if (currentPage === 1) setShowNotePage1(true);
      if (currentPage === 2) setShowNotePage2(true);
      if (currentPage === 3) setShowNotePage3(true);
      if (currentPage === 4) setShowNotePage4(true);
      ui.notiWarning(langData[lang].completeRequiredFields)
      return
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

  const handleAutoFillData = () => {
    if (questions.length === 0) {
      ui.notiWarning('Questions not loaded yet. Please wait a moment.')
      return
    }

    const autoFilledValues = {
      emailInput: 'test.user@example.com'
    }

    questions.forEach(q => {
      const options = (lang === 'vi' ? q.Options_VI : q.Options_EN).split(';')
      if (options.length > 0) {
        const randomIndex = Math.floor(Math.random() * options.length)
        autoFilledValues[q.Title] = options[randomIndex]
      }
    })

    setInputValuesPage1(autoFilledValues)
    console.log('Data autofilled with random answers!')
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
      setSearchParams(prev => {
        const newParams = new URLSearchParams(prev);
        newParams.set('lang', lang);
        return newParams;
      });
    }
    localStorage.setItem('lang', lang);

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

                <div className="home-page-content-start-screen-title" >
                  <div style={{ textAlign: 'left' }}>
                    <p className="ff-title-main">
                      {langData[lang].headerTitleLine1}
                    </p>
                    <p className="ff-title-sub">
                      <ul style={{ marginBottom: 0 }} className="ff-bullet-list">
                        <li className="ff-title-sub">{langData[lang].welcomeTitle1}</li>
                        <li className="ff-title-sub">{langData[lang].welcomeTitle1_2}</li>
                      </ul>
                    </p>
                    <p className="ff-title-sub-bold">
                      {langData[lang].welcomeTitle2}
                    </p>
                    <p className="ff-title-note">
                      <ul style={{ marginBottom: 0 }} className="ff-bullet-list">
                        <li className="ff-title-note">{langData[lang].welcomeTitle3}</li>
                        <li className="ff-title-note">{langData[lang].welcomeTitle3_2}</li>
                      </ul>
                    </p>
                    <p className="ff-input-label">
                      ✉️ {lang === 'en' ? 'Email address' : 'Địa chỉ email'}:
                    </p>
                    <input
                      className="ff-input"
                      type="email"
                      value={inputValuesPage1.emailInput || ''}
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
            responses={assessmentResult}
            personalizedAdvice={assessmentResult?.personalizedAdvice}
            generalAdvice={assessmentResult?.generalAdvice}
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
                  <Space>
                    <Button onClick={handleAutoFillData}>
                      {lang === 'vi' ? 'Điền tự động (Test)' : 'Auto Fill (Test)'}
                    </Button>
                    {isSmallScreen ? (
                      <Button onClick={showModal} icon={<ClearOutlined />}></Button>
                    ) : (
                      <Button onClick={showModal} icon={<ClearOutlined />}>
                        {langData[lang].clearForm}
                      </Button>
                    )}
                  </Space>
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
                    {questions.filter(q => q.PageNumber === 1).sort((a, b) => a.QuestionOrder - b.QuestionOrder).map((q, idx) => (
                      <FVH_Radio
                        key={q.Title}
                        question={`1.${idx + 1} ${lang === 'vi' ? q.QuestionText_VI : q.QuestionText_EN}`}
                        required={true}
                        value={inputValuesPage1}
                        field={q.Title}
                        handleInputChange={handleInputChange}
                        renderNoteNull={renderNoteNull}
                        options={(lang === 'vi' ? q.Options_VI : q.Options_EN).split(';')}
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
                    {questions.filter(q => q.PageNumber === 2).sort((a, b) => a.QuestionOrder - b.QuestionOrder).map((q, idx) => (
                      <FVH_Radio
                        key={q.Title}
                        question={`2.${idx + 1} ${lang === 'vi' ? q.QuestionText_VI : q.QuestionText_EN}`}
                        required={true}
                        value={inputValuesPage1}
                        field={q.Title}
                        handleInputChange={handleInputChange}
                        renderNoteNull={renderNoteNull}
                        options={(lang === 'vi' ? q.Options_VI : q.Options_EN).split(';')}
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
                    {questions.filter(q => q.PageNumber === 3).sort((a, b) => a.QuestionOrder - b.QuestionOrder).map((q, idx) => (
                      <FVH_Radio
                        key={q.Title}
                        question={`3.${idx + 1} ${lang === 'vi' ? q.QuestionText_VI : q.QuestionText_EN}`}
                        required={true}
                        value={inputValuesPage1}
                        field={q.Title}
                        handleInputChange={handleInputChange}
                        renderNoteNull={renderNoteNull}
                        options={(lang === 'vi' ? q.Options_VI : q.Options_EN).split(';')}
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
                    {questions.filter(q => q.PageNumber === 4).sort((a, b) => a.QuestionOrder - b.QuestionOrder).map((q, idx) => (
                      <FVH_Radio
                        key={q.Title}
                        question={`4.${idx + 1} ${lang === 'vi' ? q.QuestionText_VI : q.QuestionText_EN}`}
                        required={true}
                        value={inputValuesPage1}
                        field={q.Title}
                        handleInputChange={handleInputChange}
                        renderNoteNull={renderNoteNull}
                        options={(lang === 'vi' ? q.Options_VI : q.Options_EN).split(';')}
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
                <Modal
                  title={langData[lang].clearForm}
                  open={isModalOpen}
                  onOk={handleOk}
                  onCancel={handleCancel}
                  centered
                  styles={{ body: { fontSize: '16px' } }}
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
