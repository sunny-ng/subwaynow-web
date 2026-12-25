// CloudFront Function (viewer request) for www.subwaynow.app. Not part of the
// build: publish it in CloudFront after changing it.
//
// Serves the prerendered page for each route, e.g. /stations/A27 -> /stations/A27.html.
// Routes without one end up on index.html through the distribution's error pages.
function handler(event) {
  var request = event.request;
  var host = request.headers.host ? request.headers.host.value : '';

  if (host.indexOf('cloudfront.net') !== -1) {
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: {
        'location': { value: 'https://www.subwaynow.app' + request.uri },
        'cache-control': { value: 'max-age=3600' },
      },
    };
  }

  var uri = request.uri.replace(/\/+$/, '');
  var trip = uri.match(/^\/trains\/([^\/]+)\/[^\/]+$/);

  if (uri === '') {
    request.uri = '/index.html';
  } else if (trip) {
    // Trips are too short-lived to prerender, so use their train's page.
    request.uri = '/trains/' + trip[1] + '.html';
  } else if (uri.indexOf('/.well-known/') !== 0 && uri.split('/').pop().indexOf('.') === -1) {
    request.uri = uri + '.html';
  }

  return request;
}
