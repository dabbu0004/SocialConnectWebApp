import React, { useEffect, useState } from 'react'
import UserLayout from '@/layout/UserLayout'
import DashboardLayout from '@/layout/DashboardLayout'
import { AcceptConnection, getMyConnectionRequests } from '@/config/redux/action/authAction'
import { useDispatch, useSelector } from 'react-redux'
import { BASE_URL } from '@/config'
import styles from "./index.module.css"
import { useRouter } from 'next/router'
import { connection } from 'next/server'





export default function MyConnectionsPage() {
 const authState = useSelector((state)=>state.auth)

 const router = useRouter();
   const dispatch = useDispatch();
    useEffect(()=>{
  dispatch(getMyConnectionRequests({token:localStorage.getItem("token")}));
 },[])
 useEffect(()=>{
 if(authState.connectionRequest.length!=0){
  console.log(authState.connectionRequest)
 }

 
 },[authState.connectionRequest])



  return (
    <UserLayout>
      <DashboardLayout>
      <div style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
          <h2>
            My connections
          </h2>

          {authState.connectionRequest.length===0&&<h1>No connection  request pending </h1>}
          {authState.connectionRequest.length != 0 && authState.connectionRequest.filter((connection)=>connection.status_accepted === null).map((user, index) => {
            return (

              <div onClick={()=>{
                router.push(`/view_profile/${user.userId.username}`)
              }} 
               className={styles.userCard} key={index}>
                <div style={{ display: "flex", alignItems: "center",gap:"1.2rem",justifyContent:"space-between" }}>
                  <div className={styles.profilePicture}>
                    <img src={`${BASE_URL}/${user.userId.profilePicture}`} />
                  </div>
                  <div className={styles.userInfo}>
                    <h3>{user.userId.name}</h3>
                    <p>{user.userId.username}</p>
                  </div>

                  <button onClick={(e)=>{
                    e.stopPropagation();
                    dispatch(AcceptConnection({
                      connectionId:user._id,
                      token:localStorage.getItem("token"),
                      action:"accept"
                    }))
                  }}


                    className={styles.connectedButton}
                  >
                    Accept
                  </button>
                </div>
              </div>
            )

          })}
          <h4>My Networks</h4>
          {authState.connectionRequest
            .filter((connection) => connection.status_accept !== null)
            .map((user, index) => {
              return (
                <div
                  onClick={() => router.push(`/view_profile/${user.userId.username}`)}
                  className={styles.userCard}
                  key={index}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "1.2rem" }}>
                    <div className={styles.profilePicture}>
                      <img src={`${BASE_URL}/${user.userId.profilePicture}`} />
                    </div>
                    <div className={styles.userInfo}>
                      <h3>{user.userId.name}</h3>
                      <p>{user.userId.username}</p>
                    </div>
                  </div>
                </div>
              )
            })
          }




        </div>
      </DashboardLayout>


    </UserLayout>
  )
}
