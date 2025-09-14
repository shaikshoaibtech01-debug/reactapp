import React, { useReducer, useEffect, useState } from 'react';
import { Search, Plus, X, Settings } from 'lucide-react';

// Initial dashboard configuration
const initialDashboardConfig = {
  categories: [
    {
      id: 'cspm-executive',
      name: 'CSPM Executive Dashboard',
      widgets: [
        {
          id: 'cloud-accounts',
          name: 'Cloud Accounts',
          text: 'Connected (2), Not Connected (2)',
          type: 'donut'
        },
        {
          id: 'cloud-risk-assessment',
          name: 'Cloud Account Risk Assessment',
          text: '9659 Total, Failed (1689), Warning (681), Not available (36), Passed (7253)',
          type: 'donut'
        }
      ]
    },
    {
      id: 'cwpp-dashboard',
      name: 'CWPP Dashboard',
      widgets: [
        {
          id: 'namespace-alerts',
          name: 'Top 5 Namespace Specific Alerts',
          text: 'No Graph data available!',
          type: 'chart'
        },
        {
          id: 'workload-alerts',
          name: 'Workload Alerts',
          text: 'No Graph data available!',
          type: 'chart'
        }
      ]
    },
    {
      id: 'registry-scan',
      name: 'Registry Scan',
      widgets: [
        {
          id: 'image-risk-assessment',
          name: 'Image Risk Assessment',
          text: '1470 Total Vulnerabilities, Critical (9), High (150)',
          type: 'bar'
        },
        {
          id: 'image-security-issues',
          name: 'Image Security Issues',
          text: '2 Total Images, Critical (2), High (2)',
          type: 'bar'
        }
      ]
    }
  ]
};

// All available widgets that can be added to any category
const allAvailableWidgets = [
  // CSPM widgets
  { id: 'cloud-accounts', name: 'Cloud Accounts', text: 'Connected (2), Not Connected (2)', type: 'donut', category: 'CSPM' },
  { id: 'cloud-risk-assessment', name: 'Cloud Account Risk Assessment', text: '9659 Total, Failed (1689), Warning (681), Not available (36), Passed (7253)', type: 'donut', category: 'CSPM' },
  { id: 'compliance-overview', name: 'Compliance Overview', text: 'SOC2 (Passed), ISO27001 (Failed), PCI DSS (Warning)', type: 'donut', category: 'CSPM' },
  { id: 'resource-inventory', name: 'Resource Inventory', text: 'EC2 (45), S3 (23), RDS (12), Lambda (67)', type: 'bar', category: 'CSPM' },
  
  // CWPP widgets
  { id: 'namespace-alerts', name: 'Top 5 Namespace Specific Alerts', text: 'No Graph data available!', type: 'chart', category: 'CWPP' },
  { id: 'workload-alerts', name: 'Workload Alerts', text: 'No Graph data available!', type: 'chart', category: 'CWPP' },
  { id: 'runtime-security', name: 'Runtime Security Events', text: 'Anomalous behavior detected in 3 containers', type: 'chart', category: 'CWPP' },
  { id: 'pod-security', name: 'Pod Security Policies', text: '45 pods compliant, 12 violations detected', type: 'bar', category: 'CWPP' },
  
  // Registry/Image widgets
  { id: 'image-risk-assessment', name: 'Image Risk Assessment', text: '1470 Total Vulnerabilities, Critical (9), High (150)', type: 'bar', category: 'Image' },
  { id: 'image-security-issues', name: 'Image Security Issues', text: '2 Total Images, Critical (2), High (2)', type: 'bar', category: 'Image' },
  { id: 'vulnerability-trends', name: 'Vulnerability Trends', text: 'CVE-2023-1234 (Critical), CVE-2023-5678 (High)', type: 'chart', category: 'Image' },
  { id: 'image-compliance', name: 'Image Compliance Status', text: '89% images compliant with security policies', type: 'donut', category: 'Image' },
  
  // Ticket widgets
  { id: 'open-tickets', name: 'Open Security Tickets', text: 'Critical (5), High (23), Medium (45), Low (12)', type: 'donut', category: 'Ticket' },
  { id: 'ticket-resolution', name: 'Ticket Resolution Time', text: 'Avg: 2.5 days, SLA breach: 3 tickets', type: 'bar', category: 'Ticket' },
  { id: 'team-workload', name: 'Team Workload Distribution', text: 'Security Team (45%), DevOps (35%), Platform (20%)', type: 'donut', category: 'Ticket' }
];

