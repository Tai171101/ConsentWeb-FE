import React from 'react'

const UIPStepper = ({ currentPage, langData, lang, func }) => {
  if (!langData?.[lang]?.Step) return null
  const steps = langData[lang].Step

  return (
    <div className="personal-section">
      <h2 className="personal-title">{langData[lang].formName}</h2>

      <div className="fvh-stepper">
        {/* line nền */}
        <div className="fvh-step-line" />

        {/* line active */}
        <div
          className="fvh-step-line-active"
          style={{
            width: `${(Math.min(currentPage, 2) / (3 - 1)) * 100}%`
          }}
        />

        {/* steps */}
        {steps.slice(0, 3).map((step, idx) => (
          <div
            key={step.id}
            className={`fvh-step ${
              Math.min(currentPage, 2) + 1 >= step.page ? 'active' : 'inactive'
            }`}
            style={{
              left: `${(idx / (3 - 1)) * 100}%`
            }}
            onClick={func}>
            <div className="fvh-step-index">{idx + 1}</div>
            <div className="fvh-step-desc">{step.describes}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default UIPStepper
