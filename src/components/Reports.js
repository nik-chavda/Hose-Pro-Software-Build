import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useUser } from '../context/UserContext';
import { USER_ROLES, DRAWING_STATUS } from '../constants';
import { PDFService, NotificationService, DBService } from '../services';
import './Reports.css';

// Memoized SubmissionCard component
const SubmissionCard = React.memo(({ submission, isAdmin, onReview, onView, getStatusBadge }) => {
  const badge = getStatusBadge(submission);

  return (
    <div className="submission-card">
      <div className="submission-header">
        <div className="submission-id">
          <strong>#{submission.id}</strong>
          <span className="part-number">{submission.partNumber}</span>
        </div>
        <span className={`status-badge ${badge.class}`}>{badge.text}</span>
      </div>
      <div className="submission-body">
        <div className="info-row">
          <span className="label">Designer:</span>
          <span className="value">{submission.createdByName || 'Unknown'}</span>
        </div>
        <div className="info-row">
          <span className="label">Submitted:</span>
          <span className="value">{new Date(submission.submittedAt).toLocaleDateString()}</span>
        </div>
        <div className="info-row">
          <span className="label">Hose Type:</span>
          <span className="value">{submission.hoseType}</span>
        </div>
        {submission.rejectionCount > 0 && (
          <div className="info-row rejection-count">
            <span className="label">⚠️ Rejections:</span>
            <span className="value">{submission.rejectionCount}</span>
          </div>
        )}
      </div>
      <div className="submission-actions">
        <button className="btn-view" onClick={() => onView(submission)}>View Details</button>
        {isAdmin && submission.status === 'PENDING_APPROVAL' && (
          <button className="btn-review" onClick={() => onReview(submission)}>Review</button>
        )}
      </div>
    </div>
  );
});

SubmissionCard.displayName = 'SubmissionCard';

