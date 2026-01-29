// components/MainHeaderAuth.jsx
'use client';

const MainHeaderAuth = ({ pageTitle = 'Loading...' }) => {
  return (
    <div className="breadcrumb-container">
      <nav aria-label="Breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item active" aria-current="page">{pageTitle}</li>
        </ol>
      </nav>
    </div>
  );
};

export default MainHeaderAuth;
