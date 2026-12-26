import React from 'react';
import { BrowserRouter as Router, Route } from 'react-router-dom'
import Mapbox from './mapbox.jsx';
import AppSplash, { shouldShowAppSplash } from './appSplash.jsx';

class App extends React.Component {
  state = { showAppSplash: shouldShowAppSplash() };

  handleCloseAppSplash = () => this.setState({ showAppSplash: false });

  trackOutboundLink(url) {
    gtag('event', 'click', {
      'event_category': 'outbound',
      'event_label': url,
      'transport_type': 'beacon',
      'event_callback': () => {window.open(url, '_blank')}
    });
    return false;
  }

  render() {
    const { showAppSplash } = this.state;
    return(
      <React.Fragment>
        <Router>
          <Mapbox />
        </Router>
        { showAppSplash && <AppSplash onClose={this.handleCloseAppSplash} /> }
      </React.Fragment>
    )
  }
}

export default App