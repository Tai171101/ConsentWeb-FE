import { Select } from 'antd'
import React from 'react'
import PropTypes from '../../common/PropTypes'

const propTypes = {
  question: PropTypes.string,
  required: PropTypes.bool,
  value: PropTypes.object,
  field: PropTypes.string,
  handleInputChange: PropTypes.func,
  renderNoteNull: PropTypes.func,
  array: PropTypes.array,
  setInputValuesPage1: PropTypes.func,
  tabIndex: PropTypes.number
}

const MAP_Select = ({
  question,
  required,
  value,
  field,
  handleInputChange,
  renderNoteNull,
  setInputValuesPage1,
  tabIndex,
  array
}) => {
  return (
    <div className="home-page-content-title">
      <h5>
        {question} {required && <span> *</span>}
      </h5>
      <Select
        size={window.innerWidth <= 425 ? 'medium' : 'large'}
        value={value[field]}
        tabIndex={tabIndex}
        fontSize="15px"
        showSearch
        filterOption={(input, option) =>
          option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0
        }
        placeholder="Select your answer"
        options={array}
        className="ant-select-selection"
        onChange={(selectedValue, option) => {
          console.log(option.label)
          if (field === 'regionInput') {
            setInputValuesPage1({
              ...value,
              ['regionInput']: option.label,
              ['codeInput']: selectedValue
            })
          } else if (field === 'youareInput') {
            handleInputChange('youareInput', option.label)
          }
        }}
      />

      {renderNoteNull(field)}
    </div>
  )
}

MAP_Select.propTypes = propTypes

export default MAP_Select
