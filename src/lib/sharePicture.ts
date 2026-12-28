import * as Sharing from 'expo-sharing';
import { useRef, useState } from 'react';
import { Platform, Share, type View } from 'react-native';

import { useToast } from '@/components/ui/Toast';
import { captureView } from './capture';
import { track } from './telemetry';

/** Shares the view marked with `shot` as a picture, or `text` where pictures can't be shared. */
export function useSharePicture(text: string, event: string, title: string) {
  const toast = useToast();
  const shot = useRef<View>(null);
  const [busy, setBusy] = useState(false);
  const failed = () => toast('Could not share right now');

  const shareText = async () => {
    track(event, { how: 'text' });
    await Share.share({ message: text }).catch(failed);
  };
  const sharePicture = async () => {
    if (Platform.OS === 'web' || !(await Sharing.isAvailableAsync())) return shareText();
    track(event, { how: 'picture' });
    try {
      setBusy(true);
      const uri = await captureView(shot);
      if (uri) await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: title });
    } catch {
      failed();
    } finally {
      setBusy(false);
    }
  };
  return { shot, busy, sharePicture, shareText };
}
