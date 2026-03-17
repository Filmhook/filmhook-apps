import axios from 'axios';

const PublicAPI = axios.create({
  baseURL: 'https://filmhookapps.com',
  //  baseURL: 'http://192.168.0.21:8080',
});

export default PublicAPI;
