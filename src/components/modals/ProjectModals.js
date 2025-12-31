import React, { useState } from 'react';
import './ProjectModals.css';

export const CreateProjectModal = ({ show, onClose, onSubmit, currentUser }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        notes: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            alert('Project name is required');
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit({
                ...formData,
                createdBy: currentUser.id
            });
            setFormData({ name: '', description: '', notes: '' });
        } catch (error) {
            console.error('Error creating project:', error);
            alert('Failed to create project');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!show) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content project-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Create New Project</h3>
                    <button onClick={onClose} className="btn-close">×</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label>Project Name <span className="required">*</span></label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Enter project name"
                                required
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label>Description (Optional)</label>
                            <input
                                type="text"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Brief description"
                            />
                        </div>

                        <div className="form-group">
                            <label>Notes (Optional)</label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Add any additional notes..."
                                rows="4"
                            />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" onClick={onClose} className="btn-cancel" disabled={isSubmitting}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Creating...' : 'Create Project'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export const EditProjectModal = ({ show, onClose, onSubmit, project }) => {
    const [formData, setFormData] = useState({
        name: project?.name || '',
        description: project?.description || '',
        notes: project?.notes || ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Update form data when project changes
    React.useEffect(() => {
        if (project) {
            setFormData({
                name: project.name || '',
                description: project.description || '',
                notes: project.notes || ''
            });
        }
    }, [project]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            alert('Project name is required');
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit(project.id, formData);
        } catch (error) {
            console.error('Error updating project:', error);
            alert('Failed to update project');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!show || !project) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content project-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Edit Project</h3>
                    <button onClick={onClose} className="btn-close">×</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label>Project Name <span className="required">*</span></label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Enter project name"
                                required
                                autoFocus
                            />
                        </div>

                        <div className="form-group">
                            <label>Description (Optional)</label>
                            <input
                                type="text"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Brief description"
                            />
                        </div>

                        <div className="form-group">
                            <label>Notes (Optional)</label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Add any additional notes..."
                                rows="4"
                            />
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" onClick={onClose} className="btn-cancel" disabled={isSubmitting}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export const MoveDrawingsModal = ({ show, onClose, onSubmit, projects, currentProject, drawingCount }) => {
    const [targetProjectId, setTargetProjectId] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Filter out current project
    const availableProjects = projects.filter(p => p.id !== currentProject?.id);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!targetProjectId) {
            alert('Please select a project');
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit(parseInt(targetProjectId));
        } catch (error) {
            console.error('Error moving drawings:', error);
            alert('Failed to move drawings');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!show) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content project-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>Move Drawings</h3>
                    <button onClick={onClose} className="btn-close">×</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        <p style={{ marginBottom: '20px', color: '#666' }}>
                            Move <strong>{drawingCount}</strong> drawing{drawingCount !== 1 ? 's' : ''} from <strong>{currentProject?.name}</strong> to:
                        </p>

                        <div className="form-group">
                            <label>Target Project <span className="required">*</span></label>
                            <select
                                value={targetProjectId}
                                onChange={(e) => setTargetProjectId(e.target.value)}
                                required
                                className="form-control"
                                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
                            >
                                <option value="">Select a project...</option>
                                {availableProjects.map(project => (
                                    <option key={project.id} value={project.id}>
                                        {project.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" onClick={onClose} className="btn-cancel" disabled={isSubmitting}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Moving...' : 'Move Drawings'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
