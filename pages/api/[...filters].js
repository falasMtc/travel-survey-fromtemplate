// pages/posts/[slug].js
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { getClient } from '../config/clients';
import TableauEmbed from '../components/TableauEmbed';
import DashboardLayout from '../components/DashboardLayout';


export default function FiltersPage() {
  const router = useRouter();
  const { filters } = router.query;
  
  const [filterMap, setFilterMap] = useState({});
  const [clientObj, setClientObj] = useState(null);
  const [embedId, setEmbedId] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Normalize filters to array
  const normalized = Array.isArray(filters) ? filters : [filters];

  useEffect(() => {
    if (router.isReady && filters && filters.length > 0) {
      const newFilterMap = {};
      
      // The decoding loop: i is the key, i+1 is the value
      for (let i = 0; i < filters.length; i += 2) {
        const key = filters[i];
        const value = filters[i + 1];

        if (key && value) {
          // Example: filters[0] is 'region', filters[1] is 'west'
          newFilterMap[key] = value;
        }
      }
      setFilterMap(newFilterMap);
      
      console.log('Decoded Filters:', newFilterMap); 
      // Output: { region: 'west', product: 'shoes' }

      // Validate client exists in config
      const client = getClient(newFilterMap['client']);
      setClientObj(client);
      console.log("client = ", client?.name);

      const extractedEmbedId = newFilterMap['embedId'];
      setEmbedId(extractedEmbedId);
      console.log("extractedEmbedId = ", extractedEmbedId);

    // Fetch dashboard data from API
      const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Get clientId from URL params if present
        //const clientId = router.query.clientId;
        console.log( "client id = ", client?.id);
        //console.log( "embedId = ", newFilterMap['embedId']);
        const response = await fetch(
          `https://jsapi.mtcanalytics.org:11000/embed/tableau/${extractedEmbedId}?clientId=${client?.id || ''}`,
          {
            headers: {
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache'
            }
          }
        );

        if (!response.ok) {
          console.log("Failed to fetch dashboard data");
          throw new Error('Failed to fetch dashboard data');
        }

        const data = await response.json();
        console.log( "fetched dashboard data = ", data);
        setDashboardData(data);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    console.log( "state embedId = ", embedId );

    if (extractedEmbedId) {
      fetchDashboardData();
    }
    }
  }, [router.isReady, filters]);

  // Guard against the initial render state (after all hooks are declared)
  if (router.isFallback || !filters) {
    return <div>Loading...</div>;
  }

  // Handle invalid client - show access denied
  if (!clientObj) {
    return (
      <div>
        <Head>
          <title>Access Denied</title>
        </Head>
        <div className="access-denied">
          <div className="access-denied-content">
            <div className="access-denied-icon">🚫</div>
            <h2>Access Denied</h2>
            <p>The client "{filterMap['client']}" does not exist or you don't have access to this dashboard.</p>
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
      </div>
    );
  }

  // Show loading state
  if (loading) {
    return (
      <div>
        <Head>
          <title>Loading Dashboard...</title>
        </Head>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          fontSize: '1.25rem',
          color: '#4b5563'
        }}>
          Loading dashboard...
        </div>
      </div>
    );
  }

  // Render TableauEmbed with fetched data
  return (
    <DashboardLayout>
      <Head>
        <title>{dashboardData?.name || `Dashboard ${embedId}`}</title>
      </Head>
      <TableauEmbed dashboardData={dashboardData} clientData={clientObj} />
    </DashboardLayout>
  );
}