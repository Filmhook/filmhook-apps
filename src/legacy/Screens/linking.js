import { Linking } from 'react-native';
import ProjectDetailsForm from '../screens/auditions/ProjectDetailsForm';
import AuditionPayment from '../screens/auditions/AuditionPayment';

const linking = {
  prefixes: ['https://filmhookapps.com', 'filmhook://'],
  config: {
    screens: {
      PostDetails: {
        path: 'media/:postId',
        parse: {
          postId: id => `${id}`,
        },
      },
      RetryPaymentScreen: {
        path: 'retry-payment',
        parse: {
          txnid: txnid => `${txnid}`,
        },
      },
      AuditionRoot: {
        screens: {
          AuditionPayment: {
            path: 'audition/retry-payment/:transactionId',
            parse: {
              transactionId: id => `${id}`,
            },
          },
          AuditionCompanyProfile: {
            path: 'audition-post/:companyId/:teamLeadId/:professionId',
            parse: {
              companyId: id => Number(id),
              teamLeadId: id => Number(id),
              professionId: id => Number(id),
            },
          },
        },
      },
    },
  },
  getInitialURL: async () => {
    const url = await Linking.getInitialURL();
    console.log('Initial URL:', url);
    return url;
  },
};

export default linking;
