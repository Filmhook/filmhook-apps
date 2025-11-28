import moment from 'moment';

export const formatDate = date => {
  const today = moment().startOf('day');
  const yesterday = moment().subtract(1, 'days').startOf('day');
  const messageDate = moment(date).startOf('day');

  if (messageDate.isSame(today, 'd')) {
    return 'Today';
  } else if (messageDate.isSame(yesterday, 'd')) {
    return 'Yesterday';
  } else {
    return moment(date).format('DD/MM/YYYY');
  }
};
