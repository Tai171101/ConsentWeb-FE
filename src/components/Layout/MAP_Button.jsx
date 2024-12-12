import React from 'react'
import PropTypes from '../../common/PropTypes'
import '../../styles/style.scss'

const propTypes = {
  currentPage: PropTypes.number,
  type: PropTypes.string,
  content: PropTypes.string,
  handleChangePage: PropTypes.func,
  handleChangeScreen: PropTypes.func,
  handleSubmit: PropTypes.func
}

const MAP_Button = ({
  currentPage,
  type,
  content,
  handleChangePage,
  handleChangeScreen,
  handleSubmit
}) => {
  switch (type) {
    case 'start':
      return (
        <button className="btn btn-light fb-button-red" onClick={handleChangeScreen('Content')}>
          {content}
        </button>
      )
    case 'submit':
      return (
        <button type="submit" className="btn btn-light fb-button-red" onClick={handleSubmit()}>
          {content}
        </button>
      )
    case 'next':
      return (
        <button className="page-link fb-button-red" onClick={handleChangePage(currentPage + 1)}>
          {content}
        </button>
      )
    case 'previous':
      return (
        <button className="page-link fb-button-white" onClick={handleChangePage('Start')}>
          {content}
        </button>
      )
    case 'other':
      return (
        <button type="submit" className="btn btn-light fb-button-red" onClick={handleChangePage()}>
          {content}
        </button>
      )
    default:
      return <div></div>
  }
}

MAP_Button.propTypes = propTypes

export default MAP_Button
