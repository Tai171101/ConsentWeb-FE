import { DatePicker } from 'antd'
import React from 'react'
import PropTypes from '../../common/PropTypes'
import moment from 'moment'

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
  value,
  onChangeDatePicker,
  renderNoteNull,
  tabIndex
}) => {
  console.log(value[field])
  return (
    <div>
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
          defaultValue={moment(value[field], 'DD/MM/YYYY')}
          tabIndex={tabIndex}
        />

        {required && renderNoteNull(field)}
      </div>
    </div>
  )
}

MAP_DatePicker.propTypes = propTypes

export default MAP_DatePicker
