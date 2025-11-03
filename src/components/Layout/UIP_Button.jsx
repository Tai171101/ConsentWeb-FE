import React from 'react'
import PropTypes from '../../common/PropTypes'
import '../../styles/style.scss'

const propTypes = {
  content: PropTypes.string.isRequired,
  type: PropTypes.string.isRequired,
  func: PropTypes.func,
  tabIndex: PropTypes.number
}

const UIP_Button = ({ content, type, func, tabIndex }) => {
  
  return (
    <button
     className={`btn btn-light ${
  type === 'white'
    ? 'fb-button-white'
    : type === 'red'
    ? 'fb-button-red'
    : type === 'checkbox' || type === 'Details'
    ? 'fb-button-checkbox'
    : ''
}`}

      onClick={func}
      tabIndex={tabIndex}>
      {content}
    </button>
  )
}

UIP_Button.propTypes = propTypes

export default UIP_Button
