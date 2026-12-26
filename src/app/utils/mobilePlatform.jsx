// The platform we have a native app for that this device runs, or null (desktop).
export const mobilePlatform = () => {
  const { userAgent, maxTouchPoints } = window.navigator;

  if (/iPhone|iPad|iPod/.test(userAgent)) {
    return 'ios';
  }
  // iPads ask for desktop sites by default, and then only differ from Macs by their touch screen
  if (/Macintosh/.test(userAgent) && maxTouchPoints > 1) {
    return 'ios';
  }
  if (/Android/.test(userAgent)) {
    return 'android';
  }
  return null;
};
