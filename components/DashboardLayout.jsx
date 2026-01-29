// components/DashboardLayout.jsx
'use client';

import SidebarMenu from './SidebarMenu';
import MainHeaderAuth from './MainHeaderAuth';

export default function DashboardLayout({ children }) {
  return (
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
  );
}
