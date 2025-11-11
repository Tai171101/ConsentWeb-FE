import React, { useRef } from 'react'
import PropTypes from '../../common/PropTypes'
import langData from '../../lang/langData'

const UIP_Attachment = ({ question, required, field, value, handleInputChange, lang }) => {
  const fileInputRef = useRef()

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files || [])
    const existingFiles = Array.isArray(value?.[field]) ? value[field] : []
    const updatedFiles = [...existingFiles, ...files]
    handleInputChange(field, updatedFiles) // lưu mảng file vào state
  }

  const handleRemoveFile = (index) => {
    const updatedFiles = value?.[field]?.filter((_, i) => i !== index) || []
    handleInputChange(field, updatedFiles)
  }

  const handleClearAll = () => {
    fileInputRef.current.value = ''
    handleInputChange(field, [])
  }

  const formatFileName = (name, maxLength = 20) => {
    if (!name) return 'Unknown file'
    const lastDot = name.lastIndexOf('.')
    if (lastDot === -1) return name.length > maxLength ? name.slice(0, maxLength) + '...' : name

    const base = name.slice(0, lastDot)
    const ext = name.slice(lastDot)

    if (base.length > maxLength) {
      return base.slice(0, maxLength) + '...' + ext
    }
    return name
  }

  return (
    <div className="col-sm-6">
      <div className="home-page-content-title">
        <h5>
          {question}
          {required && <span style={{ color: 'red' }}> *</span>}
        </h5>

        <input
          type="file"
          ref={fileInputRef}
          multiple
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png, .pptx, .ppt, .zip, .xlsx, .csv"
          onChange={handleFilesChange}
          style={{ marginBottom: 8 }}
        />

        {value?.[field]?.length > 0 && (
          <div style={{ marginTop: 6 }}>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {value[field].map((file, idx) => (
                <li
                  key={idx}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, maxWidth: '100%' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      maxWidth: 200,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                    📎 {formatFileName(file?.name, 20)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(idx)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: 'red',
                      cursor: 'pointer',
                      fontSize: 12
                    }}>
                    ✖
                  </button>
                </li>
              ))}
            </ul>
            {/* <button
              type="button"
              onClick={handleClearAll}
              style={{
                border: '1px solid #ccc',
                background: 'transparent',
                padding: '4px 8px',
                borderRadius: 4,
                cursor: 'pointer',
                marginTop: 4
              }}>
              {langData[lang].removeAllFiles || 'Remove all'}
            </button> */}
          </div>
        )}
      </div>
    </div>
  )
}

UIP_Attachment.propTypes = {
  question: PropTypes.string,
  required: PropTypes.bool,
  field: PropTypes.string,
  value: PropTypes.object,
  handleInputChange: PropTypes.func,
  lang: PropTypes.string
}

UIP_Attachment.defaultProps = {
  lang: 'en'
}

export default UIP_Attachment
