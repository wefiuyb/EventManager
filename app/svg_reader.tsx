import { useEffect, useState } from "react";


export default function SvgReader({src, className, onClick} : {src: string, className?: string, onClick? : (e: React.MouseEvent<HTMLDivElement>) => void}){
    const [svgContent, setSvgContent] = useState<string | null>(null);
    useEffect(()=>{
        const response = fetch(src)
        response.then((res) => res.text()).then((text) => {
            setSvgContent(text); 
        })
    }, [src]);
    const wrapper = <div className={className} dangerouslySetInnerHTML={{ __html: svgContent || '' }} onClick={onClick} />
    return wrapper;
}