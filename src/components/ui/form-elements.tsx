'use client';

import { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, forwardRef } from 'react';

// ============================================
// TEXT INPUT
// ============================================

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, hint, className = '', ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        {label}
                        {props.required && <span className="text-red-500 ml-0.5">*</span>}
                    </label>
                )}
                <input
                    ref={ref}
                    className={`w-full border p-3 rounded-lg text-sm transition-all outline-none ${error
                            ? 'border-red-300 focus:ring-2 focus:ring-red-500 focus:border-transparent bg-red-50'
                            : 'border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
                        } ${className}`}
                    {...props}
                />
                {error && (
                    <p className="mt-1 text-xs text-red-600">{error}</p>
                )}
                {hint && !error && (
                    <p className="mt-1 text-xs text-slate-500">{hint}</p>
                )}
            </div>
        );
    }
);
Input.displayName = 'Input';

// ============================================
// SELECT
// ============================================

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    options: { value: string; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
    ({ label, error, options, className = '', ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        {label}
                        {props.required && <span className="text-red-500 ml-0.5">*</span>}
                    </label>
                )}
                <select
                    ref={ref}
                    className={`w-full border p-3 rounded-lg text-sm transition-all outline-none bg-white ${error
                            ? 'border-red-300 focus:ring-2 focus:ring-red-500 focus:border-transparent bg-red-50'
                            : 'border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
                        } ${className}`}
                    {...props}
                >
                    {options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
                {error && (
                    <p className="mt-1 text-xs text-red-600">{error}</p>
                )}
            </div>
        );
    }
);
Select.displayName = 'Select';

// ============================================
// TEXTAREA
// ============================================

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ label, error, className = '', ...props }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                        {label}
                        {props.required && <span className="text-red-500 ml-0.5">*</span>}
                    </label>
                )}
                <textarea
                    ref={ref}
                    className={`w-full border p-3 rounded-lg text-sm transition-all outline-none resize-none ${error
                            ? 'border-red-300 focus:ring-2 focus:ring-red-500 focus:border-transparent bg-red-50'
                            : 'border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent'
                        } ${className}`}
                    rows={4}
                    {...props}
                />
                {error && (
                    <p className="mt-1 text-xs text-red-600">{error}</p>
                )}
            </div>
        );
    }
);
Textarea.displayName = 'Textarea';

// ============================================
// BUTTON
// ============================================

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    loading?: boolean;
    icon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ variant = 'primary', size = 'md', loading, icon, children, className = '', disabled, ...props }, ref) => {
        const variants = {
            primary: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm',
            secondary: 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200',
            danger: 'bg-red-600 hover:bg-red-700 text-white shadow-sm',
            ghost: 'bg-transparent hover:bg-slate-100 text-slate-600',
        };

        const sizes = {
            sm: 'px-3 py-1.5 text-xs',
            md: 'px-4 py-2.5 text-sm',
            lg: 'px-6 py-3 text-base',
        };

        return (
            <button
                ref={ref}
                disabled={disabled || loading}
                className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all ${variants[variant]} ${sizes[size]} ${(disabled || loading) ? 'opacity-50 cursor-not-allowed' : ''
                    } ${className}`}
                {...props}
            >
                {loading ? (
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                ) : icon}
                {children}
            </button>
        );
    }
);
Button.displayName = 'Button';

// ============================================
// CHECKBOX
// ============================================

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    description?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
    ({ label, description, className = '', ...props }, ref) => {
        return (
            <label className={`flex items-start gap-3 cursor-pointer group ${className}`}>
                <input
                    ref={ref}
                    type="checkbox"
                    className="w-4 h-4 mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    {...props}
                />
                <div>
                    <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">{label}</span>
                    {description && (
                        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
                    )}
                </div>
            </label>
        );
    }
);
Checkbox.displayName = 'Checkbox';

// ============================================
// BADGE
// ============================================

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
    size?: 'sm' | 'md';
}

export function Badge({ children, variant = 'default', size = 'sm' }: BadgeProps) {
    const variants = {
        default: 'bg-slate-100 text-slate-600',
        success: 'bg-emerald-100 text-emerald-700',
        warning: 'bg-amber-100 text-amber-700',
        danger: 'bg-red-100 text-red-700',
        info: 'bg-blue-100 text-blue-700',
    };

    const sizes = {
        sm: 'px-2 py-0.5 text-[10px]',
        md: 'px-2.5 py-1 text-xs',
    };

    return (
        <span className={`inline-flex items-center font-semibold rounded-full ${variants[variant]} ${sizes[size]}`}>
            {children}
        </span>
    );
}

// ============================================
// EMPTY STATE
// ============================================

interface EmptyStateProps {
    icon?: React.ReactNode;
    title: string;
    description?: string;
    action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="py-16 text-center">
            {icon && (
                <div className="mx-auto mb-4 text-slate-300">
                    {icon}
                </div>
            )}
            <h3 className="text-sm font-medium text-slate-900">{title}</h3>
            {description && (
                <p className="mt-1 text-xs text-slate-500">{description}</p>
            )}
            {action && (
                <div className="mt-4">
                    {action}
                </div>
            )}
        </div>
    );
}
