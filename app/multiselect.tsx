import { useState } from "react";
import "./multiselect.css";

function MultiselectOption({
    value,
    label,
    selected,
    onClick,
}: {
    value: string;
    label: string;
    selected: boolean;
    onClick: (e: React.MouseEvent<HTMLDivElement>) => void;
}) {
    return (
        <div
            className={"multiselect-option " + (selected ? "selected" : "")}
            onClick={onClick}
        >
            {label}
        </div>
    );
}

function MultiselectMainLineItem({
    label,
    onClick,
}: {
    label: string;
    onClick: (e: React.MouseEvent<HTMLSpanElement>) => void;
}) {
    return (
        <div className="multiselect-main-line-item">
            <span>{label}</span>
            <span
                className="multiselect-main-line-item-close"
                onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    onClick(e);
                }}
                
                onMouseDown={(e)=>{
                    e.preventDefault();
                    e.stopPropagation();
                }}
            >
                &times;
            </span>
        </div>
    );
}

export default function Multiselect({
    options,
    onChange,
    placeholder,
}: {
    options: Record<string, string>;
    onChange?: (selected: string[]) => void;
    placeholder?: string;
}) {
    const [selected, setSelected] = useState<string[]>([]);
    const [opened, setOpened] = useState<boolean>(false);
    return (
        <div
            className={`multiselect ${opened ? "open" : ""}`}
            tabIndex={1}
            onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                // if(document.activeElement === e.currentTarget){
                //     e.currentTarget.blur();
                    
                // }
                // else{
                //     e.currentTarget.focus();
                
                // }
                e.currentTarget.focus();
                
                
            }}
            onFocus={(e) => {
                console.log(e);
                setOpened(true);
            }}
            onBlur={(e) => {
                console.log(e);
                setOpened(false);
            }}
        >
            <div
                className="multiselect-main-line"
                // onClick={(e) => {
                //     e.stopPropagation();
                //     setOpened((prev) => {
                //         if (prev) {
                //             return false;
                //         }

                //         window.addEventListener(
                //             "click",
                //             (e) => {
                //                 setOpened(false);
                //             },
                //             { once: true },
                //         );

                //         return true;
                //     });
                // }}
            >
                {selected.length > 0 ? (
                    selected.map((item) => {
                        return (
                            <MultiselectMainLineItem
                                key={item}
                                label={options[item]}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    const newSelected = selected.filter(
                                        (i) => i !== item,
                                    );
                                    setSelected(newSelected);
                                    if (onChange) {
                                        onChange(newSelected);
                                    }
                                }}
                                
                            />
                        );
                    })
                ) : (
                    <span className="multiselect-placeholder">
                        {placeholder}
                    </span>
                )}
            </div>

            <div className="multiselect-options">
                {Object.entries(options).map(([value, label]) => {
                    return (
                        <MultiselectOption
                            key={value}
                            value={value}
                            label={label}
                            selected={selected.includes(value)}
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();

                                const newSelected = selected.includes(value)
                                    ? selected.filter((i) => i !== value)
                                    : [...selected, value];
                                setSelected(newSelected);
                                if (onChange) {
                                    onChange(newSelected);
                                }
                            }}
                        />
                    );
                })}
            </div>
            {/* <div className="multiselect-arrow" onClick={()=>{setOpened(!opened);}}></div> */}
        </div>
    );
}
