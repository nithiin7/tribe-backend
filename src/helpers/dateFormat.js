function formatDate(input = null) {
  if (!input) {
    return new Date();
  }

  return input;
}

function calculateTimeDifference(messageCreatedAt) {
  const currentDateTime = new Date();
  const messageDateTime = new Date(messageCreatedAt);

  const timeDifferenceInMilliseconds = currentDateTime - messageDateTime;
  const timeDifferenceInSeconds = Math.floor(
    timeDifferenceInMilliseconds / 1000,
  );

  if (timeDifferenceInSeconds < 60) {
    return `${timeDifferenceInSeconds} ${
      timeDifferenceInSeconds === 1 ? 's' : 's'
    } ago`;
  } else if (timeDifferenceInSeconds < 3600) {
    const minutes = Math.floor(timeDifferenceInSeconds / 60);
    return `${minutes} ${minutes === 1 ? 'min' : 'mins'} ago`;
  } else if (timeDifferenceInSeconds < 86400) {
    const hours = Math.floor(timeDifferenceInSeconds / 3600);
    return `${hours} ${hours === 1 ? 'hr' : 'hrs'} ago`;
  } else {
    const days = Math.floor(timeDifferenceInSeconds / 86400);
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }
}

module.exports = { formatDate, calculateTimeDifference };
