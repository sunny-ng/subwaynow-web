import React from 'react';
import { Button, Icon, List, Modal } from 'semantic-ui-react';

import ScreenshotSlideshow from './screenshotSlideshow.jsx';
import { mobilePlatform } from './utils/mobilePlatform.jsx';
import iosNearby from './images/splash/iosNearby.webp';
import iosMap from './images/splash/iosMap.webp';
import iosStation from './images/splash/iosStation.webp';
import iosTrain from './images/splash/iosTrain.webp';
import iosWidgets from './images/splash/iosWidgets.webp';
import iosTripTracker from './images/splash/iosTripTracker.webp';
import androidNearby from './images/splash/androidNearby.webp';
import androidMap from './images/splash/androidMap.webp';
import androidStation from './images/splash/androidStation.webp';
import androidTrain from './images/splash/androidTrain.webp';
import androidWidgets from './images/splash/androidWidgets.webp';
import androidTripTracker from './images/splash/androidTripTracker.webp';

const DISMISSED_AT_KEY = 'appSplashDismissedAt';
const DAYS_UNTIL_SHOWN_AGAIN = 7;

// Only for visitors landing on the home page, or on /trains that it redirects to. Search engines can
// demote pages that open with a full screen promotion, and the other pages are mostly found through them.
const LANDING_PATHS = /^\/(trains\/?)?$/;
const SEARCH_ENGINES = new RegExp([
  '^https?://((www|m|cn)\\.)?(google|bing|duckduckgo|ecosia|qwant|startpage|baidu|yandex)\\.',
  '^https?://([a-z-]+\\.)*search\\.(yahoo|brave)\\.',
  '^android-app://com\\.google\\.android\\.googlequicksearchbox',
].join('|'));

const APP_STORE = {
  name: 'App Store',
  icon: 'apple',
  url: 'https://apps.apple.com/us/app/subway-now-nyc-train-tracker/id6476543418',
};
const GOOGLE_PLAY = {
  name: 'Google Play',
  icon: 'google play',
  url: 'https://play.google.com/store/apps/details?id=io.goodservice.theweekendest',
};

const PLATFORMS = {
  ios: {
    stores: [APP_STORE],
    screenshots: [
      { src: iosNearby, alt: 'Accurate train times, nearby in zero taps.' },
      { src: iosMap, alt: 'Live subway service map.' },
      { src: iosStation, alt: 'Look ahead for transfer opportunities at upcoming stops.' },
      { src: iosTrain, alt: 'Upcoming stops\'s ETAs and transfers connection times.' },
      { src: iosWidgets, alt: 'Home Screen widgets with service changes and departure times' },
      { src: iosTripTracker, alt: 'Live update arrival ETA & transfer times on Lock Screen with Live Activity.' },
    ],
    widgets: 'Arrival times and statuses right on your Home Screen or Lock Screen.',
    watch: 'Apple Watch support',
    tripTracker: 'Follow your train outside the app: ETA and transfers as Live Activities on your Lock Screen and Dynamic Island.',
  },
  android: {
    stores: [GOOGLE_PLAY],
    screenshots: [
      { src: androidNearby, alt: 'Accurate train times, nearby in zero taps.' },
      { src: androidMap, alt: 'Live subway service map.' },
      { src: androidStation, alt: 'Look ahead for transfer opportunities at upcoming stops.' },
      { src: androidTrain, alt: 'Upcoming stops\'s ETAs and transfers connection times.' },
      { src: androidWidgets, alt: 'Home Screen widgets with service changes and departure times' },
      { src: androidTripTracker, alt: 'Live update arrival ETA & transfer times on Lock Screen with Push Notifications.' },
    ],
    widgets: 'Arrival times and statuses right on your Home Screen.',
    watch: 'Wear OS support',
    tripTracker: 'Follow your train outside the app: ETA and transfers on your Lock Screen.',
  },
};

