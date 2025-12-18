import { useEffect, useState, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const DoctorDashboard = () => {
    const { logout, user } = useContext(AuthContext);
    const [appointments, setAppointments] = useState([]);

    const fetchAppointments = async () => {
        try {
            const res = await api.get('/Appointments/my-appointments');
            setAppointments(res.data);
        } catch (err) {
            console.error("Error fetching appointments:", err);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    const handleComplete = async (id) => {
        try {
            await api.put(`/Appointments/complete/${id}`);
            fetchAppointments(); 
        } catch (err) {
            alert("Failed: " + (err.response?.data || err.message));
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* --- NAVBAR --- */}
            <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center gap-3">
                            <div className="bg-teal-600 text-white p-2 rounded-lg font-bold text-xl">MD</div>
                            <span className="text-xl font-bold text-gray-800">Doctor Portal</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-gray-600 text-sm">Dr. <span className="font-semibold text-gray-900">{user?.name}</span></span>
                            <button onClick={logout} className="text-sm text-gray-500 hover:text-red-600 font-medium transition">
                                Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* --- MAIN CONTENT --- */}
            <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">Patient Schedule</h2>
                            <p className="text-gray-500 text-sm mt-1">Manage your upcoming appointments</p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-100 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold tracking-wider">
                                    <th className="p-4">Time</th>
                                    <th className="p-4">Patient Name</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {appointments.map(app => {
                                    const appDate = app.appointmentDate || app.AppointmentDate;
                                    const patientName = app.patientName || app.PatientName || "Unknown";
                                    const status = app.status || app.Status;
                                    const id = app.id || app.Id;

                                    return (
                                        <tr key={id} className="hover:bg-gray-50 transition duration-150">
                                            <td className="p-4 text-gray-700 font-medium">
                                                {appDate ? new Date(appDate).toLocaleString() : "N/A"}
                                            </td>
                                            <td className="p-4 text-gray-900 font-bold">
                                                {patientName}
                                            </td>
                                            <td className="p-4">
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                                    status === 'Completed' ? 'bg-green-100 text-green-700' : 
                                                    status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {status}
                                                </span>
                                            </td>
                                            <td className="p-4 text-right">
                                                {status !== 'Completed' && status !== 'Cancelled' ? (
                                                    <button 
                                                        onClick={() => handleComplete(id)}
                                                        className="bg-teal-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-teal-700 shadow-sm transition active:scale-95"
                                                    >
                                                        ✓ Mark Complete
                                                    </button>
                                                ) : (
                                                    <span className="text-gray-400 text-sm italic">No actions</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {appointments.length === 0 && (
                            <div className="p-10 text-center text-gray-400">
                                No appointments found for your schedule.
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DoctorDashboard;