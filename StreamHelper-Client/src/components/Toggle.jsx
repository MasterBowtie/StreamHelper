export default function Toggle({
    value=false, onChange, disabled=false, label, className=""
}) {


    return (
        <label className={`toggle-container ${className}`}>
            {label && (
                <span className="toggle-label">
                    {label}
                </span>
            )}

            <button
                type="button"
                role="switch"
                aria-checked={value}
                disabled={disabled}
                onClick={()=>onChange?.(!value)}
                className={`toggle ${value? "toggle-active": ""}`}
            >
                <span className="toggle-slider"/>
            </button>
        </label>
    )
}