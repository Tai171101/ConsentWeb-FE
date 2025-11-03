import TextArea from 'antd/es/input/TextArea'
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
  inputCheckEmail: PropTypes.bool,
  tabIndex: PropTypes.number,
  lang: PropTypes.string
}

const UIP_TextArea = ({
  question,
  required,
  value,
  field,
  handleInputChange,
  renderNoteNull,
  tabIndex,
  lang
}) => {
  const minRow = window.innerWidth <= 425 ? 5 : 3
  const maxRow = window.innerWidth <= 425 ? 5 : 3
  return (
    <div className="home-page-content-title-col-12">
      <h5>
        {question} {required && <span> *</span>}
      </h5>
      <TextArea
        autoSize={{ minRows: minRow, maxRows: maxRow }}
        onChange={(e) => handleInputChange(field, e.target.value)}
        maxLength={255}
        tabIndex={tabIndex}
        value={value[field]}
        placeholder={langData[lang].inputPlaceholder}
      />
      {renderNoteNull(field)}
    </div>
  )
}

UIP_TextArea.propTypes = propTypes

UIP_TextArea.defaultProps = {
  lang: 'en'
}

export default UIP_TextArea
