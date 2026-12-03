import { useState } from "react";
import { NavLink } from "react-router-dom";


export default function Navigation() {
    const [widgetsOpen, setWidgetsOpen] = useState(false);

    const linkStyle = ({ isActive }) => {
        isActive ? "font-bold text-green-400 pointer-events-none" : "text-grey-300 hover:font-bold";


    }

    return (
        <nav className="flex p-4 bg-green-900 text-white justify-between border-green-950 border-2">
            <h1 className="pl-4 font-bold tracking-[.07em]">Stream Helper</h1>
            <div className="flex gap-4 text-center justify-center p-2">
                <NavLink to={"/"} className={({ isActive }) => isActive? "font-bold text-green-500 pointer-events-none": "text-grey-300 hover:font-bold"}>
                    Dashboard
                </NavLink>
                

                {/* TODO: Widgets Dropdown */}
                <div className="relative">
                    <div
                        onClick={() => setWidgetsOpen(!widgetsOpen)}
                        className="text-grey-300 hover:font-bold flex items-center gap-1 cursor-pointer"
                        aria-expanded={widgetsOpen}>
                        Widgets
                        <span className="text-xs">{widgetsOpen ? "▲" : "▼"}</span>
                    </div>
                    {
                        widgetsOpen && (
                        <div className="absolute right-0 mt-2 w-40 bg-green-900 rounded-sm border-2 border-green-950 flex flex-col z-50">
                            <NavLink to={"/widgets/chatbot"} className={({ isActive }) => isActive? "font-bold text-green-500 pointer-events-none": "text-grey-300 hover:font-bold hover:bg-green-800"}>ChatBot</NavLink>
                            <NavLink to={"/widgets/scripture"} className={({ isActive }) => isActive? "font-bold text-green-500 pointer-events-none": "text-grey-300 hover:font-bold hover:bg-green-800"}>Scriptures</NavLink>
                            <NavLink to={"/widgets/vote"} className={({ isActive }) => isActive? "font-bold text-green-500 pointer-events-none": "text-grey-300 hover:font-bold hover:bg-green-800"}>Vote</NavLink>
                            <NavLink to={"/widgets/draw"} className={({ isActive }) => isActive? "font-bold text-green-500 pointer-events-none": "text-grey-300 hover:font-bold hover:bg-green-800"}>Draw (Pending)</NavLink>
                        </div>
                    )
                    }
                </div>
                <NavLink to={"/settings"} className={({ isActive }) => isActive? "font-bold text-green-500 pointer-events-none": "text-grey-300 hover:font-bold"}>
                    Settings
                </NavLink>
            </div>
        </nav>
    )
}