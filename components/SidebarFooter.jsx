import React from 'react';

export default function SidebarFooter() {
  return (
    <div className="container">
      <div className="row">
        <div className="col-12">
          <p>Powered by:</p>
        </div>
        <div className="col-6 col-lg-12">
          <p>
            <a href="https://mtc.ca.gov" title="Metropolitan Transportation Commission" target="_blank" rel="noopener noreferrer">
              <img className="footer__logo" src="/images/mtc_logo.svg" alt="MTC Logo" />
            </a>
          </p>
        </div>
        <div className="col-6 col-lg-12">
          <p>
            <a href="https://abag.ca.gov/" target="_blank" rel="noopener noreferrer">
              <img className="footer__logo" src="/images/abag_logo.svg" alt="ABAG Logo" />
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}