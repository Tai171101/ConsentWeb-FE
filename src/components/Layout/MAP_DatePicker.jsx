import { DatePicker } from 'antd'
import React from 'react'
import PropTypes from '../../common/PropTypes'

const propTypes = {
  question: PropTypes.string,
  required: PropTypes.bool,
  value: PropTypes.object,
  field: PropTypes.string,
  onChangeDatePicker: PropTypes.func,
  renderNoteNull: PropTypes.func,
  tabIndex: PropTypes.number
}

const MAP_DatePicker = ({
  question,
  required,
  field,
  onChangeDatePicker,
  renderNoteNull,
  tabIndex
}) => {
  return (
    <div className="col-sm-6">
      <div className="home-page-content-title">
        <h5>
          {question} {required && <span> *</span>}
        </h5>
        <DatePicker
          className="fb-date-picker"
          placeholder="Select your answer"
          onChange={onChangeDatePicker}
          size="large"
          format="DD/MM/YYYY"
          tabIndex={tabIndex}
        />
        {required && renderNoteNull(field)}
      </div>
    </div>
  )
}

MAP_DatePicker.propTypes = propTypes

export default MAP_DatePicker
