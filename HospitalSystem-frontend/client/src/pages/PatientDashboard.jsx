import { useEffect, useState, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const PatientDashboard = () => {
    const { logout, user } = useContext(AuthContext);
    const [appointments, setAppointments] = useState([]);
    const [doctors, setDoctors] = useState([]);
    
    // Booking Form State
    const [date, setDate] = useState('');
    const [doctorId, setDoctorId] = useState(''); 

    const fetchAppointments = async () => {
        try {
            const res = await api.get('/Appointments/my-appointments');
            setAppointments(res.data);
        } catch (err) {
            console.error("Failed to fetch history:", err);
        }
    };

    const fetchDoctors = async () => {
        try {
            const res = await api.get('/Doctors');
            setDoctors(res.data);
            if (res.data.length > 0) {
                const firstId = res.data[0].id || res.data[0].Id;
                setDoctorId(firstId);
            }
        } catch (err) {
            console.error("Failed to fetch doctors:", err);
        }
    };

    useEffect(() => {
        fetchAppointments();
        fetchDoctors();
    }, []);

    const handleBook = async (e) => {
        e.preventDefault();
        try {
            await api.post('/Appointments/book', { 
                appointmentDate: date, 
                doctorId: parseInt(doctorId) 
            });
            alert('Booked successfully!');
            fetchAppointments(); 
        } catch (err) {
            alert('Booking failed: ' + (err.response?.data || "Unknown Error"));
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
        try {
            await api.delete(`/Appointments/cancel/${id}`);
            fetchAppointments(); 
        } catch (err) {
            alert("Failed to cancel: " + (err.response?.data || "Unknown Error"));
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* --- NAVIGATION BAR --- */}
            <nav className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center gap-2">
                            <div className="bg-blue-600 text-white p-2 rounded-lg font-bold text-xl">HS</div>
                            <span className="text-xl font-bold text-gray-800">Hospital System</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-gray-600 text-sm hidden md:block">Welcome, <span className="font-semibold text-gray-900">{user?.name}</span></span>
                            <button 
                                onClick={logout} 
                                className="bg-white text-red-500 border border-red-200 px-4 py-2 rounded-md hover:bg-red-50 hover:border-red-300 transition text-sm font-medium"
                            >
                                Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* --- MAIN CONTENT --- */}
            <main className="max-w-6xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* LEFT COLUMN: Booking Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                            <div className="bg-blue-600 p-4">
                                <h2 className="text-white text-lg font-bold flex items-center gap-2">
                                    📅 Book Appointment
                                </h2>
                            </div>
                            <div className="p-6">
                                <form onSubmit={handleBook} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Doctor</label>
                                        <select 
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                                            value={doctorId}
                                            onChange={(e) => setDoctorId(e.target.value)}
                                            required
                                        >
                                            {doctors.map(doc => (
                                                <option key={doc.id || doc.Id} value={doc.id || doc.Id}>
                                                    Dr. {doc.name || doc.Name} — {doc.specialization || doc.Specialization}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                                        <input 
                                            type="datetime-local" 
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                                            onChange={(e) => setDate(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <button className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 hover:shadow-lg transform active:scale-95 transition-all">
                                        Confirm Booking
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: History */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden min-h-[400px]">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h2 className="text-xl font-bold text-gray-800">Your Appointment History</h2>
                                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">
                                    {appointments.length} Total
                                </span>
                            </div>
                            
                            <div className="p-0">
                                {appointments.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                                        <p className="text-lg">No appointments yet.</p>
                                        <p className="text-sm">Book your first one on the left!</p>
                                    </div>
                                ) : (
                                    <ul className="divide-y divide-gray-100">
                                        {appointments.map(app => {
                                            const appDate = app.appointmentDate || app.AppointmentDate;
                                            const docName = app.doctorName || app.DoctorName || "Unknown";
                                            const status = app.status || app.Status || "Unknown";
                                            const id = app.id || app.Id;

                                            // Status Color Logic
                                            let statusClass = "bg-gray-100 text-gray-600";
                                            if (status === 'Scheduled') statusClass = "bg-blue-100 text-blue-700";
                                            if (status === 'Completed') statusClass = "bg-green-100 text-green-700";
                                            if (status === 'Cancelled') statusClass = "bg-red-100 text-red-700";

                                            return (
                                                <li key={id} className="p-6 hover:bg-gray-50 transition duration-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                                    <div>
                                                        <div className="flex items-center gap-3 mb-1">
                                                            <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide ${statusClass}`}>
                                                                {status}
                                                            </span>
                                                            <span className="text-gray-400 text-sm">#{id}</span>
                                                        </div>
                                                        <h3 className="font-bold text-gray-800 text-lg">{docName}</h3>
                                                        <p className="text-gray-500 text-sm flex items-center gap-1">
                                                            🕒 {appDate ? new Date(appDate).toLocaleString() : "No Date"}
                                                        </p>
                                                    </div>

                                                    {status !== "Completed" && status !== "Cancelled" && (
                                                        <button 
                                                            onClick={() => handleCancel(id)}
                                                            className="text-red-500 hover:text-red-700 text-sm font-medium border border-transparent hover:border-red-200 px-3 py-1.5 rounded transition"
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PatientDashboard;