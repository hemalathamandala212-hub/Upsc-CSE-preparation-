export type PushPermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

export function getNotificationPermission(): PushPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestStudyNotificationPermission(): Promise<PushPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  const result = await Notification.requestPermission();
  return result;
}

export async function dispatchStudyNotification(
  title: string,
  body: string
): Promise<'native' | 'in-app'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'in-app';
  }

  if (Notification.permission === 'granted') {
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(title, {
            body,
            icon: './pwa-192x192.png',
            badge: './pwa-192x192.png',
            tag: 'sankalp-study-reminder',
          });
          return 'native';
        }
      }
      new Notification(title, {
        body,
        icon: './pwa-192x192.png',
      });
      return 'native';
    } catch {
      return 'in-app';
    }
  }

  return 'in-app';
}
