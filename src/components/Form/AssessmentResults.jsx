import React, { useState, useEffect } from 'react'
import { Modal, Select } from 'antd'
import MT_Button from '../Layout/MT_Button'
import eng_flag from '../../../public/eng_flag.png'
import vi_flag from '../../../public/vi_flag.png'
import langData from '../../lang/langData'
import '../../styles/AssessmentResults.css'

const AssessmentResults = ({ lang: initialLang, responses, showModalResubmit, isModalOpenResubmit, handleOkResubmit, handleCancelResubmit }) => {
    const [lang, setLang] = useState(initialLang || 'en')
    const [totalScore, setTotalScore] = useState(0)

    useEffect(() => {
        // Calculate total score whenever responses change
        let score = 0
        console.log('Responses object:', responses) // Debug log

        for (let i = 1; i <= 15; i++) {
            const key = `q${i}`
            const value = responses[key]
            console.log(`Question ${key}:`, value) // Debug log

            if (value) {
                // Convert string values to numbers based on their content
                let numValue = 0
                if (value === 'Never' || value === 'Không bao giờ') numValue = 0
                else if (value === 'Occasionally' || value === 'Thỉnh thoảng') numValue = 1
                else if (value === 'Frequently' || value === 'Thường xuyên') numValue = 2
                else if (value === 'Always' || value === 'Luôn luôn') numValue = 3

                console.log(`Converted value for ${key}:`, numValue) // Debug log
                score += numValue
                console.log(`Current score after adding ${key}:`, score) // Debug log
            }
        }

        console.log('Final score:', score) // Debug log
        setTotalScore(score)
    }, [responses])

    // Determine severity level based on total score
    const getSeverityLevel = (score) => {
        if (score <= 2) {
            return { level: lang === 'en' ? 'Minimal Risk' : 'Nguy cơ tối thiểu', color: '#28a745' }
        } else if (score <= 9) {
            return { level: lang === 'en' ? 'Mild Risk' : 'Nguy cơ nhẹ', color: '#ffc107' }
        } else if (score <= 18) {
            return { level: lang === 'en' ? 'Moderate Risk' : 'Nguy cơ trung bình', color: '#ffc107' }
        } else if (score <= 30) {
            return { level: lang === 'en' ? 'Severe Risk' : 'Nguy cơ nặng', color: '#dc3545' }
        } else {
            return { level: lang === 'en' ? 'Extreme Risk' : 'Nguy cơ rất nặng', color: '#dc3545' }
        }
    }

    const severity = getSeverityLevel(totalScore)

    // Generate personalized recommendations based on responses
    const generateRecommendations = () => {
        console.log('Generating recommendations for score:', totalScore) // Debug log

        if (totalScore <= 2) {
            return (
                <>
                    <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>
                        {lang === 'en' ? 'Minimal Risk' : 'Nguy cơ tối thiểu'}
                    </p>
                    <p style={{ marginBottom: '10px' }}>
                        {lang === 'en'
                            ? 'At this time, your responses suggest minimal risk of halitosis.'
                            : 'Bạn hiện không có dấu hiệu đáng lo ngại về tình trạng hôi miệng.'}
                    </p>
                    <p>
                        {lang === 'en'
                            ? 'Continue maintaining good oral hygiene and regular dental check-ups every 6 months.'
                            : 'Tiếp tục duy trì vệ sinh răng miệng tốt và khám nha định kỳ mỗi 6 tháng.'}
                    </p>
                </>
            )
        } else if (totalScore <= 9) {
            return (
                <>
                    <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>
                        {lang === 'en' ? 'Mild Risk' : 'Nguy cơ nhẹ'}
                    </p>
                    <p style={{ marginBottom: '10px' }}>
                        {lang === 'en'
                            ? 'Your responses suggest your current oral hygiene habits are generally good, leading to a mild overall risk score.'
                            : 'Câu trả lời của bạn cho thấy thói quen vệ sinh răng miệng hiện tại của bạn nhìn chung là tốt, dẫn đến tổng điểm nguy cơ ở mức nhẹ.'}
                    </p>
                    <p style={{ marginBottom: '10px' }}>
                        {lang === 'en'
                            ? 'To maintain this positive state and further enhance your oral well-being, please consider these recommendations:'
                            : 'Để duy trì tình trạng tích cực này và nâng cao hơn nữa sức khỏe răng miệng của bạn, vui lòng xem xét các khuyến nghị sau:'}
                    </p>
                    <ul style={{ listStyleType: 'disc', marginLeft: '20px' }}>
                        <li>
                            <b>{lang === 'en' ? 'Continue more thorough oral hygiene:' : 'Tiếp tục vệ sinh răng miệng kỹ lưỡng hơn:'}</b>
                            {lang === 'en'
                                ? ' Remember to brush your teeth thoroughly twice a day, floss daily, and gently clean your tongue.'
                                : ' Hãy nhớ chải răng kỹ hai lần một ngày, dùng chỉ nha khoa hàng ngày và nhẹ nhàng làm sạch lưỡi.'}
                        </li>
                        <li>
                            <b>{lang === 'en' ? 'Stay hydrated:' : 'Uống đủ nước:'}</b>
                            {lang === 'en'
                                ? ' Drinking plenty of water throughout the day is important for saliva production, which naturally helps cleanse your mouth.'
                                : ' Uống nhiều nước trong ngày rất quan trọng cho việc sản xuất nước bọt, giúp làm sạch miệng một cách tự nhiên.'}
                        </li>
                        <li>
                            <b>{lang === 'en' ? 'Maintain a balanced diet:' : 'Duy trì chế độ ăn uống cân bằng:'}</b>
                            {lang === 'en'
                                ? ' A nutritious diet that supports overall health also benefits your oral environment.'
                                : ' Một chế độ ăn uống hỗ trợ sức khỏe tổng thể cũng có lợi cho môi trường miệng của bạn.'}
                        </li>
                    </ul>
                </>
            )
        } else if (totalScore <= 18) {
            return (
                <>
                    <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>
                        {lang === 'en' ? 'Moderate Risk' : 'Nguy cơ trung bình'}
                    </p>
                    <p style={{ marginBottom: '10px' }}>
                        {lang === 'en'
                            ? 'Your responses indicate some factors that may be contributing to halitosis.'
                            : 'Câu trả lời của bạn cho thấy có một số yếu tố có thể đang góp phần gây nên tình trạng hôi miệng.'}
                    </p>
                    <p style={{ marginBottom: '10px' }}>
                        {lang === 'en'
                            ? 'Below are some personalized recommendations based on your answers:'
                            : 'Dưới đây là một số lời khuyên cá nhân hoá theo câu trả lời của bạn:'}
                    </p>
                    <ul style={{ listStyleType: 'disc', marginLeft: '20px' }}>
                        <li>{lang === 'en' ? 'Schedule regular dental check-ups' : 'Khám răng định kỳ'}</li>
                        <li>{lang === 'en' ? 'Consider using a tongue scraper' : 'Cân nhắc sử dụng dụng cụ cạo lưỡi'}</li>
                        <li>{lang === 'en' ? 'Use an antibacterial mouthwash' : 'Sử dụng nước súc miệng kháng khuẩn'}</li>
                        <li>{lang === 'en' ? 'Consider a professional assessment' : 'Cân nhắc khám chuyên sâu'}</li>
                    </ul>
                </>
            )
        } else if (totalScore <= 30) {
            return (
                <>
                    <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>
                        {lang === 'en' ? 'Severe Risk' : 'Nguy cơ nặng'}
                    </p>
                    <p style={{ marginBottom: '10px' }}>
                        {lang === 'en'
                            ? 'Your responses indicate a high risk of halitosis. We strongly recommend:'
                            : 'Câu trả lời của bạn cho thấy nguy cơ hôi miệng cao. Chúng tôi khuyến nghị mạnh mẽ:'}
                    </p>
                    <ul style={{ listStyleType: 'disc', marginLeft: '20px' }}>
                        <li>{lang === 'en' ? 'Schedule a professional consultation immediately' : 'Đặt lịch tư vấn chuyên môn ngay lập tức'}</li>
                        <li>{lang === 'en' ? 'Consider a comprehensive oral examination' : 'Cân nhắc khám răng toàn diện'}</li>
                        <li>{lang === 'en' ? 'Review your oral hygiene routine with a specialist' : 'Xem xét lại thói quen vệ sinh răng miệng với chuyên gia'}</li>
                    </ul>
                </>
            )
        } else {
            return (
                <>
                    <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>
                        {lang === 'en' ? 'Extreme Risk' : 'Nguy cơ rất nặng'}
                    </p>
                    <p style={{ marginBottom: '10px' }}>
                        {lang === 'en'
                            ? 'Your responses indicate a very high risk of halitosis. Immediate action is recommended:'
                            : 'Câu trả lời của bạn cho thấy nguy cơ hôi miệng rất cao. Cần hành động ngay lập tức:'}
                    </p>
                    <ul style={{ listStyleType: 'disc', marginLeft: '20px' }}>
                        <li>{lang === 'en' ? 'Schedule an urgent professional consultation' : 'Đặt lịch tư vấn chuyên môn khẩn cấp'}</li>
                        <li>{lang === 'en' ? 'Consider a complete oral health assessment' : 'Cân nhắc đánh giá sức khỏe răng miệng toàn diện'}</li>
                        <li>{lang === 'en' ? 'Review potential underlying medical conditions' : 'Xem xét các vấn đề sức khỏe tiềm ẩn'}</li>
                    </ul>
                </>
            )
        }
    }

    const recommendations = generateRecommendations()

    const handleLanguageChange = (value) => {
        setLang(value)
        localStorage.setItem('lang', value)
    }

    return (
        <div className="assessment-results-container">
            <div className="ff-card" style={{ maxHeight: 'none' }}>
                <div className="ff-header-row">
                    <img
                        className="ff-logo-img"
                        src="./FV-hospital-thomson.png"
                    />
                    <Select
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
                    />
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
                    <div className="score-container">
                        <p className="score-text">
                            {lang === 'en' ? 'Total Score:' : 'Tổng điểm:'} <span className="score-value">{totalScore}</span>
                        </p>
                        <p className="score-text">
                            {lang === 'en' ? 'Risk Level:' : 'Mức độ nguy cơ:'} <span style={{ color: severity.color, fontWeight: 'bold' }}>{severity.level}</span>
                        </p>
                    </div>

                    <div style={{ marginBottom: '20px', textAlign: 'left' }}>
                        {(() => {
                            // Process answers and calculate scores
                            const questions = [
                                "You often have a white or yellow coating on your tongue. / Bạn thường có mảng bám trắng hoặc vàng trên lưỡi.",
                                "You often feel dry mouth or lack saliva. / Bạn thường bị khô miệng hoặc thiếu nước bọt.",
                                "You have untreated cavities or gum issues. / Bạn có răng sâu hoặc bệnh nướu chưa điều trị.",
                                "You wear restorations/appliances... that may trap food. / Bạn có phục hình hoặc khí cụ... có thể giữ lại thức ăn.",
                                "Food gets stuck between your teeth frequently. / Thức ăn thường xuyên mắc kẽ giữa các răng của bạn.",
                                "You feel your breath smells unpleasant. / Bạn cảm thấy hơi thở của mình có mùi khó chịu.",
                                "Others have reacted negatively to your breath. / Người khác đã phản ứng tiêu cực về hơi thở của bạn.",
                                "You feel self-conscious and avoid close talking. / Bạn thiếu tự tin và tránh nói chuyện ở khoảng cách gần.",
                                "You rely on mints/sprays/gum to mask breath. / Bạn thường xuyên dùng kẹo bạc hà, xịt miệng hoặc kẹo cao su để che giấu mùi hơi thở.",
                                "You eat strong-smelling foods regularly. / Bạn thường xuyên ăn thực phẩm có mùi mạnh.",
                                "You drink coffee/alcohol or smoke regularly. / Bạn thường xuyên uống cà phê, rượu hoặc hút thuốc.",
                                "You often skip meals or follow restrictive diets. / Bạn thường bỏ bữa hoặc theo chế độ ăn kiêng nghiêm ngặt.",
                                "You have medical conditions linked to bad breath. / Bạn có bệnh lý toàn thân có liên quan đến hơi thở có mùi.",
                                "You use medications causing dry mouth. / Bạn đang dùng thuốc gây khô miệng.",
                                "You've tried treating halitosis but it recurs. / Bạn đã điều trị hôi miệng nhưng tình trạng vẫn tái phát."
                            ];

                            const advices = [
                                "A visible coating on your tongue can harbor odor-causing bacteria. Consider using a tongue scraper daily to maintain freshness.<br>Mảng bám trên lưỡi là nơi tích tụ vi khuẩn gây mùi. Bạn nên làm sạch lưỡi hằng ngày bằng dụng cụ cạo lưỡi để giữ hơi thở thơm mát.",
                                "Dry mouth reduces saliva's natural cleansing action. Drink water regularly and consult your dentist about saliva substitutes if needed.<br>Khô miệng làm giảm khả năng tự làm sạch của nước bọt. Bạn nên uống đủ nước và tham khảo nha sĩ về sản phẩm hỗ trợ tạo nước bọt nếu cần.",
                                "Untreated cavities and gum disease are common sources of bad breath. A dental check-up is recommended.<br>Răng sâu và viêm nướu là nguyên nhân phổ biến gây hôi miệng. Bạn nên khám nha khoa để điều trị sớm.",
                                "Dental appliances can trap food debris. Make sure to clean them thoroughly after each meal.<br>Các phục hình hoặc khí cụ có thể giữ lại thức ăn. Hãy đảm bảo vệ sinh kỹ sau mỗi bữa ăn.",
                                "Trapped food particles decompose and release odor. Daily flossing and interdental brushes are helpful.<br>Thức ăn mắc kẽ sẽ phân hủy và gây mùi. Bạn nên dùng chỉ nha khoa hoặc bàn chải kẽ mỗi ngày.",
                                "Noticing bad breath is the first step. You're encouraged to seek a professional breath assessment.<br>Tự nhận thấy hơi thở có mùi là bước đầu tiên quan trọng. Bạn nên được kiểm tra chuyên sâu để xác định nguyên nhân.",
                                "If others have noticed your breath, it's important to take it seriously. A dental professional can help diagnose and manage the cause.<br>Nếu người khác góp ý, bạn nên xem xét nghiêm túc và khám nha khoa để được chẩn đoán chính xác.",
                                "Avoiding close conversations due to breath can impact confidence. Let's address the root cause together.<br>Tránh nói chuyện gần vì hơi thở có mùi có thể làm giảm tự tin. Hãy cùng tìm nguyên nhân và cải thiện sớm.",
                                "Frequent masking may mean underlying issues. A proper diagnosis is more effective than temporary solutions.<br>Việc thường xuyên che giấu mùi có thể cho thấy vấn đề bên trong. Chẩn đoán chính xác sẽ hiệu quả hơn các biện pháp tạm thời.",
                                "Strong-smelling foods significantly contribute to bad breath. To reduce unpleasant odors, you should consume these foods in moderation and rinse your mouth after eating to help minimize the smell.<br>Thực phẩm nặng mùi góp phần lớn gây hôi miệng. Để giảm mùi khó chịu, bạn nên ăn vừa phải các loại thức ăn có mùi nặng và súc miệng sau ăn sẽ giúp giảm mùi.",
                                "Tobacco, alcohol, and coffee dry out the mouth and worsen breath. Reducing or replacing these habits can improve your oral environment.<br>Thuốc lá, rượu, cà phê gây khô miệng và làm nặng mùi. Giảm hoặc thay đổi thói quen này sẽ giúp cải thiện hơi thở.",
                                "Skipping meals or restrictive diets may reduce saliva and increase odor. Eating balanced meals at regular times supports oral health.<br>Nhịn ăn hoặc ăn kiêng kéo dài làm giảm tiết nước bọt và tăng nguy cơ hôi miệng. Ăn uống đều đặn, cân đối giúp kiểm soát sức khỏe răng miệng tốt hơn.",
                                "Systemic health issues can contribute to halitosis. Collaborate with your healthcare provider to manage these conditions.<br>Một số bệnh lý toàn thân có thể làm hơi thở có mùi. Hãy phối hợp điều trị cùng bác sĩ chuyên khoa liên quan.",
                                "Certain medications reduce saliva. Speak to your doctor about alternatives or supportive oral care products.<br>Một số thuốc làm giảm tiết nước bọt. Bạn nên trao đổi với bác sĩ để điều chỉnh thuốc hoặc dùng sản phẩm hỗ trợ giúp giảm khô miệng.",
                                "If previous treatments failed, a comprehensive reassessment is advised to tailor a better solution for you.<br>Nếu các điều trị trước không hiệu quả, bạn nên được đánh giá lại toàn diện để xây dựng hướng xử lý cá nhân hoá hơn."
                            ];

                            const concernsAndRecommendationsDetails = [];
                            let hasAnswerWithScoreTwoOrMore = false;
                            let severityEn = "";
                            let severityVi = "";

                            // Process answers
                            Object.entries(responses).forEach(([key, value], index) => {
                                if (index < questions.length) {
                                    const answer = value ? String(value).toLowerCase() : "";
                                    let currentScore = 0;

                                    if (answer.startsWith("never")) currentScore = 0;
                                    else if (answer.startsWith("occasionally")) currentScore = 1;
                                    else if (answer.startsWith("frequently")) {
                                        currentScore = 2;
                                        concernsAndRecommendationsDetails.push({
                                            question: questions[index],
                                            advice: advices[index],
                                            score: currentScore
                                        });
                                        hasAnswerWithScoreTwoOrMore = true;
                                    } else if (answer.startsWith("always")) {
                                        currentScore = 3;
                                        concernsAndRecommendationsDetails.push({
                                            question: questions[index],
                                            advice: advices[index],
                                            score: currentScore
                                        });
                                        hasAnswerWithScoreTwoOrMore = true;
                                    }
                                }
                            });

                            // Determine severity level
                            if (totalScore <= 2) {
                                severityEn = "Minimal";
                                severityVi = "Tối thiểu";
                            } else if (totalScore <= 9) {
                                severityEn = "Mild";
                                severityVi = "Nhẹ";
                            } else if (totalScore <= 18) {
                                severityEn = "Moderate";
                                severityVi = "Trung bình";
                            } else if (totalScore <= 30) {
                                severityEn = "Severe";
                                severityVi = "Nặng";
                            } else {
                                severityEn = "Extreme";
                                severityVi = "Rất nặng";
                            }

                            return (
                                <>
                                    <div className="assessment-card">
                                        <div className="assessment-content">
                                            {totalScore <= 2 ? (
                                                <div>
                                                    <p>✅ <b>{lang === 'en' ? 'At this time, your responses suggest minimal risk of halitosis.' : 'Bạn hiện không có dấu hiệu đáng lo ngại về tình trạng hôi miệng.'}</b></p>
                                                    <p>{lang === 'en' ? 'Continue maintaining good oral hygiene and regular dental check-ups every 6 months.' : 'Tiếp tục duy trì vệ sinh răng miệng tốt và khám nha định kỳ mỗi 6 tháng.'}</p>
                                                </div>
                                            ) : !hasAnswerWithScoreTwoOrMore && totalScore < 15 ? (
                                                <div>
                                                    <p>🔍 <i>{lang === 'en' ? `Your responses suggest your current oral hygiene habits are generally good, leading to a ${severityEn.toLowerCase()} overall risk score.` : `Câu trả lời của bạn cho thấy thói quen vệ sinh răng miệng hiện tại của bạn nhìn chung là tốt, dẫn đến tổng điểm nguy cơ ở mức ${severityVi.toLowerCase()}.`}</i></p>
                                                    <p>{lang === 'en' ? 'To maintain this positive state and further enhance your oral well-being, please consider these recommendations:' : 'Để duy trì tình trạng tích cực này và nâng cao hơn nữa sức khỏe răng miệng của bạn, vui lòng xem xét các khuyến nghị sau:'}</p>
                                                    <ul style={{ listStyleType: 'disc', marginLeft: '20px' }}>
                                                        <li style={{ marginBottom: '10px' }}>
                                                            <b>{lang === 'en' ? 'Continue more thorough oral hygiene:' : 'Tiếp tục vệ sinh răng miệng kỹ lưỡng hơn:'}</b>
                                                            {lang === 'en' ? ' Remember to brush your teeth thoroughly twice a day, floss daily, and gently clean your tongue.' : ' Hãy nhớ chải răng kỹ hai lần một ngày, dùng chỉ nha khoa hàng ngày và nhẹ nhàng làm sạch lưỡi.'}
                                                        </li>
                                                        <li style={{ marginBottom: '10px' }}>
                                                            <b>{lang === 'en' ? 'Stay hydrated:' : 'Uống đủ nước:'}</b>
                                                            {lang === 'en' ? ' Drinking plenty of water throughout the day is important for saliva production, which naturally helps cleanse your mouth.' : ' Uống nhiều nước trong ngày rất quan trọng cho việc sản xuất nước bọt, giúp làm sạch miệng một cách tự nhiên.'}
                                                        </li>
                                                        <li style={{ marginBottom: '10px' }}>
                                                            <b>{lang === 'en' ? 'Maintain a balanced diet:' : 'Duy trì chế độ ăn uống cân bằng:'}</b>
                                                            {lang === 'en' ? ' A nutritious diet that supports overall health also benefits your oral environment.' : ' Một chế độ ăn uống hỗ trợ sức khỏe tổng thể cũng có lợi cho môi trường miệng của bạn.'}
                                                        </li>
                                                    </ul>
                                                </div>
                                            ) : (
                                                <div>
                                                    <p>🔍 <b>{lang === 'en' ? 'Your responses indicate some factors that may be contributing to halitosis.' : 'Câu trả lời của bạn cho thấy có một số yếu tố có thể đang góp phần gây nên tình trạng hôi miệng.'}</b></p>
                                                    <p>{lang === 'en' ? 'Below are some personalized recommendations based on your answers, which we hope will help you better understand and improve your condition.' : 'Dưới đây là một số lời khuyên cá nhân hoá theo câu trả lời của bạn, hy vọng sẽ giúp bạn hiểu rõ hơn và cải thiện tình trạng này.'}</p>

                                                    <p><b>{lang === 'en' ? 'We noticed a few areas based on your responses:' : 'Chúng tôi nhận thấy một vài điểm dựa trên câu trả lời của bạn:'}</b></p>

                                                    {concernsAndRecommendationsDetails.map((item, index) => {
                                                        const [questionEn, questionVi] = item.question.split(' / ');
                                                        const [adviceEn, adviceVi] = item.advice.split('<br>');

                                                        return (
                                                            <div key={index} style={{ marginBottom: '20px' }}>
                                                                <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>
                                                                    {lang === 'en' ? questionEn : questionVi}
                                                                </p>
                                                                <p style={{ marginLeft: '20px' }}>
                                                                    <b>➤</b> {lang === 'en' ? adviceEn : adviceVi}
                                                                </p>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {totalScore > 2 && (
                                        <div className="recommendations-card">
                                            <h4 className="recommendations-title">
                                                {lang === 'en' ? 'General Recommendations' : 'Khuyến nghị chung'}
                                            </h4>
                                            <p><b>{lang === 'en' ? `With your current risk level of '${severityEn}', you need to further improve your oral health:` : `Với mức độ nguy cơ hiện tại là '${severityVi}', do đó bạn cần phải nâng cao hơn nữa sức khỏe răng miệng của bạn:`}</b></p>
                                            <ul className="recommendations-list">
                                                <li style={{ marginBottom: '10px' }}>
                                                    <b>{lang === 'en' ? 'Continue more thorough oral hygiene:' : 'Tiếp tục vệ sinh răng miệng kỹ lưỡng hơn:'}</b>
                                                    {lang === 'en' ? ' Remember to brush your teeth thoroughly twice a day, floss daily, and gently clean your tongue.' : ' Hãy nhớ chải răng kỹ hai lần một ngày, dùng chỉ nha khoa hàng ngày và nhẹ nhàng làm sạch lưỡi.'}
                                                </li>
                                                <li style={{ marginBottom: '10px' }}>
                                                    <b>{lang === 'en' ? 'Stay hydrated:' : 'Uống đủ nước:'}</b>
                                                    {lang === 'en' ? ' Drinking plenty of water throughout the day is important for saliva production, which naturally helps cleanse your mouth.' : ' Uống nhiều nước trong ngày rất quan trọng cho việc sản xuất nước bọt, giúp làm sạch miệng một cách tự nhiên.'}
                                                </li>
                                                <li style={{ marginBottom: '10px' }}>
                                                    <b>{lang === 'en' ? 'Maintain a balanced diet:' : 'Duy trì chế độ ăn uống cân bằng:'}</b>
                                                    {lang === 'en' ? ' A nutritious diet that supports overall health also benefits your oral environment.' : ' Một chế độ ăn uống hỗ trợ sức khỏe tổng thể cũng có lợi cho môi trường miệng của bạn.'}
                                                </li>
                                                <li style={{ marginBottom: '10px' }}>
                                                    <b>{lang === 'en' ? 'Schedule regular dental check-ups:' : 'Khám răng định kỳ:'}</b>
                                                    {lang === 'en' ? ' Visit your dentist every six months for professional cleaning and examination.' : ' Lên lịch đến nha sĩ mỗi 6 tháng để được làm sạch và kiểm tra chuyên sâu.'}
                                                </li>
                                                <li style={{ marginBottom: '10px' }}>
                                                    <b>{lang === 'en' ? 'Consider a professional assessment:' : 'Cân nhắc khám chuyên sâu:'}</b>
                                                    {lang === 'en' ? ' Try to arrange an appointment for a bad breath assessment at FV Hospital if your condition does not improve after diligently improving your oral health.' : ' Cố gắng sắp xếp đến khám đánh giá hôi miệng tại bệnh viện FV nếu mức độ hôi miệng không cải thiện sau khi đã cố gắng nâng cao sức khỏe răng miệng.'}
                                                </li>
                                            </ul>
                                        </div>
                                    )}
                                </>
                            );
                        })()}
                    </div>

                    <div style={{ textAlign: 'center' }}>
                        <MT_Button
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
                            {lang === 'en' ? '📌 For Professional Consultation, please contact us:' : '📌 Để được tư vấn chuyên sâu, vui lòng liên hệ với chúng tôi:'}
                        </h4>
                        <div className="contact-info">
                            <p className="contact-hospital">
                                {lang === 'en' ? 'FV Hospital' : 'Bệnh viện FV'}
                            </p>
                            <p className="contact-detail">🏥 {lang === 'en' ? 'Address' : 'Địa chỉ'}: 6 Nguyễn Lương Bằng, Tân Phú, Quận 7, TP. Hồ Chí Minh</p>
                            <p className="contact-detail">📞 {lang === 'en' ? 'Phone' : 'Điện thoại'}: +84 28 35 11 3333</p>
                            <p className="contact-detail">📧 Email: information@fvhospital.com</p>
                            <p className="contact-detail">🌐 Website: <a href="https://www.fvhospital.com/contact-us/hospital-contact-information/" target="_blank" rel="noopener noreferrer" className="contact-link">
                                https://www.fvhospital.com/contact-us/hospital-contact-information/
                            </a></p>
                        </div>
                    </div>

                    <div className="footer-message">
                        <p className="footer-text">
                            {lang === 'en'
                                ? 'We hope that the results and advice above have helped you better understand your risk of bad breath and suggested practical solutions. You\'re not alone in your journey to improve your breath — this is not only an oral health concern but can also be a sign of an underlying systemic condition. Don\'t worry — we\'re here to support you every step of the way, with the right and effective treatment options.'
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
                cancelButtonProps={{ className: 'modal-cancel-button' }}
            >
                <p>{lang === 'en' ? 'Are you sure to send a new Assessment?' : 'Bạn có muốn đánh giá lại không?'}</p>
            </Modal>
        </div>
    )
}

export default AssessmentResults 