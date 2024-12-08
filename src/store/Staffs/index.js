import { createSlice } from '@reduxjs/toolkit'
import { useSelector } from 'react-redux'

export const MODULE_STAFFS = 'MODULE_STAFFS'

const initialState = {
  staffs: []
}

export const staffsSlice = createSlice({
  name: MODULE_STAFFS,
  initialState,
  reducers: {
    setStaffs: (state, action) => {
      state.staffs = action.payload
    },
    reset: () => {
      return initialState
    }
  }
  // , extraReducers
})

export const useStaffs = () => {
  return { ...useSelector((state) => state[MODULE_STAFFS]) }
}

export const staffsActions = { ...staffsSlice.actions }

export const staffsReducer = staffsSlice.reducer
