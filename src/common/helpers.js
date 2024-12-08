import Compressor from 'compressorjs'
import _ from 'lodash'
import moment from 'moment'
import dayjs from './dayjs'
import { read, utils, writeFile } from 'xlsx'

export function handleError(error, from) {
  let message = ''

  // for fetching
  if (error.response) {
    message = error.response.data

    if (message['odata.error']?.code?.indexOf('SPDuplicateValuesFoundException') > -1) {
      message = 'Duplicate Value'
    }

    if (message['odata.error']?.message?.value) {
      message = message['odata.error']?.message?.value
    }

    if (error.response?.status === 401) {
      message = '401'
    }
  } else {
    // for system
    message = error.message
  }

  message = JSON.stringify(message)

  if (message.indexOf('指定した名前は既に使用されています') > -1) {
    message = 'Tên file đã tồn tại'
  }

  console.error(`[handleError/${from}]`, message)

  return message
}

export const filterOption = (input, option = {}) => {
  try {
    return (
      (option.label ? option.label : '')
        .toString()
        .toLocaleLowerCase()
        .indexOf(input.toLocaleLowerCase()) > -1 ||
      (option.value ? option.value : '')
        .toString()
        .toLocaleLowerCase()
        .indexOf(input.toLocaleLowerCase()) > -1 ||
      (option.key ? option.key : '')
        .toString()
        .toLocaleLowerCase()
        .indexOf(input.toLocaleLowerCase()) > -1 ||
      (option.filter1 ? option.filter1 : '')
        .toString()
        .toLocaleLowerCase()
        .indexOf(input.toLocaleLowerCase()) > -1 ||
      (option.filter2 ? option.filter2 : '')
        .toString()
        .toLocaleLowerCase()
        .indexOf(input.toLocaleLowerCase()) > -1 ||
      (option.filter3 ? option.filter3 : '')
        .toString()
        .toLocaleLowerCase()
        .indexOf(input.toLocaleLowerCase()) > -1
    )
  } catch (error) {
    return false
  }
}

export function hexToBase64(str) {
  return btoa(
    String.fromCharCode.apply(
      null,
      str
        .replace(/\r|\n/g, '')
        .replace(/([\da-fA-F]{2}) ?/g, '0x$1 ')
        .replace(/ +$/, '')
        .split(' ')
    )
  )
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result?.toString() || '')
    reader.onerror = (error) => reject(error)
  })
}

export function fileToBinary(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (evt) => {
      const bstr = evt.target.result
      resolve(bstr)
    }

    reader.onerror = () => reject('Fail')

    reader.readAsBinaryString(file)
  })
}

export function getNormalizedFile(file, quality = 0.5, max = 500) {
  return new Promise((resolve, reject) => {
    new Compressor(file, {
      maxWidth: max,
      maxHeight: max,
      success(normalizedFile) {
        console.log('normalizedFile:', normalizedFile.size)
        resolve(normalizedFile)
      },
      error(error) {
        reject(error)
      },
      quality: quality
    })
  })
}

export function fileToBlob(file) {
  return new Promise((resolve, reject) => {
    var reader = new FileReader()
    reader.onload = function () {
      console.log(reader.result)
      var blob = window.dataURLtoBlob(reader.result)

      resolve(blob)
      console.log(
        blob,
        new File([blob], 'image.png', {
          type: 'image/png'
        })
      )
    }
    reader.readAsDataURL(file)
  })
}

export function isImage(file) {
  const ext = file.name.split('.').pop().toLocaleLowerCase()

  return ['jpg', 'jpeg', 'png', 'gif', 'heic'].includes(ext)
}

export function updateItem(arr, item, update) {
  const tmpArr = [...arr]
  const index = tmpArr.findIndex((a) => _.isEqual(a, item))

  if (index === -1) {
    return tmpArr
  }

  if (!update) {
    tmpArr[index] = { ...item }
  } else {
    tmpArr[index] = { ...item, ...update }
  }

  return tmpArr
}

export function displayDate(date) {
  if (!date) {
    return 'n/a'
  }

  return moment(date).format('DD/MM/YYYY')
}

export function displayDateTime(date) {
  if (!date) {
    return 'n/a'
  }

  return moment(date).format('DD/MM/YYYY HH:mm')
}

/**
 *
 * @param {DatePicker} date from datepicker
 */
export function getStartOfDate(date) {
  return moment(date.toDate().setHours(0, 0, 0)).toISOString()
}

/**
 *
 * @param {DatePicker} date from datepicker
 */
export function getEndOfDate(date) {
  return moment(date.toDate().setHours(23, 59, 59)).toISOString()
}

export async function batchPromises(arrPromises = []) {
  const size = 40
  const batchSize = Math.ceil(arrPromises.length / size)

  var batches = []
  var batchResults = []

  for (let i = 0; i < batchSize; i++) {
    batches[i] = arrPromises.slice(i * size, (i + 1) * size)
  }

  for (let i = 0; i < batches.length; i++) {
    const items = batches[i]

    const results = await Promise.all(items.map((p) => p()))

    batchResults = [...batchResults, ...results]
  }

  return batchResults
}

export const ConvertUTCToLocalHourAndMinuteTime = (UTCTime) => {
  const utcTime = UTCTime
  const utcDateTime = new Date(utcTime)
  const localHours = utcDateTime.getHours()
  const localMinutes = utcDateTime.getMinutes()
  const localTime = `${String(localHours).padStart(2, '0')}:${String(localMinutes).padStart(
    2,
    '0'
  )}`
  return localTime
}
export const getTimeValue = (DateTime) => {
  const timestamp = DateTime

  const date = new Date(timestamp)
  const hours = String(date.getHours()).padStart(2, '0') // 22 (pad with leading zero if necessary)
  const minutes = String(date.getMinutes()).padStart(2, '0') // 41 (pad with leading zero if necessary)

  const formattedTime = `${hours}:${minutes}`

  // console.log(formattedTime)
  return formattedTime
}

export const getDateValue = (DateTime) => {
  const timestamp = DateTime

  const date = new Date(timestamp)
  const year = date.getFullYear() // 2023
  const month = String(date.getMonth() + 1).padStart(2, '0') // 06 (months are zero-based, so we add 1 and pad with leading zeros if necessary)
  const day = String(date.getDate()).padStart(2, '0') // 25 (pad with leading zeros if necessary)

  const formattedDate = `${year}-${month}-${day}`

  // console.log(formattedDate)
  return formattedDate
}

export const convertDateTimeToDatejs = (date, time) => {
  if (date == null || time == null) {
    return null
  } else {
    var dayjsObj = dayjs(moment(date + time, 'YYYY-MM-DDLT'))

    return dayjsObj
  }
}

export const exportToExcel = (
  dataToExport,
  fileName,
  option = {
    sheetName: 'Data'
  }
) => {
  /* generate worksheet from state */
  const ws = utils.json_to_sheet(dataToExport)

  /* create workbook and append worksheet */
  const wb = utils.book_new()

  utils.book_append_sheet(wb, ws, option.sheetName)

  /* export to XLSX */
  writeFile(wb, fileName)
}

export const excelDateToMoment = (excelDateNumber) => {
  return moment(new Date((excelDateNumber - 25569) * 86400000))
}
