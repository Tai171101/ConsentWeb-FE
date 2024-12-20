import { Input } from 'antd'
import React from 'react'
import PropTypes from '../../common/PropTypes'

const propTypes = {
  question: PropTypes.string,
  required: PropTypes.bool,
  value: PropTypes.object,
  field: PropTypes.string,
  handleInputChange: PropTypes.func,
  renderNoteNull: PropTypes.func,
  inputCheckEmail: PropTypes.bool,
  tabIndex: PropTypes.number
}

const MAP_Input = ({
  question,
  required,
  value,
  field,
  handleInputChange,
  renderNoteNull,
  inputCheckEmail,
  tabIndex
}) => {
  return (
    <div className="col-sm-6 ">
      <div className="home-page-content-title">
        <h5>
          {question} {required && <span> *</span>}
        </h5>
        {field === 'phoneInput' ? (
          <div style={{ display: 'flex', gap: '0' }}>
            <Input
              value={value.codeInput ? `+${value.codeInput}` : ''}
              readOnly
              style={{ width: '100px', marginRight: '10px' }}
            />
            <Input
              placeholder="Input your answer"
              value={value[field]}
              tabIndex={tabIndex}
              onInput={(e) => {
                const inputValue = e.target.value

                if (field === 'phoneInput') {
                  const phoneValue = inputValue.replace(/[^\d]/g, '')
                  handleInputChange(field, phoneValue)
                } else {
                  handleInputChange(field, inputValue)
                }
              }}></Input>
          </div>
        ) : (
          <Input
            placeholder="Input your answer"
            value={value[field]}
            tabIndex={tabIndex}
            onInput={(e) => {
              const inputValue = e.target.value

              if (field === 'phoneInput') {
                const phoneValue = inputValue.replace(/[^\d]/g, '')
                handleInputChange(field, phoneValue)
              } else {
                handleInputChange(field, inputValue)
              }
            }}></Input>
        )}
        {required && renderNoteNull(field)}
        {field === 'emailInput' && inputCheckEmail === false && (
          <p className="note-null">Invalid email format</p>
        )}
      </div>
    </div>
  )
}

MAP_Input.propTypes = propTypes

export default MAP_Input
