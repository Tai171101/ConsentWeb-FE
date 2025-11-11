import React from 'react'
import PropTypes from '../../common/PropTypes'
import dayjs from 'dayjs'
import langData from '../../lang/langData'
import { DatePicker as AntdDatePicker } from 'antd'

const UIP_DatePicker = ({
  question,
  required,
  field,
  onChangeDatePicker,
  renderNoteNull,
  tabIndex,
  lang,
  value,
  format
}) => {
  // ✅ Giá trị hiện tại, nếu có trong value[field]
  const currentValue = value?.[field] ? dayjs(value[field]) : null

  // ✅ Xử lý khi chọn ngày
  const handleChange = (date) => {
    if (onChangeDatePicker) {
      onChangeDatePicker(field, date) // truyền cả field và date để linh hoạt
    }
  }

  return (
    <div className="col-sm-6">
      <div className="home-page-content-title">
        <h5>
          {question} {required && <span> *</span>}
        </h5>

        <AntdDatePicker
          value={currentValue}
          onChange={handleChange}
          format={format || 'DD/MM/YYYY'}
          placeholder={langData[lang]?.inputPlaceholder || ''}
          tabIndex={tabIndex}
          className="w-full"
        />

        {required && typeof renderNoteNull === 'function' && renderNoteNull(field)}
      </div>
    </div>
  )
}

UIP_DatePicker.propTypes = {
  question: PropTypes.string,
  required: PropTypes.bool,
  value: PropTypes.object,
  field: PropTypes.string,
  onChangeDatePicker: PropTypes.func,
  renderNoteNull: PropTypes.func,
  tabIndex: PropTypes.number,
  lang: PropTypes.string,
  format: PropTypes.oneOfType([PropTypes.string, PropTypes.func])
}

UIP_DatePicker.defaultProps = {
  lang: 'en',
  renderNoteNull: () => null
}

export default UIP_DatePicker


// import React from 'react'
// import PropTypes from '../../common/PropTypes'
// import dayjs from 'dayjs'
// import langData from '../../lang/langData'
// import { DatePicker as AntdDatePicker } from 'antd'
// import { ThaiDatePicker } from 'thaidatepicker-react'

// const UIP_DatePicker = ({
//   question,
//   required,
//   field,
//   onChangeDatePicker,
//   renderNoteNull,
//   tabIndex,
//   lang,
//   value,
//   format
// }) => {
//   const handleThaiDateChange = (christDate, buddhistDate) => {
//     if (onChangeDatePicker) onChangeDatePicker(christDate)
//   }

//   const handleChange = (date) => {
//     if (onChangeDatePicker) onChangeDatePicker(date)
//   }

//   const currentValue = value?.[field] ? dayjs(value[field]) : null

//   return (
//     <div className="col-sm-6">
//       <div className="home-page-content-title">
//         <h5>
//           {question} {required && <span> *</span>}
//         </h5>

//         {lang === 'th' ? (
//           <ThaiDatePicker
//             value={currentValue}
//             onChange={handleThaiDateChange}
//             displayFormat={format || 'DD MMMM YYYY'}
//             inputProps={{
//               placeholder: langData[lang].inputPlaceholder,
//               tabIndex: tabIndex
//             }}
//           />
//         ) : (
//          <AntdDatePicker
//   value={value?.[field] ? dayjs(value[field]) : null}
//   onChange={(date) => onChangeDatePicker(date)}
//   format="DD/MM/YYYY"
// />
//         )}

//         {required && typeof renderNoteNull === 'function' && renderNoteNull(field)}
//       </div>
//     </div>
//   )
// }

// UIP_DatePicker.propTypes = {
//   question: PropTypes.string,
//   required: PropTypes.bool,
//   value: PropTypes.object,
//   field: PropTypes.string,
//   onChangeDatePicker: PropTypes.func,
//   renderNoteNull: PropTypes.func,
//   tabIndex: PropTypes.number,
//   lang: PropTypes.string,
//   format: PropTypes.oneOfType([PropTypes.string, PropTypes.func])
// }

// UIP_DatePicker.defaultProps = {
//   lang: 'en',
//   renderNoteNull: () => null
// }

// export default UIP_DatePicker



// import React from 'react'
// import PropTypes from '../../common/PropTypes'
// import dayjs from 'dayjs'
// import langData from '../../lang/langData'
// import { DatePicker as AntdDatePicker } from 'antd'
// import { ThaiDatePicker } from 'thaidatepicker-react'

// const propTypes = {
//   question: PropTypes.string,
//   required: PropTypes.bool,
//   value: PropTypes.object,
//   field: PropTypes.string,
//   onChangeDatePicker: PropTypes.func,
//   renderNoteNull: PropTypes.func,
//   tabIndex: PropTypes.number,
//   lang: PropTypes.string
// }

// const MAP_DatePicker = ({
//   question,
//   required,
//   field,
//   onChangeDatePicker,
//   renderNoteNull,
//   tabIndex,
//   lang,
//   value
// }) => {
//   const handleThaiDateChange = (christDate, buddhistDate) => {
//     onChangeDatePicker(christDate)
//   }

//   return (
//     <div className="col-sm-6">
//       <div className="home-page-content-title">
//         <h5>
//           {question} {required && <span> *</span>}
//         </h5>
//         {lang === 'th' ? (
//           <ThaiDatePicker
//             value={value?.[field] || null}
//             onChange={handleThaiDateChange}
//             displayFormat="DD MMMM YYYY"
//             inputProps={{
//               placeholder: langData[lang].inputPlaceholder,
//               tabIndex: tabIndex
//             }}
//           />
//         ) : (
//           <AntdDatePicker
//             className="fb-date-picker"
//             placeholder={langData[lang].inputPlaceholder}
//             onChange={(date) => onChangeDatePicker(date)}
//             size="large"
//             value={value?.[field] || null}
//             format="DD/MM/YYYY"
//             tabIndex={tabIndex}
//           />
//         )}
//         {required && renderNoteNull(field)}
//       </div>
//     </div>
//   )
// }

// MAP_DatePicker.propTypes = propTypes

// MAP_DatePicker.defaultProps = {
//   lang: 'en'
// }

// export default MAP_DatePicker
