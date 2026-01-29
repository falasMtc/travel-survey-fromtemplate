// app/page.jsx
'use client';

import { useState } from 'react';
import TableauEmbed from '../components/TableauEmbed';
import MainHeaderAuth from '../components/MainHeaderAuth';

export default function Home() {
  const [pageTitle, setPageTitle] = useState('Loading...');

  const handleDashboardDataChange = (name) => {
    setPageTitle(name);
  };

  return (
    <>
      <MainHeaderAuth pageTitle={pageTitle} />
      <div id="maincontent" className="content container">
        <div className="row">
          <div className="col-lg-12">
            <div className="tableau-wrapper">
              <div className="tableau-container">
                <TableauEmbed onDashboardDataChange={handleDashboardDataChange} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .tableau-wrapper {
          width: 100%;
          height: calc(100vh - 200px);
          min-height: 600px;
          margin: 20px 0;
        }
        .tableau-container {
          width: 100%;
          height: 100%;
          background: #ffffff;
          border-radius: 4px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
        @media (max-width: 768px) {
          .tableau-wrapper {
            height: calc(100vh - 150px);
            min-height: 400px;
          }
        }
      `}</style>
    </>
  );
}
