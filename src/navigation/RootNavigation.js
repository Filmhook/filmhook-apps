import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRefs = createNavigationContainerRef();

export function navigate(name, params) {
  if (navigationRefs.isReady()) {
    navigationRefs.navigate(name, params);
  }
}