import axios from 'axios';

const PublicAPI = axios.create({
  baseURL: 'http://192.168.0.21:8080',
  // baseURL: 'http://192.168.0.21:8080',
});

export default PublicAPI;
