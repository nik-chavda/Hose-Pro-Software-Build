import React, { useState, useEffect } from 'react';
import './UpdateBanner.css';

const UpdateBanner = () => {
  const [updateStatus, setUpdateStatus] = useState(null); // null, 'downloading', 'ready'
  const [updateInfo, setUpdateInfo] = useState(null);

  useEffect(() => {
    if (!window.updates) return;

    // Listen for update available
    window.updates.onUpdateAvailable((info) => {
      console.log('Update available:', info);
      setUpdateStatus('downloading');
      setUpdateInfo(info);
    });

    // Listen for update downloaded
    window.updates.onUpdateDownloaded((info) => {
      console.log('Update downloaded:', info);
      setUpdateStatus('ready');
      setUpdateInfo(info);
    });

    // Listen for update errors
    window.updates.onUpdateError((error) => {
      console.error('Update error:', error);
      setUpdateStatus(null);
    });
  }, []);

  const handleInstallUpdate = () => {
    if (window.confirm('The app will restart to install the update. Continue?')) {
      window.updates?.installUpdate();
    }
  };

  const handleDismiss = () => {
    // Only allow dismissing download notification, not ready notification
    if (updateStatus === 'downloading') {
      setUpdateStatus(null);
    }
  };

  if (!updateStatus) return null;

  return (
    <div className={`update-banner ${updateStatus}`}>
      <div className="update-banner-content">
        {updateStatus === 'downloading' && (
          <>
            <div className="update-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </div>
            <div className="update-text">
              <strong>New version found</strong>
              <span className="update-detail">Downloading update v{updateInfo?.version} in background...</span>
            </div>
            <button className="update-btn-dismiss" onClick={handleDismiss}>
              ✕
            </button>
          </>
        )}

        {updateStatus === 'ready' && (
          <>
            <div className="update-icon ready">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div className="update-text">
              <strong>Update ready!</strong>
              <span className="update-detail">Version {updateInfo?.version} is ready to install</span>
            </div>
            <button className="update-btn-install" onClick={handleInstallUpdate}>
              Restart & Update
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default UpdateBanner;
