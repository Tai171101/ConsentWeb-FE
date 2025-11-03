import React from 'react'
import { Select } from 'antd'

const UIP_Select = ({
  question,
  required,
  field,
  value,
  handleInputChange,
  array,
  lang,
  tabIndex,
  renderNoteNull,
}) => {
  const selectedValue = value?.[field] || null

  const onChange = (val) => {
    // ✅ Cập nhật state cha
    handleInputChange(field, val)
  }

  return (
    <div className="col-sm-12">
      <div className="home-page-content-title">
        <h5>
          {question} {required && <span> *</span>}
        </h5>
        <Select
          value={selectedValue}
          onChange={onChange}
          options={array}
          placeholder="Chọn..."
          style={{ width: '100%' }}
          tabIndex={tabIndex}
        />
        {required && renderNoteNull && renderNoteNull(field)}
      </div>
    </div>
  )
}

export default UIP_Select


// import { Select } from 'antd'
// import React from 'react'
// import PropTypes from '../../common/PropTypes'
// import langData from '../../lang/langData'

// const propTypes = {
//   question: PropTypes.string,
//   required: PropTypes.bool,
//   value: PropTypes.object,
//   field: PropTypes.string,
//   handleInputChange: PropTypes.func,
//   renderNoteNull: PropTypes.func,
//   array: PropTypes.array,
//   setInputValuesPage1: PropTypes.func,
//   tabIndex: PropTypes.number,
//   langData: PropTypes.object
// }
//  const onChange = (val) => {
   
//     handleInputChange(field, val)
//   }
// const UIP_Select = ({
//   question,
//   required,
//   value,
//   field,
//   handleInputChange,
//   renderNoteNull,
//   setInputValuesPage1,
//   tabIndex,
//   array,
//   lang
// }) => {
//   return (
//     <div className="col-sm-12">
//       <div className="home-page-content-title">
//         <h5>
//           {question} {required && <span> *</span>}
//         </h5>
//         <Select
//           size={window.innerWidth <= 425 ? 'large' : 'large'}
//           value={value[field]}
//           tabIndex={tabIndex}
//           fontSize="15px"
//           showSearch
//           virtual
//           filterOption={(input, option) =>
//             option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0
//           }
//           placeholder={langData[lang].select_placeholder}
//           options={array}
//           className="ant-select-selection"
//           onChange={(selectedValue, option) => {
//             if (field === 'regionInput') {
//               setInputValuesPage1({
//                 ...value,
//                 ['regionInput']: option.label,
//                 ['codeInput']: option.num_code
//               })
//             } else if (field === 'youareInput') {
//               handleInputChange('youareInput', option.label)
//             }
//           }}
//         />

//         {renderNoteNull(field)}
//       </div>
//     </div>
//   )
// }

// UIP_Select.propTypes = propTypes

// export default UIP_Select
