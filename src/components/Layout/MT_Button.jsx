import React from 'react'
import PropTypes from '../../common/PropTypes'
import '../../styles/style.scss'

const propTypes = {
  content: PropTypes.string.isRequired,
  type: PropTypes.string.isRequired,
  func: PropTypes.func,
  tabIndex: PropTypes.number
}

const FVH_Button = ({ content, type, func, tabIndex }) => {
  return (
    <button
      className={`btn btn-light ${type === 'white' ? 'fb-button-white' : 'fb-button-red'}`}
      onClick={func}
      tabIndex={tabIndex}>
      {content}
    </button>
  )
}

FVH_Button.propTypes = propTypes

export default FVH_Button
