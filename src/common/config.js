const config = {
  BASE_URL: import.meta.env.VITE_BASE_URL,
  TIMEOUT: 50000,
  PAGE_SIZE: 500,
  TENANT_URL: 'https://motulap.sharepoint.com',
  MAP_CUSTOMER_VOICE_SITE:
    'https://motulap.sharepoint.com/sites/MAP-CUSTOMERVOICE-APP/MT-CUSTOMERVOICE-APP',
  LAST_VERSION: '2023-07-08 12:47',
  IN_TEST: import.meta.env.VITE_IN_TEST
}

export default config

/*const config = {
  BASE_URL: import.meta.env.VITE_BASE_URL,
  TIMEOUT: 50000,
  PAGE_SIZE: 500,
  TENANT_URL: 'https://motulap.sharepoint.com/',
  FVH_CUSTOMER_VOICE_SITE:
    'https://motulap.sharepoint.com/sites/MAP-CUSTOMERVOICE-APP/MT-CUSTOMERVOICE-APP/',
  LAST_VERSION: '2023-07-08 12:47',
  IN_TEST: import.meta.env.VITE_IN_TEST
}


export default config
/*
const config = {
  BASE_URL: import.meta.env.VITE_BASE_URL,
  TIMEOUT: 50000,
  PAGE_SIZE: 500,
  TENANT_URL: 'https://femvn.sharepoint.com/',
  FVH_CUSTOMER_VOICE_SITE:
    'https://femvn.sharepoint.com/sites/Halitosis',
  LAST_VERSION: '2023-07-08 12:47',
  IN_TEST: import.meta.env.VITE_IN_TEST
}

export default config

*/
