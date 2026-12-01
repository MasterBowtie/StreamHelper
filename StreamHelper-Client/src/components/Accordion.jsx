export default function Accordion({children, className, expanded, ...params}) {
    return (
        <div 
        className={`accordion ${className} ${expanded? "expanded" : ""}`}
        {...params}
        >
            <div>
                {children}
            </div>
        </div>
    )
}