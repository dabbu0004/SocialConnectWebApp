import { createSlice } from "@reduxjs/toolkit";
import { loginUser, registerUser ,getAboutUser,getAllUsers, getConnectionsRequest, getMyConnectionRequests} from "../../action/authAction";


const initialState={
    user:null,// change
    isError:false,
    isSuccess:false,
    isLoading:false,
    loggedIn:false,
    message:"",
    isTokenThere:false,
    profileFetched:false,
    connections:[],
    connectionRequest:[],
    all_users:[],
    all_profiles_fetched:false
}
const authSlice = createSlice({
    name:"auth",
    initialState,
    reducers:{
        reset:()=> initialState,
        handleLoginUser:(state)=>{
            state.message = "hello";
        },
        emptyMessage:(state)=>{
            state.message=""
        },
        setTokenIsThere:(state)=>{
          state.isTokenThere=false
        },
         setTokenIsNotThere:(state)=>{
          state.isTokenThere=false
        },

    },
    extraReducers:(builder)=>{
        builder
          .addCase(loginUser.pending, (state) => {
            state.isLoading = true;
            state.message = "Knocking the door...";
          })
          .addCase(loginUser.fulfilled, (state, action) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = true;
            state.loggedIn = true;
            state.user = action.payload.user;
            state.message = "Login is Successful";
            state.profileFetched = true;
          })
          .addCase(loginUser.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.message = action.payload;
          })
          .addCase(registerUser.pending, (state) => {
            state.isLoading = true;
            state.message = "Registering you...";
          })
          .addCase(registerUser.fulfilled, (state, action) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = true;
            state.message = {
              message: "Registration is Successful,Please login in",
            };
          })
          .addCase(registerUser.rejected, (state, action) => {
            state.isLoading = false;
            state.isError = true;
            state.message = action.payload;
          })
          .addCase(getAboutUser.fulfilled, (state, action) => {
            state.isLoading = false;
            state.isError = false;

            state.user = action.payload.profile;
            state.profileFetched = true;
          })
          .addCase(getAllUsers.fulfilled, (state, action) => {
            state.isLoading = false;
            state.isError = false;
            state.all_profiles_fetched = true;
            state.all_users = action.payload.profiles;
          })
          .addCase(getConnectionsRequest.fulfilled, (state, action) => {
            state.connections = action.payload;
          })
          .addCase(getConnectionsRequest.rejected, (state, action) => {
            state.message = action.payload;
          })
          .addCase(getMyConnectionRequests.fulfilled, (state, action) => {
            state.connectionRequest = action.payload;
          })
          .addCase(getMyConnectionRequests.rejected, (state, action) => {
            state.message = action.payload;
          });


            
    }
    
})
export const {reset, emptyMessage,setTokenIsThere,setTokenIsNotThere,profileFetched,all_profiles_fetched,all_users,connectionRequest,connections}= authSlice.actions;
export default authSlice.reducer;
