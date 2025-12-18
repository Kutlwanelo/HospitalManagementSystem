import { useEffect, useState, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const AdminDashboard = () => {
    const { logout, user } = useContext(AuthContext);
    const [appointments, setAppointments] = useState([]);
    const [searchTerm, setSearchTerm] = useState(''); // <--- State for search

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/Appointments/my-appointments');
                setAppointments(res.data);
            } catch (err) {
                console.error("Admin Fetch Error:", err);
            }
        };
        fetchData();
    }, []);

    // --- SMART SEARCH LOGIC ---
    // This creates a new list based on what you type
    const filteredAppointments = appointments.filter(app => {
        const term = searchTerm.toLowerCase();
        const docName = (app.doctorName || app.DoctorName || '').toLowerCase();
        const patName = (app.patientName || app.PatientName || '').toLowerCase();
        const status = (app.status || app.Status || '').toLowerCase();
        
        // Return true if ANY of these match the search term
        return docName.includes(term) || patName.includes(term) || status.includes(term);
    });

    return (
        <div className="min-h-screen bg-gray-100">
            {/* --- NAVBAR --- */}
            <nav className="bg-slate-900 text-white shadow-lg sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-500 text-white p-2 rounded-lg font-bold text-xl">AD</div>
                            <span className="text-xl font-bold tracking-wide">Admin Control</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-gray-300 text-sm">Administrator: <span className="text-white font-semibold">{user?.name}</span></span>
                            <button onClick={logout} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium transition">
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* --- MAIN CONTENT --- */}
            <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                
                {/* Search Header */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    <h1 className="text-3xl font-bold text-gray-800">Hospital Activity Log</h1>
                    
                    <div className="relative w-full md:w-96">
                        <input 
                            type="text" 
                            placeholder="Search Doctor, Patient, or Status..." 
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none shadow-sm transition"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {/* Search Icon */}
                        <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                        </svg>
                    </div>
                </div>

                {/* Data Table */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-bold tracking-wider">
                                    <th className="p-4">ID</th>
                                    <th className="p-4">Date & Time</th>
                                    <th className="p-4">Doctor</th>
                                    <th className="p-4">Patient</th>
                                    <th className="p-4">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredAppointments.map(app => {
                                    const date = app.appointmentDate || app.AppointmentDate;
                                    const doc = app.doctorName || app.DoctorName || "Unknown";
                                    const pat = app.patientName || app.PatientName || "Unknown";
                                    const status = app.status || app.Status;
                                    const id = app.id || app.Id;

                                    return (
                                        <tr key={id} className="hover:bg-blue-50 transition duration-150">
                                            <td className="p-4 text-gray-400 font-mono text-sm">#{id}</td>
                                            <td className="p-4 font-medium text-gray-700">
                                                {new Date(date).toLocaleString()}
                                            </td>
                                            <td className="p-4 text-blue-600 font-semibold">{doc}</td>
                                            <td className="p-4 text-gray-800">{pat}</td>
                                            <td className="p-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                                    status === 'Completed' ? 'bg-green-100 text-green-700' :
                                                    status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        
                        {/* Empty State */}
                        {filteredAppointments.length === 0 && (
                            <div className="p-12 text-center text-gray-400">
                                <p className="text-xl font-semibold mb-1">No matches found</p>
                                <p className="text-sm">Try searching for a different name.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;