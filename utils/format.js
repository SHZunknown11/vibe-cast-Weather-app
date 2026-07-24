function titleCase(text = '') {
    return text
        .split(' ')
        .filter(Boolean)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

function formatWithOffset(unixSeconds, timezoneOffset, options) {
    const localDate = new Date((Number(unixSeconds) + timezoneOffset) * 1000);

    return new Intl.DateTimeFormat('en-US', {
        ...options,
        timeZone: 'UTC'
    }).format(localDate);
}

function formatCurrentTime(timezoneOffset) {
    const localDate = new Date(Date.now() + timezoneOffset * 1000);

    return new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'UTC'
    }).format(localDate).replace(' at ', ' - ');
}

function getLocalDayKey(unixSeconds, timezoneOffset) {
    return new Date((Number(unixSeconds) + timezoneOffset) * 1000)
        .toISOString()
        .slice(0, 10);
}

function getLocalHour(unixSeconds, timezoneOffset) {
    return new Date((Number(unixSeconds) + timezoneOffset) * 1000).getUTCHours();
}

module.exports = {
    titleCase,
    formatWithOffset,
    formatCurrentTime,
    getLocalDayKey,
    getLocalHour
};