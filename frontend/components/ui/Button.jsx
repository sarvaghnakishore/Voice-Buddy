import React from 'react';

const Button = ({ children, variant = "primary", className = "", icon: Icon, isLoading, ...props }) => {
    const baseStyles = "flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
        primary: "btn-primary",
        ghost: "btn-ghost",
        outline: "border border-vb-glass-border bg-white/5 hover:bg-white/10 text-white rounded-lg py-3 px-6",
        glass: "glass-card hover:bg-white/10 text-white py-3 px-6"
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${className}`}
            disabled={isLoading}
            suppressHydrationWarning
            {...props}
        >
            {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
                <>
                    {Icon && <Icon size={20} />}
                    {children}
                </>
            )}
        </button>
    );
};

export default Button;
