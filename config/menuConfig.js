export const menuItems = {
    explore: {
      heading: "Default Heading",
      items: [
        {
          id: "maindashboards",
          title: "Dashboards",
          icon: "county",
          link: "#",
          defaultOpen: true, // This menu item will start open
          submenu: [
            {
              id: "overview-home",
              title: "Home",
              embedId: "274a75cc-b748-4f73-88c6-7901f8dfb860",
              tab: "Home"
            },
            {
              id: "Resources",
              title: "Resources",
              embedId: "274a75cc-b748-4f73-88c6-7901f8dfb860",
              tab: "Resources"
            },
            {
              id: "FAQ",
              title: "FAQ",
              embedId: "274a75cc-b748-4f73-88c6-7901f8dfb860",
              tab: "FAQ"
            }
          ]
        }
      ]
    }
  };

export const useClientId = false;
export const showClientList = true;

// Helper function to build dynamic menu link
export const buildMenuLink = (clientId, embedId, tab) => {
  const basePath = useClientId ? `/client/${clientId}` : '';
  return `${basePath}/embedId/${embedId}/tab/${tab}`;
};

// Get menu items with dynamic links based on clientId
export const getMenuItemsWithClientId = (clientId) => {
  // Only use default clientId if useClientId is enabled
  const effectiveClientId = useClientId ? (clientId || 'mtc001') : clientId;
  
  const items = JSON.parse(JSON.stringify(menuItems)); // Deep clone
  
  items.explore.items.forEach(item => {
    if (item.submenu) {
      item.submenu = item.submenu.map(subItem => ({
        ...subItem,
        link: buildMenuLink(effectiveClientId, subItem.embedId, subItem.tab)
      }));
    }
  });
  
  return items;
};


  export const imageSrc= '/images/dots.svg';
  export const pageTitle= 'Default Page Title';

  
//   export const buildUrl = (tabKey) => {
//    return `https://public.tableau.com/views/EvictionStudyDashboard/${tabKey}?:showVizHome=no&:embed=true&:tabs=no`;
// };

export const initServerTableauUrl = false;

export const tableauConfig = {
  //baseUrl: 'https://us-west-2b.online.tableau.com/t/bayareametro/views/BayPassExternalUsage_17589041448360',
  baseUrl: 'https://jsapi.mtcanalytics.org:11000/embed/tableau/${embedId}',
  views: {
    Home: '/Home',
    Resources: '/Resources',
    FAQ: '/FAQ'
  }
};

export const buildTableauUrl = (viewKey) => {
  console.log("view key = ", viewKey);
  const { baseUrl, views } = tableauConfig;
  console.log("view by key = ", views[viewKey]);
  return `${baseUrl}${views[viewKey]}`;
};




// Sample summary data - replace with your actual data source
  export const summaryData = {
    default: {
      title: 'default Introduction to the Bay Area Regional Study Eviction Dashboard',
      description: `default The Bay Area Housing Finance Authority (BAHFA) commissioned the Bay Area Eviction Study to better understand the current eviction landscape across the region. We collected and studied data from county Superior Courts, sheriff's offices, local agencies, the California Judicial Council and legal service organizations. The findings are organized into multiple regional and local reports as well as this interactive data tool. See the full study including our methodology report on the <a href="https://mtc.ca.gov/about-mtc/authorities/bay-area-housing-finance-authority-bahfa">Bay Area Housing Finance Authority website</a>.<br><br>Instructions: Explore the tabs of this dashboard to learn about different aspects of eviction in the region. To see data for any Bay Area county, select a specific geography from the drop down on the top right of the page. See glossary & FAQ for more details.`,
      lastUpdated: '2024-01-15',
      dataSource: 'MTC Analytics Database',
      recordCount: 'N/A'
    },
    // Add summaries for specific embed IDs
    dashboard: {
      title: 'Analytics Dashboard',
      description: 'Comprehensive view of performance metrics and key indicators that drive operational excellence and strategic planning initiatives. This analytical framework integrates data from multiple sources to provide a unified perspective on organizational performance, resource allocation, and outcome measurement. The dashboard features dynamic visualizations that automatically update to reflect the most current data available, ensuring decision-makers have access to timely and accurate information. Advanced filtering capabilities allow users to drill down into specific segments, time periods, or geographic regions to conduct detailed analysis and generate targeted reports for various stakeholder groups.',
      lastUpdated: '2024-01-15',
      dataSource: 'Real-time Analytics',
      recordCount: '1,234 records'
    }
  };


  
