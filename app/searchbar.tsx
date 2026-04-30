import { useState } from "react";


export default function SearchBar(
    {defaultValue, placeholder, onChange} : 
    {defaultValue: string; placeholder? : string; onChange? : (arg:string)=>void}
){
    const [searchValue, setSearchValue] = useState<string>(defaultValue)
    return (<input placeholder={placeholder} onChange={(e)=>{
        setSearchValue(e.target.value);
        if(onChange){
            onChange(e.target.value)
        }
    }} />)
}