import { Images } from './assetsImports';

// constants.js
export const DEFAULT_PAGE_SIZE = 3;
export const NOTIFICATION_PAGE_SIZE = 15;
export const LOCATION_TIMEOUT = 60000;
export const LOCATION_MAX_AGE = 1000;
export const SINGLE_MEDIA_ASPECT_RATIO = 5 / 5;
export const MULTI_MEDIA_ASPECT_RATIO = 1;

export const reactions = [
  { id: 'love', source: Images.love },
  { id: 'haha', source: Images.haha },
  { id: 'wow', source: Images.wow },
  { id: 'sad', source: Images.sad },
  { id: 'angry', source: Images.angry },
];

export const PAYMENT_STATUS = {
  SUCCESS: 'Success',
  FAILED: 'Payment Failed',
  USER_DROPPED: 'User Dropped',
  USER_CANCELLED: 'User Cancelled',
  BOUNCED: 'Bounced',
  PENDING: 'Pending',
};

// Helper function to get status color
export const getPaymentStatusColor = (realStatus) => {
  switch (realStatus) {
    case PAYMENT_STATUS.SUCCESS:
      return '#0a9428bd'; // Green
    case PAYMENT_STATUS.FAILED:
    case PAYMENT_STATUS.BOUNCED:
      return '#EF4444'; // Red
    case PAYMENT_STATUS.USER_DROPPED:
    case PAYMENT_STATUS.USER_CANCELLED:
      return '#F59E0B'; // Orange
    case PAYMENT_STATUS.PENDING:
      return '#3B82F6'; // Blue
    default:
      return '#6B7280'; // Gray
  }
};

// Helper function to get user-friendly status message
export const getPaymentStatusMessage = (realStatus) => {
  switch (realStatus) {
    case PAYMENT_STATUS.SUCCESS:
      return {
        title: 'Payment Successful',
        subtitle: 'Your transaction has been completed successfully',
      };
    case PAYMENT_STATUS.FAILED:
      return {
        title: 'Payment Failed',
        subtitle: 'Unable to process your payment',
      };
    case PAYMENT_STATUS.USER_DROPPED:
      return {
        title: 'Payment Incomplete',
        subtitle: 'You left the payment screen before completing',
      };
    case PAYMENT_STATUS.USER_CANCELLED:
      return {
        title: 'Payment Cancelled',
        subtitle: 'You cancelled the payment',
      };
    case PAYMENT_STATUS.BOUNCED:
      return {
        title: 'Payment Bounced',
        subtitle: 'Payment was declined by your bank',
      };
    case PAYMENT_STATUS.PENDING:
      return {
        title: 'Payment Pending',
        subtitle: 'Your payment is being processed',
      };
    default:
      return {
        title: 'Payment Status Unknown',
        subtitle: 'Please contact support',
      };
  }
};

// Helper to determine if retry is allowed
export const canRetryPayment = (realStatus) => {
  return [
    PAYMENT_STATUS.FAILED,
    PAYMENT_STATUS.USER_DROPPED,
    PAYMENT_STATUS.USER_CANCELLED,
    PAYMENT_STATUS.BOUNCED,
  ].includes(realStatus);
};

