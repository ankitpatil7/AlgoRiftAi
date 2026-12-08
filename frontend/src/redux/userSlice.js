import { createSlice } from "@reduxjs/toolkit";

const userSlice=createSlice({
    name:"user",
    initialState:{
      userData: {
            _id: "guest-id",
            name: "Guest User",
            email: "guest@algoriftai.local",
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Guest",
            credits: 100,
            plan: "free"
      },
    },
    reducers:{
        setUserdata:(state,action)=>{
            state.userData=action.payload 
        }
    }
   
})

export const {setUserdata}=userSlice.actions 
export default userSlice.reducer

