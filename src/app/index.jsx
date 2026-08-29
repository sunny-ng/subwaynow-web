import React from "react";
import ReactDOM from "react-dom";
import 'semantic-ui-css/semantic.min.css';
import 'mapbox-gl/dist/mapbox-gl.css';
import * as smartbanner from './vendor/smartbanner.min.js';
import './vendor/smartbanner.min.css';
import '../style/app.scss';
import App from './app.jsx';

ReactDOM.render(<App />, document.getElementById('index'));
