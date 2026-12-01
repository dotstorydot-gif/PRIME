import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function FormDropdown({
  value,
  onChange,
  options,
  placeholder = 'Select an option...',
  includePlaceholderOption = false,
  className = '',
  paddingClass = 'px-4 py-3.5'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Normalize options to { value, label } objects
  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen]);

  return (
    <div className={`relative w-full ${className}`} ref={dropdownRef}>
      {/* Trigger Button matching form input style */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full bg-white border border-[#D8D2C2] hover:border-[#1D2743] ${paddingClass} text-xs text-left flex items-center justify-between transition-colors focus:outline-none focus:border-[#1D2743] cursor-pointer group`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span
          className={`truncate pr-2 ${
            selectedOption
              ? 'text-charcoal-800 font-normal'
              : 'text-charcoal-400 font-light'
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-charcoal-500 group-hover:text-wood-700 transition-transform duration-200 ease-out shrink-0 ${
            isOpen ? 'rotate-180 text-wood-700' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu matching website's creamy warm luxury theme */}
      {isOpen && (
        <div
          className="absolute top-full left-0 right-0 mt-1.5 bg-[#FAF8F5] border border-[#E9E2D5] shadow-xl z-40 py-1.5 max-h-64 overflow-y-auto focus:outline-none transition-all duration-150 animate-fadeIn"
          role="listbox"
        >
          {includePlaceholderOption && (
            <button
              type="button"
              role="option"
              aria-selected={!value}
              onClick={() => {
                onChange('');
                setIsOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                !value
                  ? 'bg-wood-100 text-wood-900 font-semibold'
                  : 'text-charcoal-600 hover:bg-[#F2ECE1] hover:text-charcoal-900 font-medium'
              }`}
            >
              <span className="truncate">{placeholder}</span>
              {!value && <Check className="w-3.5 h-3.5 text-wood-700 shrink-0 ml-2" />}
            </button>
          )}

          {normalizedOptions.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-wood-100 text-wood-900 font-semibold'
                    : 'text-charcoal-700 hover:bg-[#F2ECE1] hover:text-charcoal-900 font-medium'
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-wood-700 shrink-0 ml-2" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