// For desktop visitors of /app, who may have either kind of phone
const ANY_PLATFORM = {
  ...PLATFORMS.android,
  stores: [APP_STORE, GOOGLE_PLAY],
  // Alternates between both, keeping the order
  screenshots: PLATFORMS.ios.screenshots.map((screenshot, i) => i % 2 ? PLATFORMS.android.screenshots[i] : screenshot),
  watch: 'Apple Watch and Wear OS support',
};

// Only what the website can't do. `plus` marks features that need Subway Now+.
const features = ({ widgets, watch, tripTracker }) => [
  { title: 'Train times in zero taps', description: 'View all next trains across nearby stations, as soon as you open the app.' },
  { title: 'Contextual alerts', description: 'Only relevant delays and service changes are shown alongside your train times.' },
  { title: 'Upcoming transfers', description: 'Look ahead for transfer opportunities and connection times at upcoming stops.' },
  { title: 'Widgets', description: widgets },
  { title: watch, description: 'Train times on your wrist or right on your watch face.' },
  { title: 'Live train tracking', description: tripTracker, plus: true },
  { title: 'Light/Dark modes' },
  { title: 'Train arrival Push Notifications', plus: true },
  { title: 'Mobile-optimized user interface' },
  { title: 'Automatic data refresh when internet reconnects' },
  { title: 'New map rendering engine' },
  { title: 'And more!', description: 'The mobile app continues to receive updates, unlike this website.' },
];

// localStorage throws when the browser blocks site data
const recentlyDismissed = () => {
  try {
    const dismissedAt = Number(window.localStorage.getItem(DISMISSED_AT_KEY));
    return Date.now() - dismissedAt < DAYS_UNTIL_SHOWN_AGAIN * 24 * 60 * 60 * 1000;
  } catch (e) {
    // We couldn't remember it being dismissed, so it would come back on every visit
    return true;
  }
};

const rememberDismissal = () => {
  try {
    window.localStorage.setItem(DISMISSED_AT_KEY, Date.now());
  } catch (e) {
    // Shown again next time
  }
};

export const shouldShowAppSplash = () =>
  mobilePlatform() !== null && LANDING_PATHS.test(window.location.pathname) &&
  !SEARCH_ENGINES.test(document.referrer) && !recentlyDismissed();

class AppSplash extends React.Component {
  handleDismiss = () => {
    rememberDismissal();
    this.props.onClose();
  };

  handleGetApp = () => {
    const { onGetApp } = this.props;
    rememberDismissal();
    if (onGetApp) {
      // Once the browser has followed the link
      setTimeout(onGetApp, 0);
    }
  };

  render() {
    const platform = PLATFORMS[mobilePlatform()] || ANY_PLATFORM;
    return (
      <Modal basic open size='small' className='app-splash' onClose={this.handleDismiss}
        closeIcon dimmer='blurring'>
        <Modal.Header>
          Subway Now is better as an app
        </Modal.Header>
        <Modal.Content scrolling>
          <ScreenshotSlideshow screenshots={platform.screenshots} />
          <List inverted size='large'>
            {
              features(platform).map(({ title, description, plus }) => (
                <List.Item key={title}>
                  <List.Header>
                    {title}{ plus && <span>*</span> }
                  </List.Header>
                  <List.Description>{description}</List.Description>
                </List.Item>
              ))
            }
          </List>
          <p>Subway Now app is free to download, with no ads.</p>
          <p>* These additional features require optional Subway Now+ add-on subscription.</p>
        </Modal.Content>
        <Modal.Actions>
          <Button basic inverted onClick={this.handleDismiss}>Not now</Button>
          {
            platform.stores.map(({ name, icon, url }) => (
              <Button primary as='a' href={url} onClick={this.handleGetApp} key={name}>
                <Icon name={icon} /> {platform.stores.length > 1 ? name : 'Get the app'}
              </Button>
            ))
          }
        </Modal.Actions>
      </Modal>
    );
  }
}

export default AppSplash;
