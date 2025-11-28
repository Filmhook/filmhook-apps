import { Images } from './assetsImports';

// constants.js
export const DEFAULT_PAGE_SIZE = 3;
export const NOTIFICATION_PAGE_SIZE = 10;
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
