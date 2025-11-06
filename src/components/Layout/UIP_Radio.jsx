import { Radio } from 'antd'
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
  options: PropTypes.array,
  tabIndex: PropTypes.number,
  lang: PropTypes.string
}

const UIP_Radio = ({
  question,
  required,
  value,
  field,
  handleInputChange,
  renderNoteNull,
  options = [],
  tabIndex,
  lang
}) => {
  return (
    <div className="">
      <div className="home-page-content-title">
        <h5>
          {question} {required && <span> *</span>}
        </h5>
        <Radio.Group
          value={value[field] || ''}
          tabIndex={tabIndex}
          onChange={(e) => handleInputChange(field, e.target.value)}
          style={{ display: 'flex', flexDirection: 'row', gap: 4,  flexWrap: 'wrap'      }}>
          {options.map((opt, idx) => (
            <Radio key={idx} value={opt} style={{ marginBottom: 8 }}>
              {opt}
            </Radio>
          ))}
        </Radio.Group>
        {required && renderNoteNull && renderNoteNull(field)}
      </div>
    </div>
  )
}

UIP_Radio.propTypes = propTypes

UIP_Radio.defaultProps = {
  lang: 'en'
}

export default UIP_Radio
