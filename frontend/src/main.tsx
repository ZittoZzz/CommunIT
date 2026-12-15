/// <reference types="vite/client" />
import React from 'react';
import ReactDOM from 'react-dom/client';
import {WarmApp} from './warm-discovery';
import {OwnerPage} from './owner';
import {FirstPartyAnalytics} from './analytics';
import {staticSnapshot} from './public-data';
import {mainNavigation} from './navigation';
import {SnapshotOwnerPage} from './snapshot-notice';
import {AccountProvider} from './accounts';
import './warm-refined.css';
import './no-filters.css';
import './listing-card-glass.css';
import './learning-cards.css';
import './owner.css';
import './depth.css';
import './footer-community.css';

// Retired owner password URL now opens the existing Google account page.
if (!staticSnapshot && new URLSearchParams(location.search).get('owner') === 'sign-in') {
  history.replaceState(history.state, '', mainNavigation.account);
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>{new URLSearchParams(location.search).has('owner') ? (staticSnapshot ? <SnapshotOwnerPage/> : <OwnerPage/>) : <AccountProvider>{!staticSnapshot && <FirstPartyAnalytics/>}<WarmApp refined noFilters learningCards/></AccountProvider>}</React.StrictMode>,
);

import './compact-scroll.css';
