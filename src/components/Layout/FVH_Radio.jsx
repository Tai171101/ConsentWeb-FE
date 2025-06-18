import { Radio } from 'antd'
import React from 'react'
import PropTypes from '../../common/PropTypes'
import langData from '../../lang/langData'

const propTypes = {
    question: PropTypes.string,
    required: PropTypes.bool,
    value: PropTypes.object,
    field: PropTypes.string,
    handleInputChange: PropTypes.func,
    renderNoteNull: PropTypes.func,
    options: PropTypes.array,
    tabIndex: PropTypes.number,
    lang: PropTypes.string
}

const FVH_Radio = ({
    question,
    required,
    value,
    field,
    handleInputChange,
    renderNoteNull,
    options = [],
    tabIndex,
    lang
}) => {
    return (
        <div className="col-sm-12">
            <div className="home-page-content-title">
                <h5>
                    {question} {required && <span> *</span>}
                </h5>
                <Radio.Group
                    value={value[field] || ''}
                    tabIndex={tabIndex}
                    onChange={e => handleInputChange(field, e.target.value)}
                    style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                >
                    {options.map((opt, idx) => (
                        <Radio key={idx} value={opt} style={{ marginBottom: 8 }}>
                            {opt}
                        </Radio>
                    ))}
                </Radio.Group>
                {required && renderNoteNull && renderNoteNull(field)}
            </div>
        </div>
    )
}

FVH_Radio.propTypes = propTypes

FVH_Radio.defaultProps = {
    lang: 'en'
}

export default FVH_Radio 