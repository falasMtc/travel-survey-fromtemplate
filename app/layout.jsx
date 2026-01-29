// app/layout.jsx
import SidebarMenu from "../components/SidebarMenu";
import MainHeaderAuth from "../components/MainHeaderAuth";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Bootstrap CSS */}
        <link 
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" 
          rel="stylesheet" 
          integrity="sha384-T3c6CoIi6uLrA9TneNEoa7RxnatzjcDSCmG1MXxSR1GAsXEV/Dwwykc2MPK8M2HN" 
          crossOrigin="anonymous"
        />
        {/* Font Awesome Free */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
          integrity="sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
        {/* Your existing CSS */}
        <link rel="stylesheet" href="/css/all.css" />
        <link rel="stylesheet" href="/css/app.css" />
        {/* Tableau Script */}
        <script 
          type="module" 
          src="https://public.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js"
        />
      </head>
      <body>
        <div className="dashboard dashboard--content dashboard--content--housing">
          <div className="page-wrapper">
            <div className="dashboard-header">
              <SidebarMenu />
            </div>
            <div className="main">
              {children}
            </div>
          </div>
        </div>
        {/* Bootstrap JS */}
        <script 
          src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js" 
          integrity="sha384-C6RzsynM9kWDrMNeT87bh95OGNyZPhcTNXj1NW7RuBCsyN/o0jlpcV8Qyq46cDfL" 
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
