import React from 'react';

export const Select = ({ children, ...props }: any) => (
  <div className="relative" {...props}>
    {children}
  </div>
);

export const SelectTrigger = React.forwardRef<HTMLButtonElement, any>(
  ({ children, className = '', ...props }, ref) => (
    <button
      ref={ref}
      className={`border border-gray-300 rounded-md px-3 py-2 text-sm bg-white hover:bg-gray-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
);
SelectTrigger.displayName = 'SelectTrigger';

export const SelectValue = ({ placeholder = '' }: any) => <span>{placeholder}</span>;

export const SelectContent = ({ children }: any) => (
  <div className="absolute mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-50">
    {children}
  </div>
);

export const SelectItem = ({ value, children }: any) => (
  <div className="px-3 py-2 text-sm hover:bg-gray-100 cursor-pointer" data-value={value}>
    {children}
  </div>
);
