import { sanitizeNotificationText } from './adapters';
import { getInMemoryAuthSession } from './supabaseAuth';
import { insertSupabaseRow } from './supabaseDataClient';

export type PushPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

export function getPushPermissionState(): PushPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserPushPermission(): Promise<PushPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

/**
 * Displays a privacy-sanitized local browser notification only when permission is granted.
 * Never includes ICD-10 codes, clinical diagnoses, or patient names.
 */
export function showSafeLocalNotification(title: string, body: string): boolean {
  if (getPushPermissionState() !== 'granted') return false;
  try {
    new Notification(sanitizeNotificationText(title), {
      body: sanitizeNotificationText(body),
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Saves an active Web Push subscription to public.push_subscriptions when authenticated.
 */
export async function persistPushSubscription(subscription: {
  endpoint: string;
  p256dh: string;
  authSecret: string;
}): Promise<{ ok: boolean; error?: string }> {
  const session = getInMemoryAuthSession();
  if (!session.user?.id || !session.hasToken) {
    return { ok: false, error: 'Cần đăng nhập Supabase Auth để lưu đăng ký thông báo đẩy.' };
  }
  const res = await insertSupabaseRow('push_subscriptions', {
    user_id: session.user.id,
    endpoint: subscription.endpoint,
    p256dh: subscription.p256dh,
    auth_secret: subscription.authSecret,
    user_agent: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 180) : null,
    enabled: true,
  });
  return res.ok ? { ok: true } : { ok: false, error: res.error };
}
