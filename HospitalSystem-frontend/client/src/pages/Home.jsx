import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-500 to-indigo-700 flex flex-col items-center justify-center text-white px-4">
            <div className="max-w-3xl text-center">
                <div className="mb-6 flex justify-center">
                    <div className="bg-white text-blue-600 p-4 rounded-2xl shadow-xl">
                        {/* Simple Hospital Icon */}
                        <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                        </svg>
                    </div>
                </div>
                
                <h1 className="text-5xl font-extrabold mb-6 tracking-tight">
                    Modern Hospital System
                </h1>
                <p className="text-xl text-blue-100 mb-10 leading-relaxed">
                    Streamlined appointments for patients, powerful tools for doctors, and total control for administrators. 
                    Experience healthcare management reimagined.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link to="/login" className="bg-white text-blue-600 font-bold py-3 px-8 rounded-full shadow-lg hover:bg-gray-100 hover:scale-105 transition transform">
                        Login to Portal
                    </Link>
                    <Link to="/register" className="bg-blue-600 border-2 border-white text-white font-bold py-3 px-8 rounded-full shadow-lg hover:bg-blue-700 hover:scale-105 transition transform">
                        Create Patient Account
                    </Link>
                </div>
            </div>
            
            <footer className="absolute bottom-4 text-blue-200 text-sm">
                © 2025 Hospital System Inc.
            </footer>
        </div>
    );
};

export default Home;