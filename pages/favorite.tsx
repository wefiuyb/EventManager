import { CardContainer } from "@/app/card";
import LeftMenuWrapper from "@/app/left_menu";

export default function Favorite(){
    return (
        <LeftMenuWrapper>
            <CardContainer fav={true}/>
        </LeftMenuWrapper>
        
    );
}