const Reports = () => {
  const userContext = useUser();
  const currentUser = userContext?.currentUser || userContext; // Handle both nested and flat user object
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewAction, setReviewAction] = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [selectedIds, setSelectedIds] = useState([]); // For bulk actions
  const [showHistoryModal, setShowHistoryModal] = useState(false); // For approval history
  const [sleeveTypes, setSleeveTypes] = useState([]); // Load sleeve types from localStorage
  const [filters, setFilters] = useState({
    status: 'all',
    designer: 'all',
    dateFrom: '',
    dateTo: '',
    hoseType: 'all',
    rejectionCount: 'all'
  });

  const filteredSubmissions = useMemo(() => {
    return submissions.filter(sub => {
      // Status filter
      if (filters.status !== 'all' && sub.status !== filters.status) return false;

      // Designer filter
      if (filters.designer !== 'all' && sub.createdBy !== parseInt(filters.designer, 10)) return false;

      // Date range filter
      if (filters.dateFrom) {
        const subDate = new Date(sub.submittedForApprovalAt || sub.createdAt);
        const fromDate = new Date(filters.dateFrom);
        if (subDate < fromDate) return false;
      }

      if (filters.dateTo) {
        const subDate = new Date(sub.submittedForApprovalAt || sub.createdAt);
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59, 999); // End of day
        if (subDate > toDate) return false;
      }

      // Hose type filter
      if (filters.hoseType !== 'all' && sub.hoseType !== filters.hoseType) return false;

      // Rejection count filter
      if (filters.rejectionCount === '1+' && (sub.rejectionCount || 0) < 1) return false;
      if (filters.rejectionCount === '2+' && (sub.rejectionCount || 0) < 2) return false;
      if (filters.rejectionCount === '3+' && (sub.rejectionCount || 0) < 3) return false;

      return true;
    });
  }, [submissions, filters]);

  const isAdmin = useMemo(() =>
    currentUser?.role === USER_ROLES.SUPER_ADMIN || currentUser?.role === USER_ROLES.ADMIN,
    [currentUser?.role]
  );

  const loadSubmissions = useCallback(async () => {
    try {
      setLoading(true);
      let filtered = [];

      console.log('[Reports] Loading submissions, isAdmin:', isAdmin, 'currentUser:', currentUser);

      if (isAdmin) {
        // Admin sees all pending/approved/rejected submissions
        console.log('[Reports] Fetching admin submissions...');
        const pending = await DBService.getDrawingsByStatus('PENDING_APPROVAL');
        console.log('[Reports] Pending:', pending);
        const approved = await DBService.getDrawingsByStatus('APPROVED');
        console.log('[Reports] Approved:', approved);
        const rejected = await DBService.getDrawingsByStatus('REJECTED');
        console.log('[Reports] Rejected:', rejected);
        filtered = [...pending, ...approved, ...rejected];
      } else {
        // Designer sees only their submissions
        console.log('[Reports] Fetching designer submissions for user:', currentUser?.id);
        const allDrawings = await DBService.getDrawingsByUser(currentUser?.id);
        console.log('[Reports] All designer drawings:', allDrawings);
        filtered = allDrawings.filter(d =>
          d.status === 'PENDING_APPROVAL' ||
          d.status === 'APPROVED' ||
          d.status === 'REJECTED'
        );
      }

      console.log('[Reports] Final filtered submissions:', filtered);
      setSubmissions(filtered);
    } catch (error) {
      console.error('Failed to load submissions:', error);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, currentUser?.id]);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  // Load sleeve types from database
  useEffect(() => {
    const loadSleeveTypes = async () => {
      try {
        console.log('[Reports] Loading sleeve types from database...');
        const types = await window.electron.getAllSleeveTypes();
        console.log('[Reports] Loaded sleeve types:', types);
        if (types && types.length > 0) {
          setSleeveTypes(types);
        }
      } catch (error) {
        console.error('Failed to load sleeve types:', error);
      }
    };
    loadSleeveTypes();
  }, []);

  // Helper function to get sleeve type name from ID
  const getSleeveTypeName = (sleeveTypeId) => {
    console.log(`[Reports] Looking up sleeve type ID: ${sleeveTypeId}, Available types:`, sleeveTypes);
    const sleeveType = sleeveTypes.find(st => st.id === sleeveTypeId);
    console.log(`[Reports] Found sleeve type:`, sleeveType);
    return sleeveType ? sleeveType.name : `Type ${sleeveTypeId}`;
  };

  const getStatusBadge = useCallback((submission) => {
    const { status, rejectionCount = 0, resubmissionCount = 0 } = submission;

    if (isAdmin) {
      // Admin view
      if (status === 'PENDING_APPROVAL') {
        if (resubmissionCount > 0) {
          return { text: `Need Approval (${resubmissionCount + 1})`, class: 'rework' };
        }
        return { text: 'Need Approval', class: 'pending' };
      }
      if (status === 'APPROVED') return { text: 'Approved', class: 'approved' };
      if (status === 'REJECTED') return { text: 'Rejected', class: 'rejected' };
    } else {
      // Designer view
      if (status === 'PENDING_APPROVAL') {
        if (resubmissionCount > 0) {
          return { text: `Under Review (${resubmissionCount + 1})`, class: 'rework' };
        }
        return { text: 'Under Review', class: 'pending' };
      }
      if (status === 'APPROVED') return { text: 'Approved', class: 'approved' };
      if (status === 'REJECTED') return { text: 'Rejected', class: 'rejected' };
    }

    return { text: status, class: 'default' };
  }, [isAdmin]);

  const handleReview = useCallback((submission) => {
    setSelectedSubmission(submission);
    setShowReviewModal(true);
    setReviewAction(null);
    setReviewNote('');
  }, []);

  const handleView = useCallback((submission) => {
    setSelectedSubmission(submission);
    // TODO: Open view modal or navigate to detail view
    console.log('Viewing submission:', submission);
  }, []);

  // Export report to PDF
  const handleExportReportPDF = useCallback(() => {
    try {
      if (filteredSubmissions.length === 0) {
        alert('No submissions to export');
        return;
      }

      const fileName = PDFService.exportReportToPDF(filteredSubmissions, filters);
      alert(`Report exported successfully: ${fileName}`);
    } catch (error) {
      console.error('Failed to export report:', error);
      alert('Failed to export report to PDF');
    }
  }, [filteredSubmissions, filters]);

  const submitReview = async () => {
    if (!reviewAction) {
      alert('Please select Approve or Reject');
      return;
    }

    try {
      setLoading(true);
      const drawing = await DBService.getDrawingById(selectedSubmission.id);

      if (drawing) {
        const now = new Date();

        if (reviewAction === 'approve') {
          // Approve - update status
          await DBService.updateDrawing(drawing.id, {
            status: 'APPROVED',
            approvedByUserId: currentUser.id,
            approvedAt: now,
            approvalNote: reviewNote
          });

          // Add to approval history
          await DBService.addApprovalHistory({
            drawingId: drawing.id,
            action: 'APPROVED',
            by: currentUser.id,
            byName: currentUser.name || currentUser.username,
            note: reviewNote
          });

          // Add comment to thread
          if (reviewNote) {
            await DBService.addDrawingComment({
              drawingId: drawing.id,
              userId: currentUser.id,
              commentType: 'APPROVAL',
              commentText: reviewNote
            });
          }

          // Create notification for designer
          await DBService.createNotification({
            userId: drawing.createdBy,
            type: 'APPROVAL',
            message: `Your hose "${drawing.partNumber}" has been approved!`,
            read: false
          });
        } else {
          // Reject - send back to designer
          await DBService.updateDrawing(drawing.id, {
            status: 'REJECTED',
            rejectedByUserId: currentUser.id,
            rejectedAt: now,
            rejectionNote: reviewNote,
            rejectionCount: (drawing.rejectionCount || 0) + 1
          });

          // Add to approval history
          await DBService.addApprovalHistory({
            drawingId: drawing.id,
            action: 'REJECTED',
            by: currentUser.id,
            byName: currentUser.name || currentUser.username,
            note: reviewNote
          });

          // Add comment to thread
          await DBService.addDrawingComment({
            drawingId: drawing.id,
            userId: currentUser.id,
            userName: currentUser.name || currentUser.username,
            userRole: currentUser.role,
            type: 'REJECTION',
            text: reviewNote || 'No reason provided'
          });

          // Create notification for designer
          await DBService.createNotification({
            userId: drawing.createdBy,
            type: 'REJECTION',
            message: `Your hose "${drawing.partNumber}" was rejected. Reason: ${reviewNote || 'Not specified'}`,
            read: false
          });
        }

        // Send email notification
        await sendEmailNotification(drawing, reviewAction);

        // Dispatch dashboard refresh event
        window.dispatchEvent(new Event('dashboardRefresh'));
      }

      // Close modal and reset BEFORE showing alert
      setShowReviewModal(false);
      setSelectedSubmission(null);
      setReviewAction(null);
      setReviewNote('');

      // Reload submissions
      loadSubmissions();

      // Show success message AFTER closing modal
      if (reviewAction === 'approve') {
        alert('Hose approved and added to Hose Library!');
      } else {
        alert('Hose rejected. Designer will be notified.');
      }
    } catch (error) {
      console.error('Failed to submit review:', error);
      console.error('Error details:', error.message);
      console.error('Stack trace:', error.stack);
      alert(`Failed to submit review: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const addNotification = (submission, action) => {
    const message = action === 'approve'
      ? `Your hose "${submission.partNumber}" has been approved!`
      : `Your hose "${submission.partNumber}" has been rejected. Reason: ${reviewNote}`;

    NotificationService.addNotification({
      userId: submission.createdBy,
      type: action === 'approve' ? 'APPROVAL' : 'REJECTION',
      message
    });
  };

  // Send email notification
  const sendEmailNotification = async (submission, action) => {
    try {
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const designer = users.find(u => u.id === submission.createdBy);

      if (!designer?.email) {
        console.warn('Designer email not found');
        return;
      }

      // Check if electron API is available
      if (!window.electron) {
        console.warn('Email service not available (not in Electron)');
        return;
      }

      const hoseData = {
        ...submission,
        approverName: currentUser.name,
        reviewerName: currentUser.name
      };

      if (action === 'approve') {
        await window.electron.sendApprovalEmail(designer, hoseData);
      } else {
        await window.electron.sendRejectionEmail(designer, hoseData);
      }

      console.log(`${action === 'approve' ? 'Approval' : 'Rejection'} email sent to ${designer.email}`);
    } catch (error) {
      console.error('Failed to send email notification:', error);
      // Don't throw - email is nice-to-have, not critical
    }
  };

  const handleMoveToDrawings = async (submission) => {
    if (window.confirm('Move this rejected hose back to Drawings tab for editing?')) {
      await DBService.updateDrawing(submission.id, {
        status: 'DRAFT',
        resubmissionCount: (submission.resubmissionCount || 0) + 1
      });
      alert('Hose moved to Drawings tab. You can now edit and resubmit.');
      loadSubmissions();
    }
  };

  const getStatusCounts = () => {
    const counts = {
      pending: 0,
      rework: 0,
      approved: 0,
      rejected: 0
    };

    submissions.forEach(sub => {
      if (sub.status === 'PENDING_APPROVAL') {
        if ((sub.resubmissionCount || 0) > 0) {
          counts.rework++;
        } else {
          counts.pending++;
        }
      } else if (sub.status === 'APPROVED') {
        counts.approved++;
      } else if (sub.status === 'REJECTED') {
        counts.rejected++;
      }
    });

    return counts;
  };

  // Bulk approve/reject handlers
  const handleBulkApprove = useCallback(async () => {
    if (selectedIds.length === 0) {
      alert('Please select at least one submission');
      return;
    }

    const confirmMsg = `Are you sure you want to approve ${selectedIds.length} submission(s)?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setLoading(true);
      const now = new Date();

      for (const id of selectedIds) {
        const drawing = await DBService.getDrawingById(id);
        if (!drawing) continue;

        // Update status
        await DBService.updateDrawing(id, {
          status: 'APPROVED',
          approvedByUserId: currentUser.id,
          approvedAt: now,
          approvalNote: 'Bulk approval'
        });

        // Add to history
        await DBService.addApprovalHistory({
          drawingId: id,
          action: 'APPROVED',
          by: currentUser.id,
          byName: currentUser.name || currentUser.username,
          note: 'Bulk approval'
        });

        // Add notification
        await DBService.createNotification({
          userId: drawing.createdBy,
          type: 'APPROVAL',
          message: `Your hose "${drawing.partNumber}" has been approved!`,
          read: false
        });

        // Send email
        await sendEmailNotification(drawing, 'approve');
      }

      window.dispatchEvent(new Event('dashboardRefresh'));

      setSelectedIds([]);
      loadSubmissions();
      alert(`Successfully approved ${selectedIds.length} submission(s)`);
    } catch (error) {
      console.error('Bulk approve failed:', error);
      alert('Failed to approve selected submissions');
    } finally {
      setLoading(false);
    }
  }, [selectedIds, currentUser, loadSubmissions]);

  const handleBulkReject = useCallback(async () => {
    if (selectedIds.length === 0) {
      alert('Please select at least one submission');
      return;
    }

    const reason = window.prompt(`Enter rejection reason for ${selectedIds.length} submission(s):`);
    if (!reason) return;

    try {
      setLoading(true);
      const now = new Date();

      for (const id of selectedIds) {
        const drawing = await DBService.getDrawingById(id);
        if (!drawing) continue;

        // Update status
        await DBService.updateDrawing(id, {
          status: 'REJECTED',
          rejectedByUserId: currentUser.id,
          rejectedAt: now,
          rejectionNote: reason,
          rejectionCount: (drawing.rejectionCount || 0) + 1
        });

        // Add to history
        await DBService.addApprovalHistory({
          drawingId: id,
          action: 'REJECTED',
          by: currentUser.id,
          byName: currentUser.name || currentUser.username,
          note: reason
        });

        // Add comment
        await DBService.addDrawingComment({
          drawingId: id,
          userId: currentUser.id,
          commentType: 'REJECTION',
          commentText: reason
        });

        // Add notification
        await DBService.createNotification({
          userId: drawing.createdBy,
          type: 'REJECTION',
          message: `Your hose "${drawing.partNumber}" was rejected. Reason: ${reason}`,
          read: false
        });

        // Send email
        await sendEmailNotification(drawing, 'reject');
      }

      window.dispatchEvent(new Event('dashboardRefresh'));

      setSelectedIds([]);
      loadSubmissions();
      alert(`Successfully rejected ${selectedIds.length} submission(s)`);
    } catch (error) {
      console.error('Bulk reject failed:', error);
      alert('Failed to reject selected submissions');
    } finally {
      setLoading(false);
    }
  }, [selectedIds, currentUser, loadSubmissions]);

  // Toggle selection
  const toggleSelection = useCallback((id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
    );
  }, []);

  // Select all visible
  const selectAllVisible = useCallback(() => {
    const visibleIds = filteredSubmissions
      .filter(s => s.status === 'PENDING_APPROVAL')
      .map(s => s.id);
    setSelectedIds(visibleIds);
  }, [filteredSubmissions]);

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  // View approval history
  const handleViewHistory = useCallback((submission) => {
    setSelectedSubmission(submission);
    setShowHistoryModal(true);
  }, []);


  const statusCounts = getStatusCounts();

  return (
    <div className="reports-container">
      <div className="reports-header">
        <div>
          <h2>{isAdmin ? 'Approval Queue' : 'My Submissions'}</h2>
          <p>{isAdmin ? 'Review and approve hose configurations' : 'Track your submitted hose configurations'}</p>
        </div>
      </div>

      {/* Status Summary */}
      <div className="status-summary">
        {isAdmin ? (
          <>
            <div className="summary-card pending">
              <span className="count">{statusCounts.pending}</span>
              <span className="label">Need Approval</span>
            </div>
            <div className="summary-card rework">
              <span className="count">{statusCounts.rework}</span>
              <span className="label">Need Approval (Rework)</span>
            </div>
            <div className="summary-card approved">
              <span className="count">{statusCounts.approved}</span>
              <span className="label">Approved This Week</span>
            </div>
            <div className="summary-card rejected">
              <span className="count">{statusCounts.rejected}</span>
              <span className="label">Rejected</span>
            </div>
          </>
        ) : (
          <>
            <div className="summary-card pending">
              <span className="count">{statusCounts.pending + statusCounts.rework}</span>
              <span className="label">Under Review</span>
            </div>
            <div className="summary-card approved">
              <span className="count">{statusCounts.approved}</span>
              <span className="label">Approved</span>
            </div>
            <div className="summary-card rejected">
              <span className="count">{statusCounts.rejected}</span>
              <span className="label">Rejected</span>
            </div>
          </>
        )}
      </div>

      {/* Filters (Admin only) */}
      {isAdmin && (
        <>
          <div className="filters-section">
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="all">All Status</option>
              <option value="PENDING_APPROVAL">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>

            <select value={filters.hoseType} onChange={(e) => setFilters({ ...filters, hoseType: e.target.value })}>
              <option value="all">All Hose Types</option>
              <option value="R1AT">R1AT</option>
              <option value="R2AT">R2AT</option>
              <option value="4SP">4SP</option>
              <option value="4SH">4SH</option>
            </select>

            <select value={filters.rejectionCount} onChange={(e) => setFilters({ ...filters, rejectionCount: e.target.value })}>
              <option value="all">All Rejections</option>
              <option value="1+">1+ Rejections</option>
              <option value="2+">2+ Rejections</option>
              <option value="3+">3+ Rejections</option>
            </select>

            <input
              type="date"
              placeholder="From Date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
            />
            <input
              type="date"
              placeholder="To Date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
            />
          </div>

          {/* Bulk Actions Bar */}
          {selectedIds.length > 0 && (
            <div className="bulk-actions-bar">
              <div className="bulk-info">
                <span>{selectedIds.length} selected</span>
                <button onClick={clearSelection} className="btn-link">Clear</button>
              </div>
              <div className="bulk-buttons">
                <button onClick={handleBulkApprove} className="btn-bulk-approve">
                  ✓ Approve Selected
                </button>
                <button onClick={handleBulkReject} className="btn-bulk-reject">
                  ✗ Reject Selected
                </button>
              </div>
            </div>
          )}

          {/* Select All */}
          {filteredSubmissions.filter(s => s.status === 'PENDING_APPROVAL').length > 0 && (
            <div className="select-all-bar">
              <button onClick={selectAllVisible} className="btn-link">
                Select all {filteredSubmissions.filter(s => s.status === 'PENDING_APPROVAL').length} pending submissions
              </button>
            </div>
          )}
        </>
      )}

      {/* Submissions Table */}
      <div className="submissions-table-container">
        {loading ? (
          <div className="loading-message">Loading submissions...</div>
        ) : (
          <table className="submissions-table">
            <thead>
              <tr>
                {isAdmin && <th className="checkbox-col"></th>}
                <th>Part Name</th>
                <th>Hose Type</th>
                <th>Dash Size</th>
                <th>Length</th>
                <th>End A</th>
                <th>End B</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? "10" : "9"} className="empty-message">
                    {isAdmin ? 'No submissions to review' : 'You haven\'t submitted any hoses yet'}
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((submission) => {
                  const badge = getStatusBadge(submission);
                  const isSelected = selectedIds.includes(submission.id);
                  const isPending = submission.status === 'PENDING_APPROVAL';
                  const rejectionCount = submission.rejectionCount || 0;

                  return (
                    <tr key={submission.id} className={isSelected ? 'selected' : ''}>
                      {isAdmin && (
                        <td className="checkbox-col">
                          {isPending && (
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelection(submission.id)}
                              className="selection-checkbox"
                            />
                          )}
                        </td>
                      )}
                      <td className="part-number-col">
                        <strong>{submission.partNumber}</strong>
                        {submission.rejectionNote && (
                          <div className="rejection-note-preview">
                            ⚠️ {submission.rejectionNote.substring(0, 50)}{submission.rejectionNote.length > 50 ? '...' : ''}
                          </div>
                        )}
                      </td>
                      <td>{submission.hoseType}</td>
                      <td>{submission.hoseDashSize}</td>
                      <td>{submission.lengthMm} mm</td>
                      <td>{submission.endAFittingStd} {submission.endAFittingShape}</td>
                      <td>{submission.endBFittingStd} {submission.endBFittingShape}</td>
                      <td>
                        <span className={`status-badge ${badge.class}`}>
                          {badge.text}
                          {rejectionCount > 0 && ` ×${rejectionCount}`}
                        </span>
                      </td>
                      <td className="date-col">
                        {new Date(submission.submittedForApprovalAt || submission.createdAt).toLocaleDateString()}
                      </td>
                      <td className="actions-col">
                        {isAdmin ? (
                          <>
                            {submission.status === 'PENDING_APPROVAL' && (
                              <button onClick={() => handleReview(submission)} className="btn-review-small">
                                📋 Review
                              </button>
                            )}
                            {(submission.approvalHistory && submission.approvalHistory.length > 0) && (
                              <button onClick={() => handleViewHistory(submission)} className="btn-history-small">
                                📜 History ({submission.approvalHistory.length})
                              </button>
                            )}
                          </>
                        ) : (
                          <>
                            {submission.status === 'REJECTED' && (
                              <button onClick={() => handleMoveToDrawings(submission)} className="btn-edit-small">
                                ✏️ Edit
                              </button>
                            )}
                            {(submission.approvalHistory && submission.approvalHistory.length > 0) && (
                              <button onClick={() => handleViewHistory(submission)} className="btn-history-small">
                                📜 History
                              </button>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Review Modal (Admin only) */}
      {showReviewModal && (
        <div className="modal-overlay" onClick={() => setShowReviewModal(false)}>
          <div className="modal-content review-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Review Hose Configuration</h3>
              <button onClick={() => setShowReviewModal(false)} className="btn-close">×</button>
            </div>

            <div className="modal-body">
              <div className="submission-details">
                <h4>{selectedSubmission?.partNumber}</h4>

                {/* Hose Specifications */}
                <div className="spec-section">
                  <h5>Hose Specifications</h5>
                  <div className="detail-grid">
                    <div><strong>Hose Type:</strong> {selectedSubmission?.hoseType}</div>
                    <div><strong>Dash Size:</strong> {selectedSubmission?.hoseDashSize}</div>
                    <div><strong>Length:</strong> {selectedSubmission?.lengthMm} mm</div>
                  </div>
                </div>

                {/* End A Configuration */}
                <div className="spec-section">
                  <h5>End A Configuration</h5>
                  <div className="detail-grid">
                    <div><strong>Dash Size:</strong> {selectedSubmission?.endADashSize}</div>
                    <div><strong>Fitting Standard:</strong> {selectedSubmission?.endAFittingStd}</div>
                    <div><strong>Shape:</strong> {selectedSubmission?.endAFittingShape}</div>
                    <div><strong>Sex:</strong> {selectedSubmission?.endAFittingSex || 'N/A'}</div>
                  </div>
                </div>

                {/* End B Configuration */}
                <div className="spec-section">
                  <h5>End B Configuration</h5>
                  <div className="detail-grid">
                    <div><strong>Dash Size:</strong> {selectedSubmission?.endBDashSize}</div>
                    <div><strong>Fitting Standard:</strong> {selectedSubmission?.endBFittingStd}</div>
                    <div><strong>Shape:</strong> {selectedSubmission?.endBFittingShape}</div>
                    <div><strong>Sex:</strong> {selectedSubmission?.endBFittingSex || 'N/A'}</div>
                  </div>
                </div>

                {/* Phase Angle (if applicable) */}
                {selectedSubmission?.phaseAngle && (
                  <div className="spec-section">
                    <h5>Phase Angle</h5>
                    <div><strong>Angle:</strong> {selectedSubmission.phaseAngle}°</div>
                  </div>
                )}

                {/* Sleeve Configuration */}
                {selectedSubmission?.sleeves && selectedSubmission.sleeves.length > 0 && (
                  <div className="spec-section">
                    <h5>Sleeve Configuration</h5>
                    {selectedSubmission.sleeves.map((sleeve, index) => (
                      <div key={index} className="sleeve-item">
                        <div className="detail-grid">
                          <div><strong>Sleeve Type:</strong> {getSleeveTypeName(sleeve.sleeveTypeId)}</div>
                          <div><strong>Coverage:</strong> {sleeve.coverageType}</div>
                          <div><strong>Start:</strong> {sleeve.startReference}</div>
                          <div><strong>Offset:</strong> {sleeve.offsetMm || 0} mm</div>
                          <div><strong>Length:</strong> {sleeve.lengthMm || 0} mm</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tag */}
                {selectedSubmission?.tagOption && (
                  <div className="spec-section">
                    <h5>Tag</h5>
                    <div><strong>Tag Option:</strong> {selectedSubmission.tagOption}</div>
                  </div>
                )}

                {/* Notes */}
                {selectedSubmission?.notes && (
                  <div className="notes-section">
                    <strong>Designer Notes:</strong>
                    <p>{selectedSubmission.notes}</p>
                  </div>
                )}
              </div>

              <div className="review-actions-section">
                <h4>Decision</h4>
                <div className="action-buttons">
                  <button
                    className={`btn-action approve ${reviewAction === 'approve' ? 'active' : ''}`}
                    onClick={() => setReviewAction('approve')}
                  >
                    ✓ Approve
                  </button>
                  <button
                    className={`btn-action reject ${reviewAction === 'reject' ? 'active' : ''}`}
                    onClick={() => setReviewAction('reject')}
                  >
                    ✗ Reject
                  </button>
                </div>

                <div className="note-section">
                  <label>{reviewAction === 'approve' ? 'Approval Note (Optional):' : 'Rejection Reason:'}</label>
                  <textarea
                    value={reviewNote}
                    onChange={(e) => setReviewNote(e.target.value)}
                    placeholder={reviewAction === 'reject' ? 'Please explain why this hose is being rejected...' : 'Add any comments...'}
                    rows="4"
                    required={reviewAction === 'reject'}
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button onClick={() => setShowReviewModal(false)} className="btn-cancel">Cancel</button>
              <button onClick={submitReview} className="btn-submit" disabled={!reviewAction}>
                Submit {reviewAction === 'approve' ? 'Approval' : 'Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approval History Modal */}
      {showHistoryModal && selectedSubmission && (
        <div className="modal-overlay" onClick={() => setShowHistoryModal(false)}>
          <div className="modal-content history-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Approval History - {selectedSubmission.partNumber}</h3>
              <button onClick={() => setShowHistoryModal(false)} className="btn-close">×</button>
            </div>

            <div className="modal-body">
              {/* Hose Details Summary */}
              <div className="hose-summary">
                <h4>Hose Details</h4>
                <div className="detail-grid">
                  <div><strong>Type:</strong> {selectedSubmission.hoseType} {selectedSubmission.hoseDashSize}</div>
                  <div><strong>Length:</strong> {selectedSubmission.lengthMm} mm</div>
                  <div><strong>End A:</strong> {selectedSubmission.endAFittingStd} {selectedSubmission.endAFittingShape}</div>
                  <div><strong>End B:</strong> {selectedSubmission.endBFittingStd} {selectedSubmission.endBFittingShape}</div>
                  <div><strong>Current Status:</strong> <span className={`status-badge ${getStatusBadge(selectedSubmission).class}`}>{getStatusBadge(selectedSubmission).text}</span></div>
                </div>
              </div>

              {/* Approval History Timeline */}
              {selectedSubmission.approvalHistory && selectedSubmission.approvalHistory.length > 0 && (
                <div className="history-timeline">
                  <h4>Approval Timeline</h4>
                  {selectedSubmission.approvalHistory.map((entry, index) => (
                    <div key={index} className={`timeline-entry ${entry.action.toLowerCase()}`}>
                      <div className="timeline-marker">
                        {entry.action === 'APPROVED' ? '✓' : '✗'}
                      </div>
                      <div className="timeline-content">
                        <div className="timeline-header">
                          <strong className={entry.action === 'APPROVED' ? 'approved' : 'rejected'}>
                            {entry.action}
                          </strong>
                          <span className="timeline-user">by {entry.byName || 'Unknown'}</span>
                          <span className="timeline-date">{new Date(entry.at).toLocaleString()}</span>
                        </div>
                        {entry.note && (
                          <div className="timeline-note">
                            <strong>Note:</strong> {entry.note}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Comment Thread */}
              {selectedSubmission.comments && selectedSubmission.comments.length > 0 && (
                <div className="comments-thread">
                  <h4>Comment Thread</h4>
                  {selectedSubmission.comments.map((comment) => (
                    <div key={comment.id} className={`comment-card ${comment.type.toLowerCase()}`}>
                      <div className="comment-header">
                        <span className="comment-author">{comment.userName}</span>
                        <span className="comment-role">({comment.role})</span>
                        <span className="comment-type">{comment.type}</span>
                        <span className="comment-date">{new Date(comment.createdAt).toLocaleString()}</span>
                      </div>
                      <div className="comment-body">
                        {comment.text}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {(!selectedSubmission.approvalHistory || selectedSubmission.approvalHistory.length === 0) &&
                (!selectedSubmission.comments || selectedSubmission.comments.length === 0) && (
                  <div className="empty-history">
                    <p>No approval history or comments available for this submission.</p>
                  </div>
                )}
            </div>

            <div className="modal-footer">
              <button onClick={() => setShowHistoryModal(false)} className="btn-secondary">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
