import React from 'react'
import PropTypes from '../../common/PropTypes'

const UIP_Checkbox = ({
  question,
  required,
  field,
  value,
  handleInputChange,
  handleCheckboxChange,
  lang
}) => {
  // ✅ Giá trị hiện tại (true/false)
  const checked = value?.[field] ?? false

  // ✅ Khi tick/untick
  const onChange = (e) => {
    const checkedValue = e.target.checked

    // Ưu tiên hàm riêng cho checkbox nếu có
    if (handleCheckboxChange) {
      handleCheckboxChange(field, checkedValue)
    } else if (handleInputChange) {
      handleInputChange(field, checkedValue)
    }
  }

  return (
    <div className="fvh-checkbox-item">
      <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
       
          <div className="home-page-content-title">
            <h5>
              {question} {required && <span style={{ color: 'red' }}> *</span>}
            </h5>
         
        </div>

        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          style={{ width: 18, height: 18 }}
        />
      </label>
    </div>
  )
}

UIP_Checkbox.propTypes = {
  question: PropTypes.string,
  required: PropTypes.bool,
  field: PropTypes.string,
  value: PropTypes.object,
  handleInputChange: PropTypes.func,
  handleCheckboxChange: PropTypes.func,
  lang: PropTypes.string
}

export default UIP_Checkbox

// import React from 'react'
// import PropTypes from '../../common/PropTypes'

// const propTypes = {
//   question: PropTypes.string,
//   required: PropTypes.bool,
//   field: PropTypes.string,
//   value: PropTypes.object,
//   handleInputChange: PropTypes.func,
//   handleCheckboxChange: PropTypes.func,
//   lang: PropTypes.string,
//   showDetailBtn: PropTypes.bool
// }

// const UIP_Checkbox = ({
//   question,
//   required,
//   field,
//   value,
//   handleInputChange,
//   handleCheckboxChange,
//   lang,
//   showDetailBtn = true
// }) => {
//   return (
//     <label className="mt-checkbox-label">
//       <input
//         type="checkbox"
//         checked={Boolean(value?.[field])}
//         onChange={(e) =>
//           handleCheckboxChange
//             ? handleCheckboxChange(field, e.target.checked)
//             : handleInputChange({
//                 target: { name: field, value: e.target.checked }
//               })
//         }
//       />
//     </label>
//   )
// }

// UIP_Checkbox.propTypes = propTypes
// export default UIP_Checkbox
