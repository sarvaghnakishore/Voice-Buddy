import React from 'react';

const Input = ({ icon: Icon, label, type = "text", placeholder, className = "", ...props }) => {
    return (
        <div className="flex flex-col gap-1.5 w-full">
            {label && <label className="text-gray-400 text-xs font-medium pl-1 uppercase tracking-wider">{label}</label>}
            <div className="relative group">
                {Icon && (
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-400 transition-all duration-300 pointer-events-none">
                        <Icon size={18} strokeWidth={1.5} />
                    </div>
                )}
                <input
                    type={type}
                    className={`vb-input ${Icon ? '!pl-12' : ''} ${className}`}
                    placeholder={placeholder}
                    suppressHydrationWarning
                    {...props}
                />
            </div>
        </div>
    );
};

export default Input;
