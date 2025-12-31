// Project management service for organizing hose drawings
const { PrismaClient } = require('@prisma/client');

class ProjectService {
    constructor() {
        this.prisma = new PrismaClient();
    }

    // Create a new project
    async createProject(projectData) {
        try {
            const { name, description, notes, createdBy } = projectData;

            const project = await this.prisma.project.create({
                data: {
                    name,
                    description,
                    notes,
                    createdBy,
                    isArchived: false
                },
                include: {
                    creator: {
                        select: { id: true, name: true, username: true }
                    },
                    drawings: true
                }
            });

            return project;
        } catch (error) {
            console.error('Error creating project:', error);
            throw error;
        }
    }

    // Get a single project by ID
    async getProjectById(id) {
        try {
            const project = await this.prisma.project.findUnique({
                where: { id },
                include: {
                    creator: {
                        select: { id: true, name: true, username: true }
                    },
                    drawings: {
                        select: {
                            id: true,
                            partNumber: true,
                            status: true,
                            hoseType: true,
                            lengthMm: true,
                            createdAt: true
                        }
                    }
                }
            });

            return project;
        } catch (error) {
            console.error('Error fetching project:', error);
            throw error;
        }
    }

    // Get all projects for a user
    async getAllProjectsByUser(userId, includeArchived = false) {
        try {
            const where = {
                createdBy: userId
            };

            if (!includeArchived) {
                where.isArchived = false;
            }

            const projects = await this.prisma.project.findMany({
                where,
                include: {
                    creator: {
                        select: { id: true, name: true, username: true }
                    },
                    drawings: {
                        select: { id: true, status: true }
                    }
                },
                orderBy: [
                    { isArchived: 'asc' },
                    { updatedAt: 'desc' }
                ]
            });

            // Find Unassigned project and include drawings with null projectId
            const unassignedIndex = projects.findIndex(p => p.name === 'Unassigned');
            if (unassignedIndex !== -1) {
                const unassignedDrawings = await this.prisma.hoseDrawing.findMany({
                    where: {
                        createdBy: userId,
                        projectId: null
                    },
                    select: { id: true, status: true }
                });

                projects[unassignedIndex].drawings = [
                    ...projects[unassignedIndex].drawings,
                    ...unassignedDrawings
                ];
            }

            // Calculate stats for each project
            const projectsWithStats = projects.map(project => ({
                ...project,
                stats: {
                    total: project.drawings.length,
                    draft: project.drawings.filter(d => d.status === 'DRAFT').length,
                    pending: project.drawings.filter(d => d.status === 'PENDING_APPROVAL').length,
                    approved: project.drawings.filter(d => d.status === 'APPROVED').length,
                    rejected: project.drawings.filter(d => d.status === 'REJECTED').length
                }
            }));

            return projectsWithStats;
        } catch (error) {
            console.error('Error fetching projects:', error);
            throw error;
        }
    }

    // Update project
    async updateProject(id, projectData) {
        try {
            const { name, description, notes } = projectData;

            const project = await this.prisma.project.update({
                where: { id },
                data: {
                    name,
                    description,
                    notes,
                    updatedAt: new Date()
                },
                include: {
                    creator: {
                        select: { id: true, name: true, username: true }
                    },
                    drawings: true
                }
            });

            return project;
        } catch (error) {
            console.error('Error updating project:', error);
            throw error;
        }
    }

    // Archive or unarchive a project
    async archiveProject(id, isArchived = true) {
        try {
            const project = await this.prisma.project.update({
                where: { id },
                data: { isArchived },
                include: {
                    creator: {
                        select: { id: true, name: true, username: true }
                    }
                }
            });

            return project;
        } catch (error) {
            console.error('Error archiving project:', error);
            throw error;
        }
    }

    // Delete a project (move drawings to Unassigned if any exist)
    async deleteProject(id) {
        try {
            // Check if project has drawings
            const project = await this.prisma.project.findUnique({
                where: { id },
                include: { drawings: true }
            });

            if (!project) {
                throw new Error('Project not found');
            }

            // If project has drawings, move them to Unassigned
            if (project.drawings.length > 0) {
                // Find the Unassigned project
                const unassignedProject = await this.prisma.project.findFirst({
                    where: { name: 'Unassigned' }
                });

                if (unassignedProject) {
                    // Move all drawings to Unassigned
                    await this.prisma.hoseDrawing.updateMany({
                        where: { projectId: id },
                        data: { projectId: unassignedProject.id }
                    });
                } else {
                    // If Unassigned doesn't exist, set drawings to null
                    await this.prisma.hoseDrawing.updateMany({
                        where: { projectId: id },
                        data: { projectId: null }
                    });
                }
            }

            // Now delete the project
            await this.prisma.project.delete({
                where: { id }
            });

            return {
                success: true,
                message: 'Project deleted successfully',
                drawingsMoved: project.drawings.length
            };
        } catch (error) {
            console.error('Error deleting project:', error);
            throw error;
        }
    }

    // Get project statistics
    async getProjectStats(id) {
        try {
            const project = await this.prisma.project.findUnique({
                where: { id },
                include: {
                    drawings: {
                        select: { status: true, lengthMm: true }
                    }
                }
            });

            if (!project) {
                throw new Error('Project not found');
            }

            const stats = {
                total: project.drawings.length,
                draft: project.drawings.filter(d => d.status === 'DRAFT').length,
                pending: project.drawings.filter(d => d.status === 'PENDING_APPROVAL').length,
                approved: project.drawings.filter(d => d.status === 'APPROVED').length,
                rejected: project.drawings.filter(d => d.status === 'REJECTED').length,
                totalLength: project.drawings.reduce((sum, d) => sum + (d.lengthMm || 0), 0)
            };

            return stats;
        } catch (error) {
            console.error('Error fetching project stats:', error);
            throw error;
        }
    }

    // Assign drawings to a project (bulk operation)
    async assignDrawingsToProject(drawingIds, projectId) {
        try {
            // If projectId is null, we're moving to "Unassigned"
            const result = await this.prisma.hoseDrawing.updateMany({
                where: {
                    id: { in: drawingIds }
                },
                data: {
                    projectId: projectId || null
                }
            });

            return { success: true, count: result.count };
        } catch (error) {
            console.error('Error assigning drawings to project:', error);
            throw error;
        }
    }

    // Create default "Unassigned" project for a user
    async ensureUnassignedProject(userId) {
        try {
            // Check if user already has an "Unassigned" project
            const existing = await this.prisma.project.findFirst({
                where: {
                    createdBy: userId,
                    name: 'Unassigned'
                }
            });

            if (existing) {
                return existing;
            }

            // Create the Unassigned project
            const unassignedProject = await this.prisma.project.create({
                data: {
                    name: 'Unassigned',
                    description: 'Drawings without a project assignment',
                    createdBy: userId,
                    isArchived: false
                }
            });

            return unassignedProject;
        } catch (error) {
            console.error('Error ensuring Unassigned project:', error);
            throw error;
        }
    }

    // Close database connection
    async disconnect() {
        try {
            await this.prisma.$disconnect();
        } catch (error) {
            console.error('Error disconnecting from database:', error);
        }
    }
}

module.exports = ProjectService;
