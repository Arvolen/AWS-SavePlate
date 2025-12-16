// src/utils/dateUtils.js

/**
 * Formats a date string into a localized, human-readable date.
 * @param {string} dateString - The date string from the API (e.g., '2025-12-31').
 * @returns {string} The formatted date.
 */
export const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
        // Options for a simpler format (e.g., Dec 31, 2025)
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    } catch (e) {
        console.error("Error formatting date:", e);
        return dateString; // Return original if parsing fails
    }
};

/**
 * Checks if a given date string is today or in the past.
 * @param {string} dateString - The date string from the API.
 * @returns {boolean} True if the date is today or earlier.
 */
export const isPastOrToday = (dateString) => {
    if (!dateString) return false;
    const dateToCheck = new Date(dateString);
    const today = new Date();
    
    // Set time to midnight for accurate day comparison
    dateToCheck.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    return dateToCheck <= today;
};