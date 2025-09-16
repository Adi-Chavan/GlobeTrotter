import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Date/Time overlap validation utilities

/**
 * Check if two date ranges overlap
 * @param {string|Date} start1 - Start date of first range
 * @param {string|Date} end1 - End date of first range
 * @param {string|Date} start2 - Start date of second range
 * @param {string|Date} end2 - End date of second range
 * @returns {boolean} - True if ranges overlap
 */
export function doDateRangesOverlap(start1, end1, start2, end2) {
  try {
    const startDate1 = new Date(start1);
    const endDate1 = new Date(end1);
    const startDate2 = new Date(start2);
    const endDate2 = new Date(end2);

    // Check if any date is invalid
    if (isNaN(startDate1.getTime()) || isNaN(endDate1.getTime()) || 
        isNaN(startDate2.getTime()) || isNaN(endDate2.getTime())) {
      return false;
    }

    // Two ranges overlap if start1 <= end2 && start2 <= end1
    return startDate1 <= endDate2 && startDate2 <= endDate1;
  } catch (error) {
    console.warn('Error checking date range overlap:', error);
    return false;
  }
}

/**
 * Check if two time ranges overlap on the same day
 * @param {string|Date} start1 - Start datetime of first range
 * @param {string|Date} end1 - End datetime of first range
 * @param {string|Date} start2 - Start datetime of second range
 * @param {string|Date} end2 - End datetime of second range
 * @returns {boolean} - True if time ranges overlap
 */
export function doTimeRangesOverlap(start1, end1, start2, end2) {
  try {
    const startTime1 = new Date(start1);
    const endTime1 = new Date(end1);
    const startTime2 = new Date(start2);
    const endTime2 = new Date(end2);

    // Check if any time is invalid
    if (isNaN(startTime1.getTime()) || isNaN(endTime1.getTime()) || 
        isNaN(startTime2.getTime()) || isNaN(endTime2.getTime())) {
      return false;
    }

    // Two time ranges overlap if start1 < end2 && start2 < end1
    return startTime1 < endTime2 && startTime2 < endTime1;
  } catch (error) {
    console.warn('Error checking time range overlap:', error);
    return false;
  }
}

/**
 * Check if a date range overlaps with any existing items in a list
 * @param {string|Date} newStart - Start date of new item
 * @param {string|Date} newEnd - End date of new item
 * @param {Array} existingItems - Array of existing items with startDate/endDate
 * @param {string} currentItemId - ID of current item being edited (to exclude from check)
 * @returns {Object} - { hasOverlap: boolean, conflictingItems: Array }
 */
export function findDateOverlaps(newStart, newEnd, existingItems, currentItemId = null) {
  if (!existingItems || !Array.isArray(existingItems)) {
    return { hasOverlap: false, conflictingItems: [] };
  }

  const conflictingItems = existingItems.filter(item => {
    // Skip the current item being edited
    if (currentItemId && item._id === currentItemId) {
      return false;
    }

    // Check for overlap
    return doDateRangesOverlap(newStart, newEnd, item.startDate, item.endDate);
  });

  return {
    hasOverlap: conflictingItems.length > 0,
    conflictingItems
  };
}

/**
 * Check if a time range overlaps with any existing items in a list
 * @param {string|Date} newStart - Start time of new item
 * @param {string|Date} newEnd - End time of new item
 * @param {Array} existingItems - Array of existing items with startTime/endTime
 * @param {string} currentItemId - ID of current item being edited (to exclude from check)
 * @returns {Object} - { hasOverlap: boolean, conflictingItems: Array }
 */
export function findTimeOverlaps(newStart, newEnd, existingItems, currentItemId = null) {
  if (!existingItems || !Array.isArray(existingItems)) {
    return { hasOverlap: false, conflictingItems: [] };
  }

  const conflictingItems = existingItems.filter(item => {
    // Skip the current item being edited
    if (currentItemId && item._id === currentItemId) {
      return false;
    }

    // Use startTime/endTime if available, fallback to startDate/endDate
    const itemStart = item.startTime || item.startDate;
    const itemEnd = item.endTime || item.endDate;

    // Check for overlap
    return doTimeRangesOverlap(newStart, newEnd, itemStart, itemEnd);
  });

  return {
    hasOverlap: conflictingItems.length > 0,
    conflictingItems
  };
}

/**
 * Format overlap error message
 * @param {Array} conflictingItems - Array of conflicting items
 * @param {string} itemType - Type of item (stop, place, activity)
 * @returns {string} - Formatted error message
 */
export function formatOverlapMessage(conflictingItems, itemType = 'item') {
  if (!conflictingItems || conflictingItems.length === 0) {
    return '';
  }

  if (conflictingItems.length === 1) {
    const item = conflictingItems[0];
    // Check different possible name properties based on item type
    const name = item.placeName || item.stopName || item.name || item.title || `${itemType} ${item._id?.slice(-4) || ''}`;
    return `This overlaps with ${name}`;
  }

  return `This overlaps with ${conflictingItems.length} existing ${itemType}s`;
}
