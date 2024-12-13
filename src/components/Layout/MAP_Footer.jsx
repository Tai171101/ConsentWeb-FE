import React from 'react'
import PropTypes from '../../common/PropTypes'

const propTypes = {
  type: PropTypes.string
}

const MAP_Footer = ({ type }) => {
  const className = `fb-footer${type ? `-${type}` : ''}`

  return (
    <div className={className} style={{}}>
      <p>Contact us:</p>
      <p style={{ fontWeight: 'bold' }}>
        Vietnam Lubricants & Chemicals J/S Company (Vilube Corp.)
      </p>
      <p>Pearl Plaza Building, 29th Fl, 561A Dien Bien Phu Street, Ward 25,</p>
      <p>Hotline : +84 (28) 3513 6026</p>
      <p>
        <span>Email: </span>
        <a href="mailto:customerservice@vilube.com.vn">customerservice@vilube.com.vn</a>
      </p>
      <p>
        Website: <a href="https://motul.com">motul.com</a> |{' '}
        <a href="https://vilube.com">vilube.com</a>
      </p>
    </div>
  )
}

MAP_Footer.propTypes = propTypes

export default MAP_Footer
