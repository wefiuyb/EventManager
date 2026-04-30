"use client";

import { ClientError, clientErrorWrapper } from "./client_error";
import "./card.css";
import { useEffect, useState, Component, ReactNode, useRef } from "react";
import { Modal, OkModal, YesNoModal } from "./modal";
import { createPortal } from "react-dom";
import TrashbinIcon from "../public/trashbin.svg";
import SvgReader from "./svg_reader";
import EditIcon from "../public/edit.svg";
import PlusIcon from "../public/plus.svg";
import Multiselect from "./multiselect";
import SearchBar from "./searchbar";
import StarIcon from "../public/star.svg";
import StarFilledIcon from "../public/filledstar.svg";
import DownloadIcon from "../public/download.svg"
import UploadIcon from "../public/upload.svg"

export interface CardProps {
    id: number;
    title: string;
    description: string;
    date: number;
    category: string;
    status: string;
    favorite: boolean;
}

interface CardConstructor extends CardProps {
    deleteHandler: (id: number) => void;
    editHandler: (event: Partial<CardProps>) => void;
    favoriteHandler: (id: number, favorit : boolean) => void;
}

export interface MetaInfo {
    lastId: number;
}

export interface EventInfo {
    events: CardProps[];
    meta: MetaInfo;
}

const statusOptions: Record<string, string> = {
    planned: "Запланировано",
    completed: "Завершено",
};

const categoryOptions: Record<string, string> = {
    default: "Без категории",
    conference: "Конференция",
    vebinar: "Вебинар",
    meeting: "Встреча",
};

type categoryTypes = keyof typeof categoryOptions;
type statusTypes = keyof typeof statusOptions;

function EventFormModal({
    closeHandler,
    submitHandler,
    titleName,
    defaults,
}: {
    closeHandler: () => void;
    submitHandler: (event: Partial<CardProps>) => void;
    defaults?: Partial<CardProps>;
    titleName: string;
}) {
    const currentTime = new Date();
    const timezoneOffset = currentTime.getTimezoneOffset() * 60000;
    const adjustedTime = new Date(currentTime.getTime() - timezoneOffset);
    const defaultDate = defaults?.date
        ? new Date(defaults.date - timezoneOffset)
        : adjustedTime;
    return (
        <Modal
            closeHandler={(e) => {
                closeHandler();
            }}
        >
            <form
                className="event-form"
                onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    const title = formData.get("title")!.toString();

                    const description =
                        formData.get("description")?.toString() || "";
                    const dateString = formData.get("date")!.toString();
                    const targetDate = new Date(dateString);
                    const category = formData
                        .get("category")!
                        .toString() as categoryTypes;
                    const status = formData
                        .get("status")!
                        .toString() as statusTypes;

                    submitHandler({
                        ...defaults,
                        title,
                        description,
                        date: targetDate.getTime(),
                        category,
                        status,
                    });
                }}
            >
                <label htmlFor="title">{titleName}</label>
                <input
                    type="text"
                    name="title"
                    required
                    placeholder="Название"
                    defaultValue={defaults?.title || ""}
                />
                <input
                    type="datetime-local"
                    name="date"
                    required
                    placeholder="Дата и время"
                    min={adjustedTime.toISOString().slice(0, 16)}
                    defaultValue={defaultDate.toISOString().slice(0, 16)}
                />
                <textarea
                    name="description"
                    placeholder="Описание"
                    defaultValue={defaults?.description || ""}
                ></textarea>
                <select
                    name="category"
                    defaultValue={defaults?.category || "default"}
                >
                    {categoryOptions &&
                        Object.entries(categoryOptions).map(
                            ([value, label]) => (
                                <option value={value} key={value}>
                                    {label}
                                </option>
                            ),
                        )}
                </select>
                <select
                    name="status"
                    defaultValue={defaults?.status || "planned"}
                >
                    {statusOptions &&
                        Object.entries(statusOptions).map(([value, label]) => (
                            <option value={value} key={value}>
                                {label}
                            </option>
                        ))}
                </select>
                <button type="submit">Сохранить</button>
            </form>
        </Modal>
    );
}

