import { fetchAuth } from './fetch'
import { fetchAxios } from './fetch'
import endpoints from './endpoints'
import config from './config'
import axios from 'axios'

// Auth
export const loginService = async (userName, password) =>
  fetchAxios({ url: '/users/authenticate', method: 'post', data: { userName, password } })

export const changePasswordService = async (oldPassword, newPassword) =>
  fetchAuth({
    url: '/users/change-password',
    method: 'put',
    data: { old: oldPassword, new: newPassword }
  })

export const getAuth = async () => {
  const authenticated = JSON.parse(localStorage.getItem('authenticated'))

  // get contractor detail
  const contractor = await fetchAuth({
    ignore401: true,
    url: '/Sharepoints/',
    params: {
      url:
        endpoints.getItems(config.PTW_CSM_SITE, 'Contractor') +
        `?$filter=ContractorID eq '${authenticated.user.contractorID}'&top=1`
    },
    method: 'get'
  })

  const newProfile = {
    authenticated,
    contractor: contractor.value[0]
  }
  //console.log("Vu3")

  //console.log(contractor.value[0])

  return newProfile
}

export const refreshTokenService = async (accessToken, refreshToken) =>
  fetchAxios({ url: '/users/refresh', method: 'post', data: { accessToken, refreshToken } })

// File
export const getAttachmentFileService = async (list, storeID, fileName) =>
  fetchAuth({
    url: '/Sharepoints/',
    params: { url: endpoints.getAttachment(list.site, list.listName, storeID, fileName) },
    method: 'get',
    responseType: 'blob'
  })

export const getFilesService = async (
  list,
  { filter = '', orderBy = '', select = '', expand = '', top = config.PAGE_SIZE } = {}
) =>
  fetchAuth({
    url: '/Sharepoints/',
    params: {
      url:
        endpoints.list(list.site, list.listName) +
        `/files?$expand=${expand}&$select=${select}&$filter=${filter}&$orderby=${orderBy}&$top=${top}`
    },
    method: 'get',
    headers: {
      Accept: 'application/json;odata=nometadata'
    }
  })

export const getFileService = async (site, serverRelativeUrl) =>
  fetchAuth({
    url: '/Sharepoints/',
    params: { url: endpoints.getFile(site, serverRelativeUrl) },
    method: 'get',
    responseType: 'blob'
  })

export const uploadFileService = async (list, storeID, fileName, file, handlePercent) => {
  const formData = new FormData()
  formData.append('file', file)

  return fetchAuth({
    url: '/Sharepoints/file',
    params: { url: endpoints.addAttachment(list.site, list.listName, storeID, fileName) },
    data: formData,
    method: 'post',
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: handlePercent
  })
}

export const deleteFileService = async (site, serverRelativeUrl) =>
  fetchAuth({
    url: '/Sharepoints/',
    params: { url: endpoints.deleteFile(site, serverRelativeUrl) },
    method: 'delete',
    headers: { 'Content-Type': 'multipart/form-data' }
  })

// Attachemnt
export const getAttachmentsService = async (list, storeID) =>
  fetchAuth({
    url: '/Sharepoints/',
    params: { url: endpoints.getAttachments(list.site, list.listName, storeID) },
    method: 'get'
  })

// List Item
export const getItemsService = async (
  list,
  { filter = '', orderBy = '', select = '', expand = '', top = config.PAGE_SIZE } = {}
) =>
  fetchAuth({
    url: '/Sharepoints/',
    params: {
      url:
        endpoints.getItems(list.site, list.listName) +
        `?$expand=${expand}&$select=${select}&$filter=${filter}&$orderby=${orderBy}&$top=${top}`
    },
    method: 'get',
    headers: {
      Accept: 'application/json;odata=nometadata'
    }
  })

