import { Select } from 'antd'
import React from 'react'
import PropTypes from '../../common/PropTypes'
import langData from '../../lang/langData'

const propTypes = {
  question: PropTypes.string,
  required: PropTypes.bool,
  value: PropTypes.object,
  field: PropTypes.string,
  handleInputChange: PropTypes.func,
  renderNoteNull: PropTypes.func,
  array: PropTypes.array,
  setInputValuesPage1: PropTypes.func,
  tabIndex: PropTypes.number,
  langData: PropTypes.object
}

const FVH_Select = ({
  question,
  required,
  value,
  field,
  handleInputChange,
  renderNoteNull,
  setInputValuesPage1,
  tabIndex,
  array,
  lang
}) => {
  return (
    <div className="col-sm-6">
      <div className="home-page-content-title">
        <h5>
          {question} {required && <span> *</span>}
        </h5>
        <Select
          size={window.innerWidth <= 425 ? 'large' : 'large'}
          value={value[field]}
          tabIndex={tabIndex}
          fontSize="15px"
          showSearch
          virtual
          filterOption={(input, option) =>
            option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0
          }
          placeholder={langData[lang].select_placeholder}
          options={array}
          className="ant-select-selection"
          onChange={(selectedValue, option) => {
            if (field === 'regionInput') {
              setInputValuesPage1({
                ...value,
                ['regionInput']: option.label,
                ['codeInput']: option.num_code
              })
            } else if (field === 'youareInput') {
              handleInputChange('youareInput', option.label)
            }
          }}
        />

        {renderNoteNull(field)}
      </div>
    </div>
  )
}

FVH_Select.propTypes = propTypes

export default FVH_Select