function Card(thisProps: CardConstructor) {
    const {
        id,
        title,
        description,
        date,
        category,
        status,
        favorite,
        deleteHandler,
        editHandler,
        favoriteHandler,
    } = thisProps;
    const dateObj = new Date(date);
    const formatterOptions : Intl.DateTimeFormatOptions = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    };
    const formatter = new Intl.DateTimeFormat(
        navigator.language,
        formatterOptions,
    );
    const dateString = formatter.format(dateObj);

    const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
    const [showEditModal, setShowEditModal] = useState<boolean>(false);
    const [isFavorite, setFavorite] = useState<boolean>(favorite);

    const starSrc = isFavorite ? StarFilledIcon.src : StarIcon.src;

    return (
        <div className={`card `} key={id} card-id={id}>
            <div className="card-title">{title}</div>
            <div className="card-description">{description}</div>
            <div className="card-date">{dateString}</div>
            <div className="card-category">{categoryOptions[category]!}</div>
            <div className="card-status">{statusOptions[status]!}</div>
            <div className="card-control-buttons">
                <SvgReader
                    className="card-delete-icon"
                    src={TrashbinIcon.src}
                    onClick={(e) => {
                        setShowDeleteModal(true);
                    }}
                />
                <SvgReader
                    className="card-edit-icon"
                    src={EditIcon.src}
                    onClick={(e) => {
                        setShowEditModal(true);
                    }}
                />
                <SvgReader
                    className={`card-star-icon ${isFavorite ? "filled" : ""}`}
                    src={starSrc}
                    onClick={(e) => {
                        //favoriteHandler(id, !isFavorite);
                        //setFavorite(!isFavorite)
                        setFavorite(p=>{
                            favoriteHandler(id, !p);
                            return !p;
                        })
                    }}
                />
            </div>
            {showDeleteModal &&
                createPortal(
                    <YesNoModal
                        message={`Вы точно хотите удалить мероприятие "${title}"? Это действие нельзя отменить`}
                        yesText="Да"
                        noText="Нет"
                        yesHandler={() => {
                            deleteHandler(id);
                            setShowDeleteModal(false);
                        }}
                        noHandler={() => setShowDeleteModal(false)}
                    />,
                    document.body,
                )}

            {showEditModal &&
                createPortal(
                    <EventFormModal
                        closeHandler={() => setShowEditModal(false)}
                        defaults={thisProps as CardProps}
                        submitHandler={(data) => {
                            editHandler({
                                ...data,
                                id,
                            });
                            setShowEditModal(false);
                        }}
                        titleName={`Редактировать событие "${title}"`}
                    />,
                    document.body,
                )}
        </div>
    );
}

function GhostCard({
    submitHandlerGhost,
}: {
    submitHandlerGhost: (event: Partial<CardProps>) => void;
}) {
    const [modal, setModal] = useState<boolean>(false);
    return (
        <div className="ghost-card-outer">
            <div
                className="card ghost-card"
                onClick={(e) => {
                    setModal(true);
                }}
            >
                <SvgReader
                    src={PlusIcon.src}
                    className="ghost-card-plus-sign"
                />
                <div className="ghost-text">Добавить новое событие</div>
            </div>
            {modal &&
                createPortal(
                    <EventFormModal
                        closeHandler={() => setModal(false)}
                        submitHandler={(data) => {
                            submitHandlerGhost(data);
                            setModal(false);
                        }}
                        titleName={`Создать событие`}
                    />,
                    document.body,
                )}
        </div>
    );
}

