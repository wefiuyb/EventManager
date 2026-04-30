import "./modal.css"

export function defaultCloseModal(e?: React.MouseEvent<HTMLDivElement>) {
    if (e == null || e.target === e.currentTarget) {
        const modal = document.querySelector(".modal");
        if (modal == null) {
            return;
        }
        modal.parentElement?.removeChild(modal);
    }
}

export function Modal({
    children,
    closeHandler = defaultCloseModal,
}: {
    children: React.ReactNode;
    closeHandler?: (e: React.MouseEvent<HTMLDivElement>) => void;
}) {
    return (
        <div className="modal">
            <div
                className="modal-background"
                onClick={(e)=>{
                    if(e.target === e.currentTarget){
                        closeHandler(e);
                    }
                }}
            >
                <div className="modal-content">{children}</div>
            </div>
        </div>
    );
}

export function YesNoModal({message, yesText, noText, yesHandler, noHandler} : {message: string, yesText: string, noText: string, yesHandler: () => void, noHandler: () => void}){
    return (
        <Modal closeHandler={noHandler}>
            <div className="yesNoModal">
                <div className="modal-message">{message}</div>
                <div className="modal-buttons-row">
                    <button onClick={yesHandler}>{yesText}</button>
                    <button autoFocus={true} onClick={noHandler}>{noText}</button>
                </div>
                
            </div>
        </Modal>
    );
}

export function OkModal({message, okText, okHandler} : {message: string, okText: string, okHandler: () => void}){
    return (
        <Modal>
            <div>
                <div className="modal-message">{message}</div>
                <div className="modal-buttons-row">
                    <button autoFocus={true} onClick={okHandler}>{okText}</button>
                </div>
            </div>
        </Modal>
    );
}

