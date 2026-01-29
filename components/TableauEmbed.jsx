// TableauEmbed.jsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { buildTableauUrl } from '../config/menuConfig';
import { clients } from '../config/clients';
import { showClientList } from '../config/menuConfig';
import { useClientId } from '../config/menuConfig';
import { tableauConfig } from '../config/menuConfig';

const TableauEmbed = ({ onDashboardDataChange, clientData, dashboardData }) => {
  const vizRef = useRef(null);
  const tableauVizRef = useRef(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const embedId = searchParams.get('embedId');
  const clientId = useClientId ? searchParams.get('clientId') : null;
  const tabName = searchParams.get('tab');
  console.log("search params for tab name = ", tabName);
  const returnedUrl = null;


  const token = null; // server would normally provide a token
  const name = null;  // server would normally provide a dashboard name

  const [selectedClient, setSelectedClient] = useState('');

  //const BASE_URL = 'https://us-west-2b.online.tableau.com/t/bayareametro/views/BayPassExternalUsage_17589041448360';

  // Tab name to URL mapping
  // const tabMapping = {
  //   'Overview': 'ExternalOverview',
  //   'Trips by Operator': 'ExternalTripsbyOperator',
  //   'Trips by Time': 'ExternalTripsTimecharts',
  //   'Histogram and Transfers': 'TransfersRanked'
  // };

  

  // Set dropdown to match URL clientId on load
  useEffect(() => {
    if (clientId) {
      setSelectedClient(clientId);
    }
  }, [clientId]);

  const handleClientChange = async (newClientId) => {
    setSelectedClient(newClientId);
    
    // Update parameter in existing viz if available
    if (tableauVizRef.current && newClientId) {
      const selectedClientData = clients.find(client => client.id === newClientId);
      if (selectedClientData) {
        try {
          await tableauVizRef.current.workbook.changeParameterValueAsync('Displayed Institution', selectedClientData.name);
          console.log("Parameter updated:", selectedClientData.name);
        } catch (error) {
          console.error('Error changing parameter:', error);
        }
      }
    }
    
    // Update URL with new clientId
    const params = new URLSearchParams(searchParams);
    params.set('clientId', newClientId);
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  
    // use Next navigation router to update URL without reload
    //const query = Object.fromEntries(params.entries());
    //router.replace({ pathname: window.location.pathname, query }, { shallow: true });
  
  };
  
  


// Show access denied if no embedId or dashboardData
if (useClientId && !embedId && !dashboardData) {
  return (
    <div className="access-denied">
      <div className="access-denied-content">
        <div className="access-denied-icon">🚫</div>
        <h2>Access Denied</h2>
        <p>You don't have access to this dashboard.</p>
        <p>Please contact <strong>Kenji Anzai</strong> at <a href="mailto:kanzai@bayareametro.gov">kanzai@bayareametro.gov</a> for access.</p>
      </div>
      <style jsx>{`
        .access-denied {
          width: 100%;
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8f9fa;
        }
        .access-denied-content {
          text-align: center;
          padding: 3rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          max-width: 500px;
          margin-top: -30vh;
        }
        .access-denied-icon {
          font-size: 4rem;
          margin-bottom: 1.5rem;
        }
        h2 {
          color: #dc2626;
          margin-bottom: 1rem;
          font-size: 1.875rem;
        }
        p {
          color: #4b5563;
          margin-bottom: 1rem;
          line-height: 1.6;
        }
        a {
          color: #3b82f6;
          text-decoration: none;
        }
        a:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}

useEffect(() => {
  // if (!embedId) {
  //   console.error('embedId is required in URL parameters');
  //   return;
  // }


    const buildFinalUrl = (tabName, clientIdFromUrl) => {
      const selectedTab =  tabName || 'ExternalOverview';
      const finalUrl = buildTableauUrl(selectedTab);
      const urlWithParam = new URL(finalUrl);
      
       // Add parameter for non-MTC clients
      if (clientData && clientData.id !== 'mtc001') {
        urlWithParam.searchParams.set('Displayed%20Institution', clientData.name);
      }

      return urlWithParam.toString();
    };

    const createVizElement = (srcUrl, token) => {
      const vizElement = document.createElement('tableau-viz');
      vizElement.setAttribute('src', srcUrl);
      vizElement.setAttribute('token', token);
      vizElement.setAttribute('toolbar', 'hidden');
      vizElement.setAttribute('hide-tabs', 'false');

      // firstinteractive: set initial parameter only for non-MTC clients
      vizElement.addEventListener('firstinteractive', async () => {
        tableauVizRef.current = vizElement;
        const workbook = vizElement.workbook;
        console.log('Tableau viz ready', workbook);

        if (clientData && clientData.id !== 'mtc001') {
          const selectedClientData = clients.find(client => client.id === clientIdFromUrl);
          if (selectedClientData) {
            try {
              await vizElement.workbook.changeParameterValueAsync('Displayed Institution', selectedClientData.name);
              console.log("Initial parameter set:", selectedClientData.name);
            } catch (error) {
              console.error('Error setting initial parameter:', error);
            }
          }
        }

        // Tab switch listener (reapply parameter for non-MTC)
        const tabSwitchEvent = window.tableau?.TableauEventName?.TAB_SWITCHED || 'tabswitched';
        vizElement.addEventListener(tabSwitchEvent, async (event) => {
          console.log('Tab switched event fired:', event.detail);
          const currentParams = new URLSearchParams(window.location.search);
          const currentClientId = currentParams.get('clientId');

          if (currentClientId && currentClientId !== 'mtc001') {
            const selectedClient = clients.find(c => c.id === currentClientId);
            if (selectedClient) {
              setTimeout(async () => {
                try {
                  await vizElement.workbook.changeParameterValueAsync('Displayed Institution', selectedClient.name);
                  console.log('Parameter reapplied after tab switch:', selectedClient.name);
                } catch (err) {
                  console.error('Error reapplying parameter:', err);
                }
              }, 500);
            }
          }
        });

        // debugging
        console.log('VizElement:', vizElement);
        console.log('Available Tableau events:', window.tableau?.TableauEventName);
        window.debugViz = vizElement;
      });

      return vizElement;
    };

    const loadTableauScript = () => {
      return new Promise((resolve, reject) => {
        if (window.tableau) {
          resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = 'https://public.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js';
        script.type = 'module';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Failed to load Tableau script'));
        document.body.appendChild(script);
      });
    };

    const initializeViz = async () => {
      try {
        if (vizRef.current) {
          vizRef.current.innerHTML = `
            <div class="loading-container">
              <svg class="loading-spinner" viewBox="0 0 50 50">
                <circle cx="25" cy="25" r="20" fill="none" stroke="#3b82f6" stroke-width="4" />
              </svg>
              <div class="loading-text">Loading visualization...</div>
            </div>
          `;
        }

        // Use dashboardData prop if available, otherwise fetch
        let returnedUrl, token, name;
        
        if (dashboardData) {
          ({ url: returnedUrl, token, name } = dashboardData);
        } else {
          const apiUrl = useClientId 
            ? `https://jsapi.mtcanalytics.org:11000/embed/tableau/${embedId}?clientId=${clientId}`
            : `https://jsapi.mtcanalytics.org:11000/embed/tableau/${embedId}`;
          
          const response = await fetch(
            apiUrl,
            {
              headers: {
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache'
              }
            }
          );

          if (!response.ok) {
            throw new Error('Failed to fetch Tableau URL and token');
          }

          const data = await response.json();
          ({ url: returnedUrl, token, name } = data);
        }

        if (onDashboardDataChange) {
          onDashboardDataChange(name);
        }

        await loadTableauScript();

        if (vizRef.current) {
          vizRef.current.innerHTML = '';
        }

        // Build URL based on presence/absence of clientId
        // prefer server-provided URL if present, otherwise build locally
        const srcUrl = returnedUrl || buildFinalUrl(tabName);
        console.log('returned  URL:', returnedUrl);
        console.log('built  URL:', buildFinalUrl(tabName));

        console.log('Final Tableau URL:', srcUrl);


        const vizElement = createVizElement(srcUrl, token);

        if (vizRef.current) {
          vizRef.current.appendChild(vizElement);
        }


      } catch (error) {
        console.error('Error initializing Tableau viz:', error);
        if (vizRef.current) {
          vizRef.current.innerHTML = `
            <div class="error-container">
              <div class="error-icon">⚠️</div>
              <div class="error-message">
                Failed to load dashboard. Please try refreshing the page.
                <div class="error-details">${error.message}</div>
              </div>
              <button class="retry-button" onclick="window.location.reload()">Retry</button>
            </div>
          `;
        }
      }
    };

    initializeViz();

    return () => {
      if (vizRef.current) {
        vizRef.current.innerHTML = '';
      }
      tableauVizRef.current = null;
    };
  }, [embedId, clientId, tabName, onDashboardDataChange, clientData, dashboardData]);

  return (
    <div className="tableau-wrapper">
      {showClientList === true && (useClientId || clientId === 'mtc001') && (
        <div className="client-selector">
          <label htmlFor="client-select">Institution:</label>
          <select 
            id="client-select"
            value={selectedClient} 
            onChange={(e) => handleClientChange(e.target.value)}
          >
            <option value="">Select Institution</option>
            {clients.map(client => (
              <option key={client.id} value={client.id}>{client.name}</option>
            ))}
          </select>
        </div>
      )}
      
      <div ref={vizRef} className="tableau-container">
        <style jsx global>{`
          .tableau-wrapper {
            width: 100%;
            height: 100%;
          }

          .client-selector {
            padding: 1rem;
            background: #f8f9fa;
            border-bottom: 1px solid #e9ecef;
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }

          .client-selector label {
            font-weight: 500;
            color: #495057;
          }

          .client-selector select {
            padding: 0.5rem 0.75rem;
            border: 1px solid #ced4da;
            border-radius: 4px;
            background: white;
            font-size: 0.875rem;
            min-width: 200px;
          }

          .tableau-container {
            width: 100%;
            height: ${clientId === 'mtc001' ? 'calc(100% - 60px)' : '100%'};
            min-height: 600px;
            position: relative;
            background: white;
            overflow: hidden;
          }

          .loading-container {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1.5rem;
            padding: 2rem;
          }

          .loading-spinner {
            width: 50px;
            height: 50px;
            animation: rotate 2s linear infinite;
          }

          .loading-spinner circle {
            stroke-linecap: round;
            animation: dash 1.5s ease-in-out infinite;
          }

          .loading-text {
            color: #4b5563;
            font-size: 1.125rem;
            font-weight: 500;
            animation: pulse 1.5s ease-in-out infinite;
          }

          .error-container {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            padding: 2rem;
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            max-width: 400px;
            width: 90%;
          }

          .error-icon {
            font-size: 2.5rem;
            margin-bottom: 1rem;
          }

          .error-message {
            color: #4b5563;
            margin-bottom: 1.5rem;
          }

          .error-details {
            color: #ef4444;
            font-size: 0.875rem;
            margin-top: 0.5rem;
          }

          .retry-button {
            background-color: #3b82f6;
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: 6px;
            border: none;
            font-weight: 500;
            cursor: pointer;
            transition: background-color 0.2s;
          }

          .retry-button:hover {
            background-color: #2563eb;
          }

          @keyframes rotate {
            100% { transform: rotate(360deg); }
          }

          @keyframes dash {
            0% { stroke-dasharray: 1, 150; stroke-dashoffset: 0; }
            50% { stroke-dasharray: 90, 150; stroke-dashoffset: -35; }
            100% { stroke-dasharray: 90, 150; stroke-dashoffset: -124; }
          }

          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}</style>
      </div>
    </div>
  );
};

export default TableauEmbed;