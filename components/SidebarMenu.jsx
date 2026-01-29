'use client';

import React, { useState } from 'react';
import { useSearchParams, usePathname } from 'next/navigation';
import SidebarFooter from './SidebarFooter';
import { menuItems } from '../config/menuConfig';
import { pageTitle } from '../config/menuConfig';
import { imageSrc } from '../config/menuConfig';
import { getMenuItemsWithClientId, useClientId } from '../config/menuConfig';

export default function SidebarMenu({ activeItem = '' }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // Extract clientId from URL path only if useClientId is enabled
  const clientIdFromPath = useClientId ? (pathname?.split('/')[2] || null) : null;

  // Get menu items with dynamic clientId
  const menuItems = getMenuItemsWithClientId(clientIdFromPath);
  
  const [expandedMenus, setExpandedMenus] = useState(() => {
    const initialExpanded = [];
    Object.entries(menuItems).forEach(([_, sectionData]) => {
      sectionData.items.forEach(item => {
        if (item.defaultOpen) {
          initialExpanded.push(item.id);
        }
      });
    });
    return initialExpanded;
  });

  const toggleMenu = (e, menuId, hasLink) => {
    // Prevent default only if there's no link
    if (!hasLink) {
      e.preventDefault();
    }
    setExpandedMenus(prev => {
      if (prev.includes(menuId)) {
        return prev.filter(id => id !== menuId);
      }
      return [...prev, menuId];
    });
  };

  const renderMenuItem = (item) => {
    const hasSubmenu = item.submenu && item.submenu.length > 0;
    const isExpanded = expandedMenus.includes(item.id);
    const hasLink = item.link && item.link.length > 0;
    
    return (
      <li key={item.id} className={`nav-item ${hasSubmenu ? 'has-submenu' : ''} ${isExpanded ? 'expanded' : ''}`}>
        <a 
          href={hasLink ? item.link : '#'}
          onClick={(e) => hasSubmenu && toggleMenu(e, item.id, hasLink)}
          className={`nav-link nav-link--icon 
            ${item.icon ? `nav-link--${item.icon}` : ''} 
            ${activeItem.startsWith(item.id) ? 'active' : ''}
            ${item.isButton ? 'nav-link--button' : ''}`}
        >
          {item.title}
        </a>
        
        {hasSubmenu && (
          <>
            <button 
              type="button"
              className={`dropdown-toggle ${isExpanded ? '' : 'collapsed'}`}
              onClick={(e) => toggleMenu(e, item.id, false)}
              aria-expanded={isExpanded}
            >
              <span className="visually-hidden">Show submenu for {item.title}</span>
            </button>
            
            <ul className={`collapse-menu collapse ${isExpanded ? 'show' : ''}`} id={`${item.id}Menu`}>
              {item.submenu.map(subItem => (
                <li key={subItem.id}>
                  <a 
                    className={`dropdown-item ${activeItem === subItem.id ? 'active' : ''} ${subItem.isButton ? 'nav-link--button' : ''}`}
                    href={subItem.link}
                  >
                    {subItem.title}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </li>
    );
  };

  return (
    <div className="header__branding">
      <div className="container">
        <a href="#maincontent" className="sr-only">Skip to main content</a>
        <div className="header__logo">
          <img className="logo" src={imageSrc} width="40" height="40" alt="" role="presentation" />
          <div className="header__title">{pageTitle}</div>
        </div>
      </div>
      
      <div className="header__navigation">
        <nav className="navbar navbar-expand-lg">
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNavDropdown" aria-controls="navbarNavDropdown" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>
          
          <div className="navbar-collapse" id="navbarNavDropdown">
       
            {Object.entries(menuItems).map(([section, sectionData]) => (
              <React.Fragment key={section}>
                <div className="nav-heading">{sectionData.heading}</div>
                <ul className={`nav nav--${section} flex-column`}>
                  {sectionData.items.map(renderMenuItem)}
                </ul>
              </React.Fragment>
            ))}
          </div>
        </nav>
      </div>
      
      <div className="footer">
        <SidebarFooter />
      </div>
    </div>
  );
}