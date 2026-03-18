import axios from 'axios';

const PublicAPI = axios.create({
  // baseURL: 'https://filmhookapps.com',
  baseURL: 'https://filmhookapps.com',
});

export default PublicAPI;
