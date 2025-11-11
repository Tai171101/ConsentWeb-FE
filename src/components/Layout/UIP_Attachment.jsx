import React, { useRef } from 'react'
import PropTypes from '../../common/PropTypes'
import langData from '../../lang/langData'

const UIP_Attachment = ({ question, required, field, value, handleInputChange, lang }) => {
  const fileInputRef = useRef()
  const MAX_FILES = 2
  const MAX_SIZE_MB = 3

  const handleFilesChange = (e) => {
    const newFiles = Array.from(e.target.files || [])
    const existingFiles = Array.isArray(value?.[field]) ? value[field] : []

    // Kiểm tra số lượng file
    if (existingFiles.length + newFiles.length > MAX_FILES) {
      alert(`Chỉ được chọn tối đa ${MAX_FILES} file.`)
     
      e.target.value = ''
      return
    }

    // Kiểm tra dung lượng từng file
    const oversizedFiles = newFiles.filter(f => f.size > MAX_SIZE_MB * 1024 * 1024)
    if (oversizedFiles.length > 0) {
      alert(`Mỗi file không được vượt quá ${MAX_SIZE_MB}MB.`)
      
      e.target.value = ''
      return
    }

    const updatedFiles = [...existingFiles, ...newFiles]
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
    return base.length > maxLength ? base.slice(0, maxLength) + '...' + ext : name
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
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.pptx,.ppt,.zip,.xlsx,.csv"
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
                    📎 {formatFileName(file?.name, 20)} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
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

            {value[field].length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                style={{
                  background: 'transparent',
                  border: '1px solid #ccc',
                  borderRadius: 4,
                  padding: '2px 6px',
                  fontSize: 12,
                  cursor: 'pointer'
                }}>
                Xóa tất cả
              </button>
            )}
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


// import React, { useRef } from 'react'
// import PropTypes from '../../common/PropTypes'
// import langData from '../../lang/langData'

// const UIP_Attachment = ({ question, required, field, value, handleInputChange, lang }) => {
//   const fileInputRef = useRef()

//   const handleFilesChange = (e) => {
//     const files = Array.from(e.target.files || [])
//     const existingFiles = Array.isArray(value?.[field]) ? value[field] : []
//     const updatedFiles = [...existingFiles, ...files]
//     handleInputChange(field, updatedFiles) // lưu mảng file vào state
//   }

//   const handleRemoveFile = (index) => {
//     const updatedFiles = value?.[field]?.filter((_, i) => i !== index) || []
//     handleInputChange(field, updatedFiles)
//   }

//   const handleClearAll = () => {
//     fileInputRef.current.value = ''
//     handleInputChange(field, [])
//   }

//   const formatFileName = (name, maxLength = 2) => {
//     if (!name) return 'Unknown file'
//     const lastDot = name.lastIndexOf('.')
//     if (lastDot === -1) return name.length > maxLength ? name.slice(0, maxLength) + '...' : name

//     const base = name.slice(0, lastDot)
//     const ext = name.slice(lastDot)

//     if (base.length > maxLength) {
//       return base.slice(0, maxLength) + '...' + ext
//     }
//     return name
//   }

//   return (
//     <div className="col-sm-6">
//       <div className="home-page-content-title">
//         <h5>
//           {question}
//           {required && <span style={{ color: 'red' }}> *</span>}
//         </h5>

//         <input
//           type="file"
//           ref={fileInputRef}
//           multiple
//           accept=".pdf,.doc,.docx,.jpg,.jpeg,.png, .pptx, .ppt, .zip, .xlsx, .csv"
//           onChange={handleFilesChange}
//           style={{ marginBottom: 8 }}
//         />

//         {value?.[field]?.length > 0 && (
//           <div style={{ marginTop: 6 }}>
//             <ul style={{ listStyle: 'none', padding: 0 }}>
//               {value[field].map((file, idx) => (
//                 <li
//                   key={idx}
//                   style={{ display: 'flex', alignItems: 'center', gap: 8, maxWidth: '100%' }}>
//                   <span
//                     style={{
//                       display: 'inline-block',
//                       maxWidth: 200,
//                       whiteSpace: 'nowrap',
//                       overflow: 'hidden',
//                       textOverflow: 'ellipsis'
//                     }}>
//                     📎 {formatFileName(file?.name, 20)}
//                   </span>
//                   <button
//                     type="button"
//                     onClick={() => handleRemoveFile(idx)}
//                     style={{
//                       border: 'none',
//                       background: 'transparent',
//                       color: 'red',
//                       cursor: 'pointer',
//                       fontSize: 12
//                     }}>
//                     ✖
//                   </button>
//                 </li>
//               ))}
//             </ul>
        
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }

// UIP_Attachment.propTypes = {
//   question: PropTypes.string,
//   required: PropTypes.bool,
//   field: PropTypes.string,
//   value: PropTypes.object,
//   handleInputChange: PropTypes.func,
//   lang: PropTypes.string
// }

// UIP_Attachment.defaultProps = {
//   lang: 'en'
// }

// export default UIP_Attachment
