import React, { useState, useEffect, useCallback } from 'react';
import { useUser } from '../context/UserContext';
import { CreateProjectModal, EditProjectModal, MoveDrawingsModal } from './modals/ProjectModals';
import { MODULES } from '../constants';
import './Drawings.css';

const Drawings = ({ setActiveModule, initialData }) => {
    const userContext = useUser();
    const currentUser = userContext?.currentUser || userContext;

    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [drawings, setDrawings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showMoveModal, setShowMoveModal] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [selectedDrawings, setSelectedDrawings] = useState([]);
    const [showArchived, setShowArchived] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [contextMenu, setContextMenu] = useState({ visible: false, x: 0, y: 0, project: null });

    // Handle context menu
    const handleContextMenu = (e, project) => {
        e.preventDefault(); // Prevent default browser context menu
        if (project.name === 'Unassigned') return;

        setContextMenu({
            visible: true,
            x: e.pageX,
            y: e.pageY,
            project
        });
    };

    // Close context menu on any click
    useEffect(() => {
        const handleClick = () => {
            if (contextMenu.visible) {
                setContextMenu(prev => ({ ...prev, visible: false }));
            }
        };
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, [contextMenu.visible]);

    // Load projects for current user
    const loadProjects = useCallback(async () => {
        if (!currentUser?.id) return;

        try {
            let userProjects = await window.electron.getAllProjectsByUser(currentUser.id, showArchived);

            // Ensure unassigned project exists
            const hasUnassigned = userProjects.some(p => p.name === 'Unassigned');
            if (!hasUnassigned) {
                const unassignedProject = await window.electron.ensureUnassignedProject(currentUser.id);
                // Fix: use spread to create new array, assign to let variable
                if (unassignedProject) {
                    userProjects = [unassignedProject, ...userProjects];
                }
            }

            setProjects(userProjects);
        } catch (error) {
            console.error('Error loading projects:', error);
        }
    }, [currentUser?.id, showArchived]);

    // Handle initial project selection
    useEffect(() => {
        if (projects.length === 0) return;

        if (initialData?.projectId) {
            const initialProject = projects.find(p => p.id === parseInt(initialData.projectId));
            if (initialProject) {
                // Only change if it's different to avoid loops (though object identity might be diff)
                // We rely on ID comparison effectively
                setSelectedProject(prev => prev?.id === initialProject.id ? prev : initialProject);
            } else if (!selectedProject) {
                setSelectedProject(projects[0]);
            }
        } else if (!selectedProject) {
            setSelectedProject(projects[0]);
        }
    }, [projects, initialData]); // depend on projects, intentionally not selectedProject to avoid loop unless checked carefully

    // Load drawings for selected project
    const loadDrawings = useCallback(async () => {
        if (!selectedProject) {
            setDrawings([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const allDrawings = await window.electron.getAllHoseDrawings({});

            // Filter by project and ownership
            const projectDrawings = allDrawings.filter(d => {
                // Filter out drawings not owned by current user (unless createdBy is null/undefined? assuming strict for consistency with stats)
                if (d.createdBy && d.createdBy !== currentUser.id) {
                    return false;
                }
                // If createdBy is null, should we show it? 
                // The backend stats (project.service) use `createdBy: userId`, so they Exclude orphans.
                // To match stats, we must also EXCLUDE orphans (or fix stats).
                // Let's exclude orphan drawings for consistency, or strictly match ID.
                if (!d.createdBy && d.createdBy !== 0) { // check for null/undefined
                    // If we want detailed consistency with `createdBy: userId` query:
                    // The query excludes nulls. So we should too.
                    // But let's be careful. If legacy data has no creator, it disappears.
                    // For now, let's just filter MISMATCHING creator.
                    // If d.createdBy is null, let's Show it? No, backend stats exclude it.
                    // So we hide it to match "4".
                    return false;
                }

                if (selectedProject.name === 'Unassigned') {
                    return !d.projectId || d.projectId === selectedProject.id;
                }
                return d.projectId === selectedProject.id;
            });

            setDrawings(projectDrawings);
        } catch (error) {
            console.error('Error loading drawings:', error);
        } finally {
            setLoading(false);
        }
    }, [selectedProject]);

    useEffect(() => {
        loadProjects();
    }, [loadProjects]);

    useEffect(() => {
        loadDrawings();
    }, [loadDrawings]);

    // Handle create project
    const handleCreateProject = async (projectData) => {
        try {
            await window.electron.createProject(projectData);
            setShowCreateModal(false);
            await loadProjects();
        } catch (error) {
            console.error('Error creating project:', error);
            throw error;
        }
    };

    // Handle edit project
    const handleEditProject = async (id, projectData) => {
        try {
            await window.electron.updateProject(id, projectData);
            setShowEditModal(false);
            setEditingProject(null);
            await loadProjects();
        } catch (error) {
            console.error('Error updating project:', error);
            throw error;
        }
    };

    // Handle archive/unarchive
    const handleArchiveProject = async (project) => {
        if (project.name === 'Unassigned') {
            alert('Cannot archive the Unassigned project');
            return;
        }

        const action = project.isArchived ? 'unarchive' : 'archive';
        if (!confirm(`Are you sure you want to ${action} this project?`)) return;

        try {
            await window.electron.archiveProject(project.id, !project.isArchived);
            await loadProjects();
        } catch (error) {
            console.error(`Error ${action}ing project:`, error);
        }
    };

    // Handle delete project
    const handleDeleteProject = async (project) => {
        if (project.name === 'Unassigned') {
            alert('Cannot delete the Unassigned project');
            return;
        }

        const drawingCount = project.stats?.total || 0;
        const message = drawingCount > 0
            ? `Are you sure you want to delete "${project.name}"?\n\n${drawingCount} drawing(s) will be moved to the "Unassigned" project.\n\nThis action cannot be undone.`
            : `Are you sure you want to delete "${project.name}"? This cannot be undone.`;

        if (!confirm(message)) return;

        try {
            const result = await window.electron.deleteProject(project.id);
            setSelectedProject(null);
            await loadProjects();

            if (result.drawingsMoved > 0) {
                alert(`Project deleted successfully. ${result.drawingsMoved} drawing(s) moved to "Unassigned".`);
            }
        } catch (error) {
            alert(error.message || 'Failed to delete project');
            console.error('Error deleting project:', error);
        }
    };

    // Handle bulk move drawings (step 1: show modal)
    const handleMoveDrawings = () => {
        if (selectedDrawings.length === 0) {
            alert('Please select drawings to move');
            return;
        }
        setShowMoveModal(true);
    };

    // Handle bulk move drawings (step 2: execute move)
    const handleConfirmMove = async (targetProjectId) => {
        try {
            await window.electron.assignDrawingsToProject(selectedDrawings, targetProjectId);
            setSelectedDrawings([]);
            setShowMoveModal(false);
            await loadDrawings();
            await loadProjects();
        } catch (error) {
            console.error('Error moving drawings:', error);
            throw error; // Let modal handle alert if needed, or handle here
        }
    };

    // Handle delete drawing (only for DRAFT status)
    const handleDeleteDrawing = async (drawing) => {
        if (drawing.status !== 'DRAFT') {
            alert('Only draft drawings can be deleted');
            return;
        }

        if (!confirm(`Are you sure you want to delete "${drawing.partNumber}"? This cannot be undone.`)) {
            return;
        }

        try {
            await window.electron.deleteDrawingDB(drawing.id);
            // Remove from selected drawings if it was selected
            setSelectedDrawings(prev => prev.filter(id => id !== drawing.id));
            await loadDrawings();
        } catch (error) {
            alert(error.message || 'Failed to delete drawing');
            console.error('Error deleting drawing:', error);
        }
    };

    // Filter drawings based on search
    const filteredDrawings = drawings.filter(drawing => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        return (
            drawing.partNumber?.toLowerCase().includes(term) ||
            drawing.hoseType?.toLowerCase().includes(term)
        );
    });

    const activeProjects = projects.filter(p => !p.isArchived);
    const archivedProjects = projects.filter(p => p.isArchived);

    return (
        <div className="drawings-container">
            {/* Left Sidebar - Project List */}
            <div className="projects-sidebar">
                <div className="sidebar-header">
                    <h3>Projects</h3>
                    <button onClick={() => setShowCreateModal(true)} className="btn-add-project">+</button>
                </div>

                <div className="project-list">
                    {activeProjects.map(project => (
                        <div
                            key={project.id}
                            className={`project-item ${selectedProject?.id === project.id ? 'active' : ''}`}
                            onClick={() => setSelectedProject(project)}
                            onContextMenu={(e) => handleContextMenu(e, project)}
                        >
                            <div className="project-name">{project.name}</div>
                            <div className="project-count">{project.stats?.total || 0}</div>
                        </div>
                    ))}
                </div>

                {archivedProjects.length > 0 && (
                    <div className="archived-section">
                        <div className="archived-header" onClick={() => setShowArchived(!showArchived)}>
                            <span>Archived ({archivedProjects.length})</span>
                            <span>{showArchived ? '▼' : '▶'}</span>
                        </div>
                        {showArchived && archivedProjects.map(project => (
                            <div
                                key={project.id}
                                className={`project-item archived ${selectedProject?.id === project.id ? 'active' : ''}`}
                                onClick={() => setSelectedProject(project)}
                                onContextMenu={(e) => handleContextMenu(e, project)}
                            >
                                <div className="project-name">{project.name}</div>
                                <div className="project-count">{project.stats?.total || 0}</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Main Content */}
            <div className="drawings-main">
                {selectedProject ? (
                    <>
                        {/* Project Header */}
                        <div className="project-header">
                            <div className="project-info">
                                <h2>{selectedProject.name}</h2>
                                {selectedProject.description && (
                                    <p className="project-description">{selectedProject.description}</p>
                                )}
                                <div className="project-stats">
                                    <span>Total: {selectedProject.stats?.total || 0}</span>
                                    <span>Drafts: {selectedProject.stats?.draft || 0}</span>
                                    <span>Pending: {selectedProject.stats?.pending || 0}</span>
                                    <span>Approved: {selectedProject.stats?.approved || 0}</span>
                                </div>
                            </div>
                            <div className="project-actions">
                                <button
                                    onClick={() => setActiveModule(MODULES.HOSE_CONFIG, {
                                        projectId: selectedProject.id,
                                        projectName: selectedProject.name
                                    })}
                                    className="btn-add-drawing"
                                >
                                    Add Drawing
                                </button>
                                {selectedProject.name !== 'Unassigned' && (
                                    <>
                                        <button onClick={() => { setEditingProject(selectedProject); setShowEditModal(true); }} className="btn-edit">Edit</button>
                                        <button onClick={() => handleArchiveProject(selectedProject)} className="btn-archive">
                                            {selectedProject.isArchived ? 'Unarchive' : 'Archive'}
                                        </button>
                                        <button onClick={() => handleDeleteProject(selectedProject)} className="btn-delete">Delete</button>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Search and Filters */}
                        <div className="drawings-toolbar">
                            <input
                                type="text"
                                placeholder="Search drawings..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                            {selectedDrawings.length > 0 && (
                                <button onClick={handleMoveDrawings} className="btn-move">
                                    Move {selectedDrawings.length} to Project
                                </button>
                            )}
                        </div>

                        {/* Drawings Table */}
                        {loading ? (
                            <div className="loading">Loading drawings...</div>
                        ) : (
                            <div className="drawings-table-container">
                                {filteredDrawings.length === 0 ? (
                                    <div className="empty-state">
                                        <p>No drawings in this project</p>
                                        <button
                                            onClick={() => setActiveModule(MODULES.HOSE_CONFIG)}
                                            className="btn-create"
                                        >
                                            Create First Drawing
                                        </button>
                                    </div>
                                ) : (
                                    <table className="drawings-table">
                                        <thead>
                                            <tr>
                                                <th><input type="checkbox" onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedDrawings(filteredDrawings.map(d => d.id));
                                                    } else {
                                                        setSelectedDrawings([]);
                                                    }
                                                }} /></th>
                                                <th>Part Name</th>
                                                <th>Type</th>
                                                <th>Length</th>
                                                <th>Status</th>
                                                <th>Created</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredDrawings.map(drawing => (
                                                <tr key={drawing.id}>
                                                    <td>
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedDrawings.includes(drawing.id)}
                                                            onChange={(e) => {
                                                                if (e.target.checked) {
                                                                    setSelectedDrawings([...selectedDrawings, drawing.id]);
                                                                } else {
                                                                    setSelectedDrawings(selectedDrawings.filter(id => id !== drawing.id));
                                                                }
                                                            }}
                                                        />
                                                    </td>
                                                    <td>{drawing.partNumber}</td>
                                                    <td>{drawing.hoseType}</td>
                                                    <td>{drawing.lengthMm} mm</td>
                                                    <td><span className={`status-badge ${drawing.status.toLowerCase()}`}>{drawing.status}</span></td>
                                                    <td>{new Date(drawing.createdAt).toLocaleDateString()}</td>
                                                    <td>
                                                        <button
                                                            onClick={() => setActiveModule(MODULES.HOSE_CONFIG, {
                                                                drawingId: drawing.id,
                                                                projectId: selectedProject.id,
                                                                projectName: selectedProject.name
                                                            })}
                                                            className="btn-view"
                                                        >
                                                            View
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteDrawing(drawing)}
                                                            className="btn-delete"
                                                            style={{
                                                                marginLeft: '4px',
                                                                visibility: drawing.status === 'DRAFT' ? 'visible' : 'hidden'
                                                            }}
                                                            title="Delete draft drawing"
                                                            disabled={drawing.status !== 'DRAFT'}
                                                        >
                                                            ✕
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="empty-state">
                        <h3>No Project Selected</h3>
                        <p>Select a project from the sidebar or create a new one</p>
                    </div>
                )}
            </div>

            {/* Modals */}
            <CreateProjectModal
                show={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSubmit={handleCreateProject}
                currentUser={currentUser}
            />

            <EditProjectModal
                show={showEditModal}
                onClose={() => { setShowEditModal(false); setEditingProject(null); }}
                onSubmit={handleEditProject}
                project={editingProject}
            />

            <MoveDrawingsModal
                show={showMoveModal}
                onClose={() => setShowMoveModal(false)}
                onSubmit={handleConfirmMove}
                projects={projects}
                currentProject={selectedProject}
                drawingCount={selectedDrawings.length}
            />

            {/* Context Menu */}
            {contextMenu.visible && (
                <div
                    className="context-menu"
                    style={{ top: contextMenu.y, left: contextMenu.x }}
                >
                    <div onClick={() => { setEditingProject(contextMenu.project); setShowEditModal(true); }}>
                        Edit
                    </div>
                    <div onClick={() => handleArchiveProject(contextMenu.project)}>
                        {contextMenu.project.isArchived ? 'Unarchive' : 'Archive'}
                    </div>
                    <div className="delete" onClick={() => handleDeleteProject(contextMenu.project)}>
                        Delete
                    </div>
                </div>
            )}
        </div>
    );
};

export default Drawings;
