import React from 'react'
import PropTypes from '../../common/PropTypes'
import langData from '../../lang/langData'

const propTypes = {
  type: PropTypes.string
}

const MAP_Footer = ({ type }) => {
  const lang = localStorage.getItem('lang') || 'en'
  const t = langData[lang]?.footer || {}

  const className = `fb-footer${type ? `-${type}` : ''}`
  const footer = t.details || []
  const email = t.email || 'sm-bkk-customerservice@motul.co.th'
  const website = t.website || 'motul.com'

  return (
    <div className={className}>
      <p>{t.contactTitle || 'Contact us:'}</p>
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
        <span>{t.emailLabel || 'Email:'} </span>
        <a href={`mailto:${email}`}>{email}</a>
      </p>
      <p>
        {t.websiteLabel || 'Website:'} <a href={`https://${website}`}>{website}</a>
      </p>
    </div>
  )
}

MAP_Footer.propTypes = propTypes

export default MAP_Footer
