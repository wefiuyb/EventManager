"use client";
import { ReactNode, useEffect, useState } from "react";
import ListIcon from "../public/list.svg"
import SvgReader from "./svg_reader";
import StarIcon from "../public/filledstar.svg"
import TrashbinIcon from "../public/trashbin.svg"
import PlusIcon from "../public/plus.svg"
import { YesNoModal } from "./modal";


import "./left_menu.css"
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";

export default function LeftMenuWrapper({children} : {children : ReactNode}){
    const { push } = useRouter();
    const [globalWin, setGlobalWin] = useState<any>(null)
    useEffect(()=>{
        setGlobalWin((window as any));
        
    }, [])

    const [displayModal, setDisplayModal] = useState(false);

    return (
        <div className="left-menu-wrapper">
            <div className="left-menu">
                <SvgReader className="left-menu-item all" src={ListIcon.src} onClick={(e)=>{
                    push("/");
                }} />
                <SvgReader className="left-menu-item favorite" src={StarIcon.src} onClick={(e)=>{
                    push("/favorite")
                }} />
                <SvgReader className="left-menu-item clear-all" src={TrashbinIcon.src} onClick={(e)=>{
                    setDisplayModal(true);
                }} />
                <SvgReader className="left-menu-item add" src={PlusIcon.src} onClick={(e)=>{
                    globalWin.createRandom(100);
                }} />
                { displayModal && 
                    createPortal(<YesNoModal message="Вы уверены, что хотите удалить все мероприятия?" yesHandler={()=>{
                        localStorage.clear();
                        globalWin.updateCards();
                        setDisplayModal(false);
                    }}
                    yesText="Да"
                    noText="Нет"
                    noHandler={()=>{
                        setDisplayModal(false);
                    }}
                    />, 
                    document.body)
                }

            </div>
            {children}
        </div>
    );
}