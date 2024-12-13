import React from 'react'
import PropTypes from '../../common/PropTypes'

const propTypes = {
  type: PropTypes.string
}

const MAP_Footer = ({ type }) => {
  const className = `fb-footer${type ? `-${type}` : ''}`
  const email = 'customerservice@motul.com.sg'
  const website = 'motul.com'
  const footer = [
    { text: 'MOTUL APAC Headquarters', isBold: true, isItalic: false, isUnder: false },
    { text: 'Motul Asia Pacific Pte. Ltd.', isBold: true, isItalic: false, isUnder: false },
    {
      text: '1A International Business Park, #06-03 609933 Singapore',
      isBold: false,
      isItalic: false,
      isUnder: false
    },
    { text: 'Office: +65 6665 8100', isBold: false, isItalic: false, isUnder: false }
  ]

  return (
    <div className={className}>
      <p>Contact us:</p>
      {footer.map((item, index) => (
        <p
          key={index}
          style={{
            fontWeight: item.isBold ? 'bold' : 'normal',
            fontStyle: item.isItalic ? 'italic' : 'normal',
            textDecoration: item.isUnder ? 'underline' : 'none'
          }}>
          {item.text}
        </p>
      ))}
      <p>
        <span>Email: </span>
        <a href={`mailto:${email}`}>{email}</a>
      </p>
      <p>
        Website: <a href={`https://${website}`}>{website}</a>
      </p>
    </div>
  )
}

MAP_Footer.propTypes = propTypes

export default MAP_Footer
