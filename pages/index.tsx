import type { Metadata } from "next";
import {CardContainer} from "../app/card";
import "../app/main.css"
import Head from "next/head";
import LeftMenuWrapper from "@/app/left_menu";




export default function Home_U(){
    return (
        <div>
            <Head>
                <title>Event Manager</title>
            </Head>
            <LeftMenuWrapper>
                <CardContainer />
            </LeftMenuWrapper>
            
        </div>
        
    );
}