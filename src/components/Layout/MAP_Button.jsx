import React from 'react'
import PropTypes from '../../common/PropTypes'
import '../../styles/style.scss'

const propTypes = {
  content: PropTypes.string.isRequired,
  type: PropTypes.string.isRequired,
  func: PropTypes.func // Hàm được truyền vào
}

const MAP_Button = ({ content, type, func }) => {
  return (
    <button
      className={`btn btn-light ${type === 'white' ? 'fb-button-white' : 'fb-button-red'}`}
      onClick={func}>
      {content}
    </button>
  )
}

MAP_Button.propTypes = propTypes

export default MAP_Button
