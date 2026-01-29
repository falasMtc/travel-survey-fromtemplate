// app/template.jsx
'use client';

import Script from 'next/script';
import SidebarMenu from '../components/SidebarMenu';
import MainHeaderAuth from '../components/MainHeaderAuth';

export default function Template({ children }) {
  return (
    <>
      <Script 
        type="module" 
        src="https://public.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js"
        strategy="beforeInteractive"
      />
      <div className="dashboard dashboard--content dashboard--content--housing">
        <div className="page-wrapper">
          <div className="dashboard-header">
            <SidebarMenu />
          </div>
          <div className="main">
            <MainHeaderAuth />
            <div id="maincontent" className="content container">
              <div className="row">
                <div className="col-lg-12">
                  {children}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
