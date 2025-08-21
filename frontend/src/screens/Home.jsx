import React, { useContext, useState, useEffect } from "react";
import { UserContext } from "../context/user.context.jsx";
import axios from "../config/axios.js";
import { useNavigate } from "react-router-dom";

const Home = () => {
    const { user } = useContext(UserContext);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [projectName, setProjectName] = useState("");
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    function createProject(e) {
        e.preventDefault();
        console.log({ projectName });

        axios.post('/projects/create', {
            name: projectName,
        })
        .then((response) => {
            console.log("Project created successfully:", response.data);
            setProjects(prev => [...prev, response.data.project]);
            setIsModalOpen(false);
            setProjectName("");
        })
        .catch((error) => {
            console.log(error);
        });
    }

    // Enhanced date formatting with debugging
    const formatDate = (project) => {
        console.log("Project data:", project); // Debugging line to see the full project object
        
        // Try different possible date fields
        const dateValue = project.updatedAt || project.createdAt || project.date;
        
        if (!dateValue) {
            console.log("No date field found in project:", project);
            return "No date available";
        }
        
        try {
            const date = new Date(dateValue);
            if (isNaN(date.getTime())) {
                console.log("Invalid date value:", dateValue);
                return "Recent";
            }
            
            // Format the date nicely
            const now = new Date();
            const diffTime = Math.abs(now - date);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 1) {
                return "Today";
            } else if (diffDays < 7) {
                return `${diffDays} days ago`;
            } else {
                return date.toLocaleDateString();
            }
        } catch (error) {
            console.error("Error formatting date:", error, dateValue);
            return "Recent";
        }
    };

    useEffect(() => {
        setIsLoading(true);
        axios.get('/projects/all')
        .then((response) => {
            console.log("All projects fetched successfully:", response.data);
            // Log each project to see what date fields are available
            response.data.projects.forEach(project => {
                console.log(`Project: ${project.name}`, {
                    updatedAt: project.updatedAt,
                    createdAt: project.createdAt,
                    date: project.date
                });
            });
            
            setProjects(response.data.projects);
            setIsLoading(false);
        })
        .catch((error) => {
            console.log(error);
            setIsLoading(false);
        });
    }, []);

    return (
        
        <main className="min-h-screen bg-gray-50 p-6">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">My Projects</h1>
                <p className="text-gray-500 mt-2">Create and manage your coding projects</p>
            </header>

            {isLoading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            ) : (
                <div className="projects grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {/* New Project Card */}
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="group flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 h-48"
                    >
                        <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-200 transition-colors">
                            <i className="ri-add-line text-2xl text-blue-600"></i>
                        </div>
                        <h3 className="font-semibold text-gray-700 group-hover:text-blue-700">New Project</h3>
                        <p className="text-sm text-gray-500 mt-1">Start a new coding project</p>
                    </button>

                    {/* Project Cards */}
                    {projects.map((project) => (
                        <div 
                            key={project._id}
                            onClick={() => navigate(`/project`, { state: { project } })}
                            className="project-card bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
                        >
                            <div className="p-5 border-b border-gray-100">
                                <div className="flex items-start justify-between">
                                    <h3 className="font-semibold text-gray-800 text-lg truncate">{project.name}</h3>
                                    <i className="ri-arrow-right-up-line text-gray-400 group-hover:text-blue-500 ml-2 mt-1"></i>
                                </div>
                                <p className="text-gray-500 text-sm mt-2 truncate">
                                    Last updated: {formatDate(project)}
                                </p>
                            </div>
                            
                            <div className="p-5 bg-gray-50 flex justify-between items-center">
                                <div className="flex items-center">
                                    <i className="ri-user-line text-gray-500 mr-2"></i>
                                    <span className="text-sm text-gray-700">
                                        {project.users?.length || 0} collaborator{project.users?.length !== 1 ? 's' : ''}
                                    </span>
                                </div>
                                
                                <div className="flex -space-x-2">
                                    {/* Safely render user avatars with null checks */}
                                    {project.users?.slice(0, 3).map((user, index) => (
                                        <div 
                                            key={index}
                                            className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-medium border-2 border-white"
                                        >
                                            {user?.email?.charAt(0).toUpperCase() || 'U'}
                                        </div>
                                    ))}
                                    {project.users?.length > 3 && (
                                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 text-xs font-medium border-2 border-white">
                                            +{project.users.length - 3}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Project Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden">
                        <div className="p-5 border-b border-gray-200">
                            <h2 className="text-xl font-semibold text-gray-800">Create New Project</h2>
                            <p className="text-gray-500 text-sm mt-1">Give your project a descriptive name</p>
                        </div>
                        
                        <form onSubmit={createProject} className="p-5">
                            <div className="mb-5">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Project Name</label>
                                <input
                                    onChange={(e) => setProjectName(e.target.value)}
                                    value={projectName}
                                    type="text" 
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                                    placeholder="e.g., E-commerce Website"
                                    required 
                                    autoFocus
                                />
                            </div>
                            
                            <div className="flex justify-end space-x-3">
                                <button 
                                    type="button" 
                                    className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                                    onClick={() => {
                                        setIsModalOpen(false);
                                        setProjectName("");
                                    }}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                                >
                                    <i className="ri-add-line mr-1"></i>
                                    Create Project
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {projects.length === 0 && !isLoading && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-5">
                        <i className="ri-folder-open-line text-3xl text-gray-400"></i>
                    </div>
                    <h3 className="text-xl font-medium text-gray-700 mb-2">No projects yet</h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                        Get started by creating your first project. Invite collaborators and start coding together.
                    </p>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="mt-6 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                    >
                        <i className="ri-add-line mr-2"></i>
                        Create Your First Project
                    </button>
                </div>
            )}
        </main>
    );
};

export default Home;