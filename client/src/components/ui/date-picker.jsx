import React from 'react';
import { Input } from './input';
import { Label } from './label';
import { format, parseISO, isValid, isBefore, isAfter } from 'date-fns';

const DatePicker = ({ 
  id,
  name,
  label,
  value,
  onChange,
  required = false,
  type = "datetime-local",
  minDate,
  maxDate,
  tripStartDate,
  tripEndDate,
  className = "",
  placeholder,
  ...props
}) => {
  // Robust date parser that handles multiple input formats
  const parseDate = (dateInput) => {
    if (!dateInput) return null;
    
    try {
      // If it's already a Date object
      if (dateInput instanceof Date) {
        return isValid(dateInput) ? dateInput : null;
      }
      
      // If it's a string
      if (typeof dateInput === 'string') {
        const parsed = parseISO(dateInput);
        return isValid(parsed) ? parsed : null;
      }
      
      // If it's an object with date properties (MongoDB date object)
      if (typeof dateInput === 'object' && dateInput !== null) {
        // Try to convert to Date if it has date-like properties
        const dateStr = dateInput.toString();
        if (dateStr !== '[object Object]') {
          const parsed = new Date(dateStr);
          return isValid(parsed) ? parsed : null;
        }
        
        // If it has $date property (MongoDB format)
        if (dateInput.$date) {
          const parsed = new Date(dateInput.$date);
          return isValid(parsed) ? parsed : null;
        }
      }
      
      return null;
    } catch (error) {
      console.warn('Failed to parse date:', dateInput, error);
      return null;
    }
  };

  // Format date for HTML input
  const formatForInput = (dateInput) => {
    const date = parseDate(dateInput);
    if (!date) return '';
    
    try {
      if (type === 'datetime-local') {
        return format(date, "yyyy-MM-dd'T'HH:mm");
      } else {
        return format(date, 'yyyy-MM-dd');
      }
    } catch (error) {
      console.warn('Failed to format date for input:', date, error);
      return '';
    }
  };

  // Calculate min and max constraints
  const getConstraints = () => {
    const constraints = {
      min: null,
      max: null
    };

    // Direct min/max props take precedence
    if (minDate) {
      constraints.min = parseDate(minDate);
    }
    if (maxDate) {
      constraints.max = parseDate(maxDate);
    }

    // Apply trip boundaries as fallback
    if (!constraints.min && tripStartDate) {
      constraints.min = parseDate(tripStartDate);
    }
    if (!constraints.max && tripEndDate) {
      constraints.max = parseDate(tripEndDate);
    }

    return {
      min: constraints.min ? formatForInput(constraints.min) : undefined,
      max: constraints.max ? formatForInput(constraints.max) : undefined
    };
  };

  const { min, max } = getConstraints();

  // Validate current value
  const isDateValid = (dateValue) => {
    if (!dateValue) return true;
    
    const date = parseDate(dateValue);
    if (!date) return false;

    // Check against min constraint
    if (minDate) {
      const minDateTime = parseDate(minDate);
      if (minDateTime && isBefore(date, minDateTime)) {
        return false;
      }
    }

    // Check against max constraint
    if (maxDate) {
      const maxDateTime = parseDate(maxDate);
      if (maxDateTime && isAfter(date, maxDateTime)) {
        return false;
      }
    }

    return true;
  };

  const handleChange = (e) => {
    onChange(e);
  };

  return (
    <div className="space-y-2">
      {label && (
        <Label htmlFor={id}>
          {label} {required && <span className="text-red-500">*</span>}
        </Label>
      )}
      <Input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={handleChange}
        required={required}
        min={min}
        max={max}
        className={`${className} ${value && !isDateValid(value) ? 'border-red-500' : ''}`}
        placeholder={placeholder}
        {...props}
      />
      {value && !isDateValid(value) && (
        <p className="text-sm text-red-500">
          {type === 'datetime-local' 
            ? 'Date and time must be within the place visit time range'
            : 'Date must be within the allowed range'
          }
        </p>
      )}
    </div>
  );
};

export default DatePicker;