export const getItemsPublicService = async (
  list,
  { filter = '', orderBy = '', select = '', expand = '', top = config.PAGE_SIZE } = {}
) =>
  fetchAuth({
    url: '/Sharepoints/public',
    params: {
      url:
        endpoints.getItems(list.site, list.listName) +
        `?$expand=${expand}&$select=${select}&$filter=${filter}&$orderby=${orderBy}&$top=${top}`
    },
    method: 'get',
    headers: {
      Accept: 'application/json;odata=nometadata'
    }
  })

export const getNextLinkService = async (url) =>
  fetchAuth({
    url: '/Sharepoints/',
    params: { url },
    method: 'get',
    headers: {
      Accept: 'application/json;odata=nometadata'
    }
  })

export const getItemService = async (list, id) =>
  fetchAuth({
    url: '/Sharepoints/',
    params: { url: endpoints.getItem(list.site, list.listName, id) },
    method: 'get'
  })

export const getItemImageService = async (list, id) =>
  fetchAuth({
    url: '/Sharepoints/',
    params: { url: endpoints.getItemImage(list.site, list.listName, id) },
    method: 'get'
  })

export const addListItemService = async (list, item) =>
  fetchAuth({
    url: '/Sharepoints/item',
    params: { url: endpoints.addItem(list.site, list.listName) },
    data: item,
    method: 'post'
  })

export const deleteListItemService = async (list, id) =>
  fetchAuth({
    url: '/Sharepoints/',
    params: { url: endpoints.deleteItem(list.site, list.listName, id) },
    method: 'delete'
  })

export const updateListItemService = async (list, id, item) =>
  fetchAuth({
    url: '/Sharepoints/item',
    params: { url: endpoints.updateItem(list.site, list.listName, id) },
    data: item,
    method: 'put'
  })

export const getConsentFormService = async (guid, dept) =>
  fetchAuth({
    url: '/Sharepoints/form-consents',
    method: 'get',
    params: { guid: guid, departmentName: dept },
    headers: {
      Accept: 'application/json;odata=nometadata'
    }
  })

export const postRequestOTPService = async (submissionToken, email, title, content) =>
  fetchAuth({
    url: '/Sharepoints/request-otp',
    method: 'POST',
    headers: {
      Accept: 'application/json;odata=nometadata',
      'Content-Type': 'application/json'
    },
    data: {
      SubmissionToken: submissionToken,
      EmailRequest: {
        Receivers: email,
        Title: title,
        Content: content
      }
    }
  })
  
export const getStatusOTPService  = async (submissionToken) =>
  fetchAuth({
    url: '/Sharepoints/check-status-form-submission',
    method: 'get',
    params: {   submissiontoken : submissionToken },
    headers: {
      Accept: 'application/json;odata=nometadata'
    }
  })
export const postVerifyOTPService = async (submissionToken, code, verify) =>
  fetchAuth({
    url: '/Sharepoints/verify-otp',
    method: 'POST',
    headers: {
      Accept: 'application/json;odata=nometadata',
      'Content-Type': 'application/json'
    },
    data: {
      SubmissionToken: submissionToken,
      Otp: code,
      Verify: verify
    }
  })

export const submitResultsService = async (data, files = []) => {
  const formData = new FormData()
  formData.append('jsonData', JSON.stringify(data))

  files.forEach((file) => formData.append('files', file))

  return fetchAuth({
    url: 'Sharepoints/results',
    method: 'POST',
    data: formData
  })
}

export const getWithdrawFormService = async (guid, dept) =>
  fetchAuth({
    url: '/Sharepoints/get-withdraw',
    method: 'get',
    params: { guidSubmission: guid, departmentName: dept },
    headers: {
      Accept: 'application/json;odata=nometadata'
    }
  })

export const submitVerifyWithdraw = async (submissionToken, guid, dept) =>
  fetchAuth({
    url: '/Sharepoints/verify-withdraw',
    method: 'POST',
    headers: {
      Accept: 'application/json;odata=nometadata',
      'Content-Type': 'application/json'
    },
    data: {
      SubmissionToken: submissionToken,
      guidSubmission: guid,
      departmentName: dept
    }
  })
