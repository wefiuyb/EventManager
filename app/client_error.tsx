import { createPortal } from "react-dom";


export class ClientError extends Error {
    displayMessage: string;
    constructor(message: string, displayMessage: string) {
        super(message);
        this.displayMessage = displayMessage;
    }
}


type fnType = (...args : any[]) => any;
type fallbackType = (error : ClientError) => void

function ErrorLogInstance({message} : {message:string}){
    return <span className="error-log-message">{message}</span>
}

export function clientErrorWrapper<T extends fnType>(fn : T, fallback? : fallbackType) : (...args : Parameters<T>) => ReturnType<T>{
    return (...args : Parameters<T>) => {
        try{
            return fn(...args);
        }
        catch(error : any){
            
            if(error.displayMessage != null){
                console.error(error);
                if(fallback){
                    fallback(error)
                }
            }
            return undefined;
        }
    };
}
