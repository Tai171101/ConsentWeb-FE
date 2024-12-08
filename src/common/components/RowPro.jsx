import React, { useEffect, useState } from 'react'
import PropTypes from '../PropTypes'

const propTypes = {
  promise: PropTypes.func.isRequired,
  render: PropTypes.func.isRequired
}

const RowPro = ({ promise, render }) => {
  const [result, setResult] = useState('')
  useEffect(() => {
    const getValue = async () => {
      const res = await promise()
      setResult(res)
    }

    getValue()
  }, [])
  return <>{render(result)}</>
}

RowPro.propTypes = propTypes

export default RowPro
