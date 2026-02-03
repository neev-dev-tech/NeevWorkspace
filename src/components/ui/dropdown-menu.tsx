import React from 'react';

export const DropdownMenu = ({ children }: any) => (
  <div className="relative inline-block">
    {children}
  </div>
);

export const DropdownMenuTrigger = React.forwardRef<HTMLButtonElement, any>(
  ({ children, ...props }, ref) => (
    <button ref={ref} {...props}>
      {children}
    </button>
  )
);
DropdownMenuTrigger.displayName = 'DropdownMenuTrigger';

export const DropdownMenuContent = ({ children, align = 'start' }: any) => (
  <div className={`absolute ${align === 'end' ? 'right-0' : 'left-0'} mt-2 bg-white border border-gray-300 rounded-md shadow-lg z-50`}>
    {children}
  </div>
);

export const DropdownMenuItem = ({ children, ...props }: any) => (
  <div className="px-4 py-2 text-sm hover:bg-gray-100 cursor-pointer flex items-center gap-2" {...props}>
    {children}
  </div>
);

export const DropdownMenuSeparator = () => (
  <div className="border-t border-gray-200 my-1" />
);
