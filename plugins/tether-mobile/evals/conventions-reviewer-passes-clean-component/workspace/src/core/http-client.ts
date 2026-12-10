import axios from 'axios';
import { appConfig } from './config';

export const httpClient = axios.create({ baseURL: appConfig.apiUrl });
