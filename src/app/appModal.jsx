import React from 'react';
import { withRouter } from 'react-router-dom';
import { Helmet } from "react-helmet";

import AppSplash from './appSplash.jsx';

// The splash screen as a page of its own, that can be linked to
class AppModal extends React.Component {
  handleOnClose = () => {
    const { history, location } = this.props;
    // Back to the page they were on, if they came from the "Get App" button
    if (location.state && location.state.fromSite) {
      return history.goBack();
    }
    return history.push('/');
  };

  render() {
    return (
      <React.Fragment>
        <Helmet>
          <title>Subway Now - Mobile App</title>
          <meta property="og:title" content="Subway Now - Mobile App" />
          <meta name="twitter:title" content="Subway Now - Mobile App" />
          <meta property="og:url" content="https://www.subwaynow.app/app" />
          <meta name="twitter:url" content="https://www.subwaynow.app/app" />
          <link rel="canonical" href="https://www.subwaynow.app/app" />
          <meta name="Description" content="Get the Subway Now app for iOS and Android, with realtime New York City subway train times, widgets, and live train tracking." />
          <meta property="og:description" content="Get the Subway Now app for iOS and Android, with realtime New York City subway train times, widgets, and live train tracking." />
          <meta name="twitter:description" content="Get the Subway Now app for iOS and Android, with realtime New York City subway train times, widgets, and live train tracking." />
        </Helmet>
        <AppSplash onClose={this.handleOnClose} />
      </React.Fragment>
    );
  }
}

export default withRouter(AppModal);
