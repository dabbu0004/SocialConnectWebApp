import Head from "next/head";
import Image from "next/image";

import styles from "@/styles/Home.module.css";
import { Inter } from "next/font/google";
import { useRouter } from "next/router";
import UserLayout from "@/layout/UserLayout";


const inter = Inter({subsets:["latin"]});


export default function Home() {
  const router = useRouter();
  return (
    <UserLayout>
      <div className={styles.container}>
        <div className={styles.mainContainer}>
          <div className={styles.mainContainer_left}>
            <p>Connect with Friends without Exaggeration!</p>
            <p>A true social meadia platform, with stories no blufs !</p>
            <div  className="buttonJoin">
              <button
                onClick={() => router.push("/login")}
                className={styles.buttonJoin}
              >
                Join Now
              </button>
            </div>
          </div>
          <div className={styles.mainContainer_right}>
            <img src="images/Social.png" alt="" />
          </div>
        </div>
      </div>
    </UserLayout>
  );
    
}
