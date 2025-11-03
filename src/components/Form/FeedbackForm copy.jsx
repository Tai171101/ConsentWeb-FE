const handleSubmit = () => {
    setShowNotePage3(true)
    if (
      !inputValuesPage2.issueDescriptionInput ||
      !inputValuesPage2.requestInput ||
      !inputValuesPage3.policyChecked
    ) {
      ui.notiWarning(
        lang === 'th' ? 'โปรดกรอกข้อมูลในช่องที่กำหนด' : 'Please complete the required fields'
      )
      return
    }
    // Recaptcha v3
    if (!window.grecaptcha) {
      ui.notiWarning(lang === 'th' ? 'โหลด Recaptcha ไม่สำเร็จ' : 'Recaptcha not loaded')
      return
    }
    window.grecaptcha.ready(() => {
      window.grecaptcha
        .execute('6Lejz0ErAAAAAOvskHrGNcCEKNsBi-NtBskmc0A3', { action: 'submit' })
        .then((token) => {
          // Add token to requestData here
          let uploadbase64 = fileList.map(async (file) => {
            const base64 = await fileToBase64(file)
            return {
              filename: file.name,
              content: base64.split('base64,')[1]
            }
          })
          Promise.all(uploadbase64).then((finalUploadBase64) => {
            const requestData = {
              name: inputValuesPage1.nameInput,
              phoneNumber: `+${inputValuesPage1.codeInput}${inputValuesPage1.phoneInput}`,
              mail: inputValuesPage1.emailInput,
              region: inputValuesPage1.regionInput,
              youareInput: inputValuesPage1.youareInput,
              company: inputValuesPage1.companyInput,
              productChoiceInput: valueToTextMapping[value] || value,
              productInput: inputValuesPage2.productInput || '',
              quantityInput: inputValuesPage2.quantityInput || '',
              batchNumberInput: inputValuesPage2.batchNumberInput || '',
              manufacturingDateInput: inputValuesPage2.manufacturingDateInput || '',
              issueDescriptionInput: inputValuesPage2.issueDescriptionInput,
              requestInput: inputValuesPage2.requestInput,
              attachmentsbase64: finalUploadBase64,
              recaptchaToken: token,
              language: lang // Add language to the payload
            }
            axios
              .post(
                'https://prod-87.southeastasia.logic.azure.com:443/workflows/932ea58f6a2443958ffce7999efedd6f/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=LouyybaydFOqMml2xbU0pmO8',
                requestData
              )
              .then((response) => {
                if (response.status === 200) {
                  setCurrentPage(4)
                  ui.notiSuccess(lang === 'th' ? 'ส่งข้อมูลสำเร็จ' : 'Submit successfully')
                }
              })
              .catch((error) => {
                console.error('Error:', error)
                ui.notiWarning(lang === 'th' ? 'การส่งล้มเหลว' : 'Submission failed')
              })
          })
        })
    })
  }