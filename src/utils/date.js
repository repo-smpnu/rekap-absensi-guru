export const formatDate = (dateString, options = {}) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        ...options,
    }).format(date);
};

export const getMonthName = (monthIndex) => {
    // monthIndex 0-11 or 1-12? JS Date is 0-11
    // Let's assume input is 1-12 (standard human)
    const date = new Date(2000, monthIndex - 1, 1);
    return new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(date);
};

export const getDaysInMonth = (month, year) => {
    return new Date(year, month, 0).getDate();
};

export const formatDay = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(date);
};
