import { configureStore } from '@reduxjs/toolkit'
import { MODULE_AUTH, authReducer } from './auth'
//import { MODULE_EQUIPMENTIO, equipmentIOReducer } from './EquipmentIO'
import { MODULE_STAFFS, staffsReducer } from './Staffs'
//import { MODULE_PTW, ptwReducer } from './PTW_Main'

export const store = configureStore({
  reducer: {
    [MODULE_AUTH]: authReducer,
   // [MODULE_EQUIPMENTIO]: equipmentIOReducer,
    [MODULE_STAFFS]: staffsReducer
  //  [MODULE_PTW]: ptwReducer
  }
})
