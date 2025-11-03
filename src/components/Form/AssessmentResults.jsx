import React, { useState, useEffect } from 'react'
import { Modal, Select } from 'antd'
import UIP_Button from '../Layout/UIP_Button'
import eng_flag from '../../../public/eng_flag.png'
import vi_flag from '../../../public/vi_flag.png'
import langData from '../../lang/langData'
import '../../styles/AssessmentResults.css'

const AssessmentResults = ({
  lang: initialLang,
  responses,
  personalizedAdvice,
  generalAdvice,
  showModalResubmit,
  isModalOpenResubmit,
  handleOkResubmit,
  handleCancelResubmit
}) => {
  const [lang, setLang] = useState(initialLang || 'en')

  const handleLanguageChange = (value) => {
    setLang(value)
    localStorage.setItem('lang', value)
  }

  // Thêm mapping màu cho riskLevel cả EN và VI
  const riskLevelColor = {
    Minimal: '#3BBA82',
    'Tối thiểu': '#3BBA82',
    Mild: '#8BC34A',
    Nhẹ: '#8BC34A',
    Moderate: '#FFC107',
    'Trung bình': '#FFC107',
    Severe: '#FF5722',
    Nặng: '#FF5722',
    Extreme: '#D32F2F',
    'Rất nặng': '#D32F2F'
  }

  return (
    <div className="assessment-results-container">
      <div className="ff-card" style={{ maxHeight: 'none' }}>
        <div className="ff-header-row">
          <img className="ff-logo-img" src="./FV-hospital-thomson.png" />
          {/* <Select
                        value={lang}
                        className="language-select"
                        onChange={handleLanguageChange}
                        options={[
                            {
                                value: 'vi',
                                label: (
                                    <div className="language-option">
                                        <img
                                            src={vi_flag}
                                            alt="Vietnamese"
                                            className="language-flag"
                                        />
                                        VI
                                    </div>
                                )
                            },
                            {
                                value: 'en',
                                label: (
                                    <div className="language-option">
                                        <img
                                            src={eng_flag}
                                            alt="English"
                                            className="language-flag"
                                        />
                                        ENG
                                    </div>
                                )
                            }
                        ]}
                    /> */}
        </div>

        <div className="results-container">
          <h2 className="results-title">
            {lang === 'en' ? 'Your Assessment Results' : 'Kết Quả Đánh Giá Của Bạn'}
          </h2>
          <div className="results-description">
            <p>
              {lang === 'en'
                ? 'Thank you for completing the self-assessment questionnaire. Your responses will help us better understand your situation and provide appropriate recommendations.'
                : 'Cảm ơn bạn đã hoàn thành bảng câu hỏi tự đánh giá. Câu trả lời của bạn sẽ giúp chúng tôi hiểu rõ hơn về tình trạng của bạn và đưa ra các khuyến nghị phù hợp.'}
            </p>
          </div>
          {responses && (
            <div className="score-container">
              {responses.totalScore !== undefined && (
                <p className="score-text">
                  {lang === 'en' ? 'Total Score:' : 'Tổng điểm:'}{' '}
                  <span className="score-value">{responses.totalScore}</span>
                </p>
              )}
              {responses.riskLevel && (
                <p className="score-text">
                  {lang === 'en' ? 'Risk Level: ' : 'Mức độ nguy cơ: '}
                  <span
                    style={{
                      color: riskLevelColor[responses.riskLevel] || '#333',
                      fontWeight: 'bold'
                    }}>
                    {responses.riskLevel}
                  </span>
                </p>
              )}
            </div>
          )}

          <div style={{ marginBottom: '20px', textAlign: 'left' }}>
            <div className="assessment-card">
              <div className="assessment-content">
                <h4 className="recommendations-title">
                  🔍{' '}
                  {lang === 'en'
                    ? 'Your responses indicate some factors that may be contributing to halitosis.'
                    : 'Câu trả lời của bạn cho thấy có một số yếu tố có thể đang góp phần gây nên tình trạng hôi miệng.'}
                </h4>
                <p style={{ fontWeight: 'bold' }}>
                  {lang === 'en'
                    ? 'Below are some personalized recommendations based on your answers, which we hope will help you better understand and improve your condition.'
                    : 'Dưới đây là một số lời khuyên cá nhân hoá theo câu trả lời của bạn, hy vọng sẽ giúp bạn hiểu rõ hơn và cải thiện tình trạng này.'}
                </p>
                {personalizedAdvice && (
                  <div className="personalized-advice-block" style={{ marginBottom: 24 }}>
                    <div dangerouslySetInnerHTML={{ __html: personalizedAdvice }} />
                  </div>
                )}
              </div>
            </div>
            {generalAdvice && (
              <div className="recommendations-card">
                <h4 className="recommendations-title">
                  {lang === 'en' ? 'General Recommendations' : 'Khuyến nghị chung'}
                </h4>
                <div className="general-advice-block" style={{ marginBottom: 0 }}>
                  <div dangerouslySetInnerHTML={{ __html: generalAdvice }} />
                </div>
              </div>
            )}
          </div>

          <div style={{ textAlign: 'center' }}>
            <UIP_Button
              content={lang === 'en' ? 'Submit Another Assessment' : 'Đánh Giá Lại'}
              type="red"
              func={showModalResubmit}
              className="submit-button"
            />
          </div>
        </div>

        <div className="contact-section">
          <div style={{ marginBottom: '20px' }}>
            <h4 className="contact-title">
              {lang === 'en'
                ? '📌 For Professional Consultation, please contact us:'
                : '📌 Để được tư vấn chuyên sâu, vui lòng liên hệ với chúng tôi:'}
            </h4>
            <div className="contact-info">
              <p className="contact-hospital">{lang === 'en' ? 'FV Hospital' : 'Bệnh viện FV'}</p>
              <p className="contact-detail">
                🏥 {lang === 'en' ? 'Address' : 'Địa chỉ'}: 6 Nguyễn Lương Bằng, Tân Phú, Quận 7,
                TP. Hồ Chí Minh
              </p>
              <p className="contact-detail">
                📞 {lang === 'en' ? 'Phone' : 'Điện thoại'}: +84 28 3511 3333
              </p>
              <p className="contact-detail">📧 Email: information@fvhospital.com</p>
              <p className="contact-detail">
                🌐 Website:{' '}
                <a
                  href="https://www.fvhospital.com/contact-us/hospital-contact-information/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-link">
                  https://www.fvhospital.com/contact-us/hospital-contact-information/
                </a>
              </p>
            </div>
          </div>

          <div className="footer-message">
            <p className="footer-text">
              {lang === 'en'
                ? "We hope that the results and advice above have helped you better understand your risk of bad breath and suggested practical solutions. You're not alone in your journey to improve your breath — this is not only an oral health concern but can also be a sign of an underlying systemic condition. Don't worry — we're here to support you every step of the way, with the right and effective treatment options."
                : 'Hy vọng rằng những kết quả và lời khuyên phía trên sẽ giúp bạn hiểu rõ hơn về mức độ nguy cơ bị hôi miệng cũng như hướng xử trí phù hợp. Bạn không đơn độc trong hành trình cải thiện hơi thở – đây không chỉ là vấn đề về răng miệng mà đôi khi còn phản ánh sức khỏe toàn thân. Đừng lo lắng – chúng tôi luôn đồng hành cùng bạn và sẽ hỗ trợ bạn với những phương pháp điều trị phù hợp và hiệu quả.'}
            </p>
            <p className="footer-wish">
              {lang === 'en'
                ? 'Wishing you continued confidence, good health, and a bright smile!'
                : 'Chúc bạn luôn tự tin, khỏe mạnh và có một nụ cười rạng rỡ!'}
            </p>
          </div>
        </div>
      </div>

      <Modal
        title={lang === 'en' ? 'Submit Another Assessment' : 'Đánh Giá Lại'}
        open={isModalOpenResubmit}
        onOk={handleOkResubmit}
        onCancel={handleCancelResubmit}
        centered
        bodyStyle={{ fontSize: '16px' }}
        okText={lang === 'en' ? 'Yes' : 'Đồng ý'}
        cancelText={lang === 'en' ? 'Cancel' : 'Bỏ qua'}
        okButtonProps={{ className: 'modal-ok-button' }}
        cancelButtonProps={{ className: 'modal-cancel-button' }}>
        <p>
          {lang === 'en'
            ? 'Are you sure to send a new Assessment?'
            : 'Bạn có muốn đánh giá lại không?'}
        </p>
      </Modal>
    </div>
  )
}

export default AssessmentResults
