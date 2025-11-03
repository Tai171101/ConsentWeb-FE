
import React from 'react'
import PropTypes from '../../common/PropTypes'


const propTypes = {
  question: PropTypes.string,
  required: PropTypes.bool,
  field: PropTypes.string,
  value: PropTypes.object,
  handleInputChange: PropTypes.func,
  handleCheckboxChange: PropTypes.func,
  lang: PropTypes.string,
  showDetailBtn: PropTypes.bool
}

const UIP_Checkbox = ({
  question,
  required,
  field,
  value,
  handleInputChange,
  handleCheckboxChange,
  lang,
  showDetailBtn = true
}) => {
  return (
    <label className="mt-checkbox-label">
      <input
        type="checkbox"
        checked={Boolean(value?.[field])}
        onChange={(e) =>
          handleCheckboxChange
            ? handleCheckboxChange(field, e.target.checked)
            : handleInputChange({
                target: { name: field, value: e.target.checked }
              })
        }
      />
    </label>
  )
}

UIP_Checkbox.propTypes = propTypes
export default UIP_Checkbox