export function CardContainer({ fav }: { fav?: boolean }) {
    const [info, setInfo] = useState<EventInfo>({
        events: [],
        meta: {
            lastId: 0,
        },
    });
    const [shouldRender, rerender] = useState<boolean>(false);
    //const [renderError, setRenderError] = useState<boolean>(false);
    const [errorText, setErrorText] = useState<string>("");
    const [displayAmount, setDisplayAmount] = useState<number>(20);
    const [canGrow, setCanGrow] = useState<boolean>(true);
    const [visibleCount, setVisibleCount] = useState<number>(0);
    const visibleRef = useRef(visibleCount);

    function loadInfo(): EventInfo {
        const info = localStorage.getItem("info");
        if (info == null) {
            const newInfo = {
                events: [],
                meta: {
                    lastId: 0,
                },
            };
            localStorage.setItem("info", JSON.stringify(newInfo));
            return newInfo;
        }

        const parsedInfo = JSON.parse(info);
        setInfo(parsedInfo);
        return parsedInfo;
    }

    function setFavorite(id : number, state : boolean){
        const idx : number = info.events.findIndex((e)=>e.id === id);
        if(idx === -1){
            return;
        }
        info.events[idx].favorite = state;
        saveInfo(info)
    }

    function saveInfo(info: EventInfo) {
        localStorage.setItem("info", JSON.stringify(info));
    }

    function deleteEvent(id: number) {
        const idx = info.events.findIndex((event) => event.id === id);
        if (idx === -1) {
            return;
        }
        info.events.splice(idx, 1);
        saveInfo(info);
        rerender(!shouldRender);
    }

    function editEvent(event: Partial<CardProps>) {
        const idx = info.events.findIndex((e) => e.id === event.id);
        if (idx === -1) {
            return;
        }
        info.events[idx] = {
            ...info.events[idx],
            ...event,
        } as CardProps;
        saveInfo(info);
        rerender(!shouldRender);
    }

    function createEvent({
        title,
        date,
        description,
        category,
        status,
    }: Partial<CardProps>) {
        const id = info.meta.lastId;
        info.meta.lastId += 1;
        const event: CardProps = createRawEvent({
            id,
            title,
            date,
            description,
            category,
            status,
        });
        info.events.unshift(event);
        saveInfo(info);
        rerender(!shouldRender);
    }

    function createRawEvent({
        id,
        title,
        date,
        description,
        category,
        status,
    }: Partial<CardProps>): CardProps {
        if (title == null || title.length === 0) {
            throw new ClientError(
                "Title is required",
                "Нельзя создать событие без заголовка.",
            );
        }
        if (date == null) {
            throw new ClientError(
                "Date is required",
                "Нельзя создать событие без даты.",
            );
        }
        if (id == null) {
            throw new ClientError(
                "Id is required",
                "Неопознанная ошибка, повторите попытку позднее",
            );
        }
        if (description == null) {
            description = "";
        }
        if (category == null) {
            category = "default";
        }
        if (status == null) {
            status = "planned";
        }

        const newEvent: CardProps = {
            id,
            title,
            description,
            date,
            category,
            status,
            favorite: false,
        };

        return newEvent;
    }

    useEffect(() => {
        loadInfo();
        function randomString() {
            const symbolCount: number = 5 + Math.floor(Math.random() * 10);
            let result = "";
            for (let i: number = 0; i < symbolCount; i++) {
                result += String.fromCharCode(
                    97 + Math.floor(Math.random() * 25),
                );
            }
            return result;
        }
        const globalWin = (window as any);
        

        globalWin.createRandom = (n: number) => {
            const info = loadInfo();

            for (let i: number = 0; i < n; i++) {
                const categoryTypes = Object.keys(categoryOptions);
                const randomCat = categoryTypes[Math.floor(Math.random() * categoryTypes.length)];

                const statusTypes = Object.keys(statusOptions);
                const randomStatus = statusOptions[Math.floor(Math.random() * statusTypes.length)];

                const event = createRawEvent({
                    id: info.meta.lastId,
                    title: randomString(),
                    description: randomString(),
                    date: Date.now() + Math.random() * 600000000,
                    category: randomCat,
                    status: randomStatus
                });
                info.meta.lastId += 1;
                info.events.push(event);
                saveInfo(info);
            }
        };

        globalWin.updateCards = () => {
            loadInfo();
            loadInfo();
        }

        globalWin.replaceWithJSON = ()=>{
            
        }
    }, []);

    const [cards, setCards] = useState<CardProps[]>([]);

    const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
    const [statusFilter, setStatusFilter] = useState<string[]>([]);

    function applyFilters(events: ArrayIterator<CardProps>) {
        return events
            .filter((e) => {
                for (const category of categoryFilter) {
                    if (e.category === category) {
                        return true;
                    }
                }
                return categoryFilter.length === 0;
            })
            .filter((e) => {
                for (const status of statusFilter) {
                    if (e.status === status) {
                        return true;
                    }
                }
                return statusFilter.length === 0;
            })
            .filter((e) => {
                if (searchBarValue.length === 0) {
                    return true;
                }
                return e.title.includes(searchBarValue);
            })
            .filter((e) => {
                if (!fav) {
                    return true;
                }
                return e.favorite;
            });
    }

    const orderOptions: Record<string, string> = {
        default: "Сортировка",
        dateAscending: "Дата (Ближайшая)",
        dateDescending: "Дата (Дальнейшая)",
        nameAscending: "Название (По алфавиту)",
        //"nameDescending":"Название (против алфавита >:) )",
    };

    type orderType = keyof typeof orderOptions;

    const [order, setOrder] = useState<orderType>("default");

    function applyOrder(events: CardProps[]): CardProps[] {
        if (order === "dateAscending") {
            return events.sort((e1, e2) => {
                return e1.date - e2.date;
            });
        }
        if (order === "dateDescending") {
            return events.sort((e1, e2) => {
                return e2.date - e1.date;
            });
        }
        if (order === "nameAscending") {
            return events.sort((e1, e2) => {
                return e2.title > e1.title ? -1 : 1;
            });
        }
        return events;
    }

    const [searchBarValue, setSearchBarValue] = useState<string>("");
    function checkSize () {
        if (
            window.scrollY + window.innerHeight >=
            document.body.scrollHeight * 0.9
        ) {
            if (visibleRef.current > displayAmount) {
                setDisplayAmount((p) => {
                    
                    return p + 10;
                });
            }
        }
    };
    useEffect(() => {
        window.addEventListener("scroll", checkSize);
        
        return () => {
            window.removeEventListener("scroll", checkSize);
        };
        
    }, []);

    useEffect(() => {
        const iterator: ArrayIterator<CardProps> = applyFilters(
            info.events.values(),
        );
        const unsorted: CardProps[] = Array.from(iterator);

        setVisibleCount(unsorted.length);
        visibleRef.current = unsorted.length;
        const sorted = applyOrder(unsorted).slice(0, displayAmount);
        setCards(sorted);
        checkSize();
    }, [
        info,
        categoryFilter,
        statusFilter,
        shouldRender,
        order,
        searchBarValue,
        displayAmount,
    ]);


    return (
        <div className="cards-wrapper">
            <div className="cards-management-buttons">
                <div className="cards-header">Event Manager</div>
                <SvgReader className="cards-download" 
                src={DownloadIcon.src} 
                onClick={(e)=>{
                    const blobData = new Blob([JSON.stringify(info)], {type:"text/plain"})
                    const url = URL.createObjectURL(blobData);

                    const a = document.createElement("a");
                    a.download = `event_manager_data.json`;
                    a.href = url;
                    a.click();
                    setTimeout(()=>{
                        URL.revokeObjectURL(url);
                        a.remove();
                    }, 1000)
                }}
                />
                <SvgReader className="cards-upload"
                src={UploadIcon.src}
                onClick={(e)=>{
                    const input = document.createElement("input");
                    input.type = `file`;
                    
                    document.body.append(input);
                    input.click();
                    input.addEventListener("change", async ()=>{
                        
                        
                        setTimeout(()=>{input.remove()}, 100000)
                        if(input.files && input.files.length > 0){
                            const rawJSON = await input.files[0].text()
                            let parsedJSON = null;
                            try{
                                parsedJSON = JSON.parse(rawJSON)
                            }
                            catch(e){
                                setErrorText("Файл не является корректным");
                                return;
                            }
                            setInfo(parsedJSON);
                            saveInfo(parsedJSON)
                        }

                    })
                    
                }}
                />
            </div>
            
            <div className="cards-filters">
                <form className="filters-form">
                    <SearchBar
                        defaultValue=""
                        placeholder="Найти мероприятие"
                        onChange={(v) => {
                            setSearchBarValue(v);
                        }}
                    />
                    <Multiselect
                        options={categoryOptions}
                        onChange={(items) => {
                            setCategoryFilter(items);
                        }}
                        placeholder="Выберите фильтры по категории"
                    />
                    <Multiselect
                        options={statusOptions}
                        onChange={(items) => {
                            setStatusFilter(items);
                        }}
                        placeholder="Выберите фильтры по статусу"
                    />
                    <select
                        name="sort"
                        onChange={(e) => {
                            setOrder(e.target.value);
                        }}
                    >
                        {Object.entries(orderOptions).map(([key, value]) => {
                            return (
                                <option value={key} key={key}>
                                    {value}
                                </option>
                            );
                        })}
                    </select>
                </form>
            </div>
            <div className="cards-container">
                <GhostCard
                    submitHandlerGhost={clientErrorWrapper(
                        createEvent,
                        (err) => {
                            setErrorText(err.displayMessage);
                        },
                    )}
                />
                {cards.map((card) => {
                    return (
                        <Card
                            {...card}
                            deleteHandler={deleteEvent}
                            editHandler={editEvent}
                            key={card.id}
                            favoriteHandler={setFavorite}
                        />
                    );
                })}
            </div>
            {errorText.length > 0 &&
                createPortal(
                    <OkModal
                        message={errorText}
                        okHandler={() => {
                            setErrorText("");
                        }}
                        okText="Ок"
                    />,
                    document.body,
                )}
        </div>
    );
}