// Reducer for dashboard state management
const dashboardReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_WIDGET':
      return {
        ...state,
        categories: state.categories.map(category =>
          category.id === action.payload.categoryId
            ? { ...category, widgets: [...category.widgets, action.payload.widget] }
            : category
        )
      };
    
    case 'REMOVE_WIDGET':
      return {
        ...state,
        categories: state.categories.map(category =>
          category.id === action.payload.categoryId
            ? { ...category, widgets: category.widgets.filter(w => w.id !== action.payload.widgetId) }
            : category
        )
      };
    
    case 'TOGGLE_WIDGET':
      if (action.payload.isChecked) {
        return {
          ...state,
          categories: state.categories.map(category =>
            category.id === action.payload.categoryId
              ? { ...category, widgets: [...category.widgets, action.payload.widget] }
              : category
          )
        };
      } else {
        return {
          ...state,
          categories: state.categories.map(category =>
            category.id === action.payload.categoryId
              ? { ...category, widgets: category.widgets.filter(w => w.id !== action.payload.widget.id) }
              : category
          )
        };
      }
    
    case 'RESET_DASHBOARD':
      return initialDashboardConfig;
    
    default:
      return state;
  }
};

const Dashboard = () => {
  const [dashboardState, dispatch] = useReducer(dashboardReducer, initialDashboardConfig);
  const [showAddWidget, setShowAddWidget] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [newWidget, setNewWidget] = useState({ name: '', text: '' });
  const [activeTab, setActiveTab] = useState('CSMP');

  const addCustomWidget = () => {
    if (!newWidget.name || !newWidget.text || !selectedCategory) return;

    const customWidget = {
      id: `custom-${Date.now()}`,
      name: newWidget.name,
      text: newWidget.text,
      type: 'custom',
      category: 'Custom'
    };

    dispatch({
      type: 'ADD_WIDGET',
      payload: { categoryId: selectedCategory, widget: customWidget }
    });

    setNewWidget({ name: '', text: '' });
    setSelectedCategory('');
    setShowAddWidget(false);
  };

  const removeWidget = (categoryId, widgetId) => {
    dispatch({
      type: 'REMOVE_WIDGET',
      payload: { categoryId, widgetId }
    });
  };

  const toggleWidgetInCategory = (widget, categoryId, isChecked) => {
    dispatch({
      type: 'TOGGLE_WIDGET',
      payload: { widget, categoryId, isChecked }
    });
  };

  const isWidgetInCategory = (widgetId, categoryId) => {
    const category = dashboardState.categories.find(c => c.id === categoryId);
    return category?.widgets.some(w => w.id === widgetId) || false;
  };

  // Filter widgets based on search term
  const filteredAvailableWidgets = allAvailableWidgets.filter(widget =>
    widget.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    widget.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    widget.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter widgets by active tab
  const getWidgetsByTab = (tab) => {
    const tabMap = {
      'CSPM': 'CSPM',
      'CWPP': 'CWPP', 
      'Image': 'Image',
      'Ticket': 'Ticket'
    };
    return filteredAvailableWidgets.filter(widget => widget.category === tabMap[tab]);
  };

  const renderWidget = (widget, categoryId) => (
    <div key={widget.id} className="widget-card">
      <div className="widget-header">
        <h4 className="widget-title">{widget.name}</h4>
        <button
          className="remove-widget-btn"
          onClick={() => removeWidget(categoryId, widget.id)}
          title="Remove widget"
        >
          <X size={16} />
        </button>
      </div>
      <div className="widget-content">
        {widget.type === 'donut' && (
          <div className="chart-placeholder donut-chart">
            <div className="donut-center">
              {widget.id === 'cloud-accounts' ? '4' : 
               widget.id === 'cloud-risk-assessment' ? '9659' :
               widget.id === 'compliance-overview' ? '3' :
               widget.id === 'open-tickets' ? '85' : '100'}
              <span className="donut-label">Total</span>
            </div>
          </div>
        )}
        {widget.type === 'chart' && (
          <div className="chart-placeholder">
            <div className="no-data">📊</div>
          </div>
        )}
        {widget.type === 'bar' && (
          <div className="chart-placeholder">
            <div className="progress-bar">
              <div className="progress-fill" style={{width: '60%'}}></div>
            </div>
          </div>
        )}
        {widget.type === 'custom' && (
          <div className="chart-placeholder">
            <div className="custom-widget">📈</div>
          </div>
        )}
        <p className="widget-text">{widget.text}</p>
      </div>
    </div>
  );

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-left">
          <nav className="breadcrumb">
            <span>Home</span> &gt; <span>Dashboard V2</span>
          </nav>
          <h1>CNAPP Dashboard</h1>
        </div>
        <div className="header-right">
          <button
            className="add-widget-btn"
            onClick={() => setShowAddWidget(true)}
          >
            Add Widget <Plus size={16} />
          </button>
          <button
            className="add-widget-btn"
            onClick={() => dispatch({ type: 'RESET_DASHBOARD' })}
            style={{ background: '#6b7280' }}
          >
            <Settings size={16} /> Reset
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        {dashboardState.categories.map(category => (
          <section key={category.id} className="category-section">
            <div className="category-header">
              <h2>{category.name}</h2>
              <span className="widget-count">({category.widgets.length} widgets)</span>
            </div>
            <div className="widgets-grid">
              {category.widgets.map(widget => renderWidget(widget, category.id))}
              <div className="add-widget-card">
                <button
                  className="add-widget-placeholder"
                  onClick={() => {
                    setSelectedCategory(category.id);
                    setShowAddWidget(true);
                  }}
                >
                  <Plus size={20} />
                  Add Widget
                </button>
              </div>
            </div>
          </section>
        ))}
      </main>

      {showAddWidget && (
        <div className="modal-overlay" onClick={() => setShowAddWidget(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Widget</h3>
              <button
                className="close-btn"
                onClick={() => setShowAddWidget(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <p>Personalise your dashboard by adding the following widgets</p>

              {/* Search Bar */}
              <div className="search-section">
                <div className="search-box-modal">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Search widgets..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-tabs">
                {['CSPM', 'CWPP', 'Image', 'Ticket'].map(tab => (
                  <button
                    key={tab}
                    className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Widget Management by Category */}
              {!searchTerm && (
                <div className="widget-management">
                  <h4>Available {activeTab} Widgets:</h4>
                  <div className="available-widgets-list">
                    {getWidgetsByTab(activeTab).map(widget => (
                      <div key={widget.id} className="widget-item">
                        <div className="widget-info">
                          <strong>{widget.name}</strong>
                          <p>{widget.text}</p>
                        </div>
                        <div className="widget-categories">
                          {dashboardState.categories.map(category => (
                            <label key={`${widget.id}-${category.id}`} className="category-checkbox">
                              <input
                                type="checkbox"
                                checked={isWidgetInCategory(widget.id, category.id)}
                                onChange={(e) => toggleWidgetInCategory(
                                  widget,
                                  category.id,
                                  e.target.checked
                                )}
                              />
                              {category.name}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Search Results */}
              {searchTerm && (
                <div className="search-results">
                  <h4>Search Results ({filteredAvailableWidgets.length} found):</h4>
                  <div className="available-widgets-list">
                    {filteredAvailableWidgets.map(widget => (
                      <div key={widget.id} className="widget-item">
                        <div className="widget-info">
                          <strong>{widget.name}</strong>
                          <span className="widget-category-tag">{widget.category}</span>
                          <p>{widget.text}</p>
                        </div>
                        <div className="widget-categories">
                          {dashboardState.categories.map(category => (
                            <label key={`${widget.id}-${category.id}`} className="category-checkbox">
                              <input
                                type="checkbox"
                                checked={isWidgetInCategory(widget.id, category.id)}
                                onChange={(e) => toggleWidgetInCategory(
                                  widget,
                                  category.id,
                                  e.target.checked
                                )}
                              />
                              {category.name}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Add Custom Widget Section */}
              <div className="custom-widget-form">
                <h4>Create Custom Widget:</h4>
                <div className="form-group">
                  <label>Add to Category:</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="">Select Category</option>
                    {dashboardState.categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Widget Name:</label>
                  <input
                    type="text"
                    value={newWidget.name}
                    onChange={(e) => setNewWidget(prev => ({...prev, name: e.target.value}))}
                    placeholder="Enter widget name"
                  />
                </div>
                <div className="form-group">
                  <label>Widget Text:</label>
                  <textarea
                    value={newWidget.text}
                    onChange={(e) => setNewWidget(prev => ({...prev, text: e.target.value}))}
                    placeholder="Enter widget description"
                  />
                </div>
                <button
                  className="confirm-btn"
                  onClick={addCustomWidget}
                  disabled={!newWidget.name || !newWidget.text || !selectedCategory}
                  style={{ marginTop: '1rem' }}
                >
                  Add Custom Widget
                </button>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="cancel-btn"
                onClick={() => setShowAddWidget(false)}
              >
                Cancel
              </button>
              <button
                className="confirm-btn"
                onClick={() => setShowAddWidget(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .dashboard-container {
          min-height: 100vh;
          background-color: #f5f5f5;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }

        .dashboard-header {
          background: white;
          padding: 1rem 2rem;
          border-bottom: 1px solid #e0e0e0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .header-left h1 {
          margin: 0.5rem 0 0 0;
          font-size: 1.5rem;
          font-weight: 600;
          color: #1f2937;
        }

        .breadcrumb {
          color: #6b7280;
          font-size: 0.875rem;
          margin-bottom: 0.25rem;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .add-widget-btn {
          background: #3b82f6;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 500;
          transition: background 0.2s;
        }

        .add-widget-btn:hover {
          background: #2563eb;
        }

        .dashboard-main {
          padding: 2rem;
        }

        .category-section {
          margin-bottom: 3rem;
        }

        .category-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
        }

        .category-header h2 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
        }

        .widget-count {
          color: #6b7280;
          font-size: 0.875rem;
        }

        .widgets-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 1.5rem;
        }

        .widget-card {
          background: white;
          border-radius: 8px;
          padding: 1.5rem;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          border: 1px solid #e5e7eb;
          transition: box-shadow 0.2s;
        }

        .widget-card:hover {
          box-shadow: 0 4px 8px rgba(0,0,0,0.15);
        }

        .widget-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }

        .widget-title {
          margin: 0;
          font-size: 1rem;
          font-weight: 600;
          flex: 1;
          color: #1f2937;
          line-height: 1.3;
        }

        .remove-widget-btn {
          background: none;
          border: none;
          color: #9ca3af;
          cursor: pointer;
          padding: 0.25rem;
          border-radius: 4px;
          transition: color 0.2s;
        }

        .remove-widget-btn:hover {
          color: #ef4444;
          background: #fef2f2;
        }

        .widget-content {
          text-align: center;
        }

        .chart-placeholder {
          height: 100px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1rem;
          background: #f8f9fa;
          border-radius: 6px;
          border: 1px solid #e9ecef;
        }

        .donut-chart {
          position: relative;
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: conic-gradient(#3b82f6 0deg 180deg, #e5e7eb 180deg 360deg);
          margin: 0 auto 1rem;
          border: none;
        }

        .donut-center {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          background: white;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 1.2rem;
          color: #1f2937;
        }

        .donut-label {
          font-size: 0.7rem;
          font-weight: normal;
          color: #6b7280;
        }

        .progress-bar {
          width: 100%;
          height: 8px;
          background: #e5e7eb;
          border-radius: 4px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(to right, #ef4444, #f59e0b, #eab308, #22c55e);
          transition: width 0.3s ease;
        }

        .no-data, .custom-widget {
          font-size: 2rem;
          color: #9ca3af;
        }

        .widget-text {
          margin: 0;
          color: #6b7280;
          font-size: 0.875rem;
          line-height: 1.5;
        }

        .add-widget-card {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 200px;
        }

        .add-widget-placeholder {
          background: none;
          border: 2px dashed #d1d5db;
          padding: 2rem;
          border-radius: 8px;
          cursor: pointer;
          color: #6b7280;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          width: 100%;
          transition: all 0.2s;
          font-weight: 500;
        }

        .add-widget-placeholder:hover {
          border-color: #3b82f6;
          color: #3b82f6;
          background: #f8fafc;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          background: white;
          border-radius: 8px;
          width: 90%;
          max-width: 800px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid #e5e7eb;
        }

        .modal-header h3 {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
        }

        .close-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #6b7280;
          padding: 0.5rem;
          border-radius: 4px;
          transition: background 0.2s;
        }

        .close-btn:hover {
          background: #f3f4f6;
        }

        .search-section {
          margin-bottom: 1.5rem;
        }

        .search-box-modal {
          display: flex;
          align-items: center;
          background: #f9fafb;
          padding: 0.75rem;
          border-radius: 6px;
          border: 1px solid #d1d5db;
        }

        .search-box-modal input {
          border: none;
          background: none;
          margin-left: 0.5rem;
          outline: none;
          width: 100%;
          font-size: 0.875rem;
        }

        .modal-tabs {
          display: flex;
          border-bottom: 1px solid #e5e7eb;
        }

        .tab-btn {
          padding: 1rem 2rem;
          border: none;
          background: none;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          font-weight: 500;
          transition: all 0.2s;
        }

        .tab-btn.active {
          border-bottom-color: #3b82f6;
          color: #3b82f6;
          background: #f8fafc;
        }

        .modal-body {
          padding: 1.5rem;
        }

        .widget-management {
          margin-bottom: 2rem;
        }

        .widget-management h4, .search-results h4 {
          margin: 0 0 1rem 0;
          font-size: 1rem;
          font-weight: 600;
          color: #1f2937;
        }

        .available-widgets-list {
          max-height: 400px;
          overflow-y: auto;
        }

        .widget-item {
          padding: 1rem;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          margin-bottom: 1rem;
          background: #fafbfc;
        }

        .widget-info {
          margin-bottom: 1rem;
        }

        .widget-info strong {
          color: #1f2937;
          display: block;
          margin-bottom: 0.25rem;
        }

        .widget-category-tag {
          display: inline-block;
          background: #3b82f6;
          color: white;
          font-size: 0.75rem;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          margin-left: 0.5rem;
        }

        .widget-info p {
          margin: 0;
          color: #6b7280;
          font-size: 0.875rem;
          line-height: 1.4;
        }

        .widget-categories {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .category-checkbox {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          font-size: 0.875rem;
          color: #374151;
        }

        .custom-widget-form {
          margin-top: 2rem;
          padding-top: 1.5rem;
          border-top: 1px solid #e5e7eb;
        }

        .custom-widget-form h4 {
          margin: 0 0 1rem 0;
          font-size: 1rem;
          font-weight: 600;
          color: #1f2937;
        }

        .form-group {
          margin-bottom: 1rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
          color: #374151;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 0.875rem;
          transition: border-color 0.2s;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .form-group textarea {
          resize: vertical;
          min-height: 80px;
        }

        .search-results {
          margin-bottom: 1.5rem;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          padding: 1.5rem;
          border-top: 1px solid #e5e7eb;
          background: #f9fafb;
        }

        .cancel-btn {
          background: white;
          border: 1px solid #d1d5db;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
          color: #374151;
          transition: all 0.2s;
        }

        .cancel-btn:hover {
          background: #f3f4f6;
          border-color: #9ca3af;
        }

        .confirm-btn {
          background: #3b82f6;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
          transition: background 0.2s;
        }

        .confirm-btn:hover {
          background: #2563eb;
        }

        .confirm-btn:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .dashboard-header {
            padding: 1rem;
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }

          .header-right {
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 0.5rem;
          }

          .search-box {
            min-width: 250px;
            flex: 1;
          }

          .dashboard-main {
            padding: 1rem;
          }

          .widgets-grid {
            grid-template-columns: 1fr;
          }

          .search-results-grid {
            grid-template-columns: 1fr;
          }

          .search-widget-actions {
            flex-direction: column;
            align-items: stretch;
            gap: 0.75rem;
          }

          .search-widget-actions .add-to-label {
            margin-bottom: 0.5rem;
          }

          .modal-content {
            width: 95%;
            margin: 1rem;
          }

          .widget-categories {
            flex-direction: column;
            gap: 0.5rem;
          }
        }

        /* Scrollbar styling */
        .available-widgets-list::-webkit-scrollbar {
          width: 6px;
        }

        .available-widgets-list::-webkit-scrollbar-track {
          background: #f1f5f9;
        }

        .available-widgets-list::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }

        .available-widgets-list::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;